// Login do painel por senha.
// - A senha nunca fica no código: só um hash PBKDF2 guardado como segredo na Cloudflare (PAINEL_SENHA_HASH).
// - Ao entrar, o navegador recebe um cookie de sessão assinado (SESSAO_CHAVE), válido por 30 dias,
//   HttpOnly + Secure + SameSite=Strict (não é lido por scripts nem enviado por outros sites).
// - Mais de 5 senhas erradas em 15 minutos no mesmo IP (ou 20 no total em 1 hora) bloqueiam novas tentativas.
// - Cada novo login gera um aviso por e-mail.
// Se qualquer verificação falhar, o acesso é negado.

import { getCloudflareContext } from "@opennextjs/cloudflare";

type Env = CloudflareEnv & { ACESSO_LOCAL?: string; PAINEL_SENHA_HASH?: string; SESSAO_CHAVE?: string };
export type Usuario = { email: string; sessao: string };

export const COOKIE = "gg_painel";
const DURACAO = 30 * 24 * 60 * 60; // 30 dias, em segundos

const env = async () => (await getCloudflareContext({ async: true })).env as Env;
const enc = new TextEncoder();
const b64url = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const deB64url = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));

function iguais(a: Uint8Array, b: Uint8Array) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

async function assinar(texto: string, chave: string) {
  const k = await crypto.subtle.importKey("raw", deB64url(chave), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64url(await crypto.subtle.sign("HMAC", k, enc.encode(texto)));
}

async function config(chave: string): Promise<string | null> {
  const { DB } = await env();
  const r = await DB.prepare("SELECT valor FROM config WHERE chave = ?").bind(chave).first<{ valor: string }>().catch(() => null);
  return r?.valor ?? null;
}

// A senha trocada pelo painel fica no banco (só o hash) e vale no lugar do segredo inicial.
export async function senhaCorreta(senha: string): Promise<boolean> {
  const { PAINEL_SENHA_HASH } = await env();
  const guardado = (await config("senha_hash")) ?? PAINEL_SENHA_HASH ?? "";
  const [alg, it, sal, hash] = guardado.split("$");
  if (alg !== "pbkdf2-sha256" || !it || !sal || !hash || !senha) return false;
  const base = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: deB64url(sal), iterations: Number(it) }, base, 256);
  return iguais(new Uint8Array(bits), deB64url(hash));
}

// Cookie: "<id da sessão>.<expira em>.<assinatura>"
export async function criarCookieSessao(): Promise<{ valor: string; sessao: string }> {
  const { SESSAO_CHAVE } = await env();
  if (!SESSAO_CHAVE) throw new Error("SESSAO_CHAVE não configurada");
  const sessao = crypto.randomUUID();
  const exp = Math.floor(Date.now() / 1000) + DURACAO;
  const dados = `${sessao}.${exp}`;
  const valor = `${dados}.${await assinar(dados, SESSAO_CHAVE)}`;
  return { sessao, valor: `${COOKIE}=${valor}; Path=/; Max-Age=${DURACAO}; HttpOnly; Secure; SameSite=Strict` };
}
export const cookieSair = () => `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export async function verificarAcesso(h: Headers): Promise<Usuario | null> {
  const e = await env();
  // Somente para testes no computador (arquivo .dev.vars, que nunca vai para o GitHub nem para a Cloudflare).
  if (e.ACESSO_LOCAL === "liberado") return { email: e.PAINEL_EMAIL, sessao: "teste-local" };
  if (!e.SESSAO_CHAVE) return null;
  const valor = h.get("cookie")?.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([^;]+)`))?.[1];
  if (!valor) return null;
  const [sessao, exp, assinatura] = valor.split(".");
  if (!sessao || !exp || !assinatura || Number(exp) * 1000 < Date.now()) return null;
  const esperada = await assinar(`${sessao}.${exp}`, e.SESSAO_CHAVE);
  if (!iguais(enc.encode(esperada), enc.encode(assinatura))) return null;
  // Depois de trocar a senha, logins feitos antes da troca deixam de valer.
  const desde = Number((await config("sessoes_desde")) ?? 0);
  if (Number(exp) - DURACAO < desde) return null;
  return { email: e.PAINEL_EMAIL, sessao };
}

// ---------- Bloqueio de tentativas ----------
export async function bloqueado(ip: string): Promise<boolean> {
  const { DB } = await env();
  const r = await DB.prepare(
    `SELECT
       (SELECT count(*) FROM tentativas WHERE ip = ? AND em > datetime('now', '-15 minutes')) AS doIp,
       (SELECT count(*) FROM tentativas WHERE em > datetime('now', '-60 minutes')) AS total`,
  ).bind(ip).first<{ doIp: number; total: number }>();
  return (r?.doIp ?? 0) >= 5 || (r?.total ?? 0) >= 20;
}
export async function registrarErro(ip: string) {
  const { DB } = await env();
  await DB.batch([
    DB.prepare("INSERT INTO tentativas (ip) VALUES (?)").bind(ip),
    DB.prepare("DELETE FROM tentativas WHERE em < datetime('now', '-1 day')"),
  ]);
}

// ---------- Aviso por e-mail ----------
const quando = () => new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "full", timeStyle: "short" });

export async function registrarAcesso(usuario: Usuario, h: Headers): Promise<void> {
  const { env: e, cf } = await getCloudflareContext({ async: true });
  const ip = h.get("cf-connecting-ip") ?? "desconhecido";
  const local = [cf?.city, cf?.region, cf?.country].filter(Boolean).join(", ") || "local desconhecido";
  const aparelho = h.get("user-agent") ?? "desconhecido";
  const r = await e.DB.prepare("INSERT OR IGNORE INTO acessos (sessao, email, ip, local, aparelho) VALUES (?, ?, ?, ?, ?)")
    .bind(usuario.sessao, usuario.email, ip, local, aparelho).run();
  if (!r.meta.changes || usuario.sessao === "teste-local") return;
  try {
    await e.EMAIL.send({
      from: { name: "Painel GG Imóveis", email: "painel@ggimoveislitoral.com" },
      to: e.PAINEL_EMAIL,
      subject: "Novo acesso ao painel GG Imóveis Litoral",
      text: [
        "Olá, Gustavo.",
        "",
        "Houve um novo login no painel do corretor:",
        `• Quando: ${quando()}`,
        `• Local aproximado: ${local}`,
        `• IP: ${ip}`,
        `• Aparelho/navegador: ${aparelho}`,
        "",
        "Se foi você, não precisa fazer nada.",
        "Se NÃO foi você, troque a senha do painel o quanto antes.",
      ].join("\n"),
    });
  } catch (erro) {
    console.error("Falha ao enviar aviso de acesso", erro);
  }
}

// ---------- Trocar senha por link no e-mail ----------
const ITERACOES = 100_000; // máximo aceito pelo PBKDF2 nos Workers da Cloudflare
const sha256 = async (t: string) => b64url(await crypto.subtle.digest("SHA-256", enc.encode(t)));

export async function gerarHashSenha(senha: string): Promise<string> {
  const sal = crypto.getRandomValues(new Uint8Array(16));
  const base = await crypto.subtle.importKey("raw", enc.encode(senha), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: sal, iterations: ITERACOES }, base, 256);
  return `pbkdf2-sha256$${ITERACOES}$${b64url(sal)}$${b64url(bits)}`;
}

// Cria o link (máx. 3 por hora) e manda só para o e-mail do corretor. Retorna false se passou do limite.
export async function enviarLinkSenha(ip: string, siteUrl: string): Promise<boolean> {
  const { env: e } = await getCloudflareContext({ async: true });
  const r = await e.DB.prepare("SELECT count(*) AS n FROM senha_tokens WHERE criado_em > datetime('now', '-60 minutes')").first<{ n: number }>();
  if ((r?.n ?? 0) >= 3) return false;
  const token = b64url(crypto.getRandomValues(new Uint8Array(32)));
  await e.DB.batch([
    e.DB.prepare("DELETE FROM senha_tokens WHERE criado_em < datetime('now', '-1 day')"),
    e.DB.prepare("INSERT INTO senha_tokens (hash, expira, ip) VALUES (?, datetime('now', '+30 minutes'), ?)").bind(await sha256(token), ip),
  ]);
  await e.EMAIL.send({
    from: { name: "Painel GG Imóveis", email: "painel@ggimoveislitoral.com" },
    to: e.PAINEL_EMAIL,
    subject: "Trocar a senha do painel GG Imóveis Litoral",
    text: [
      "Olá, Gustavo.",
      "",
      "Recebemos um pedido para trocar a senha do painel. Para escolher a senha nova, abra o link abaixo:",
      `${siteUrl}/painel/nova-senha/?t=${token}`,
      "",
      "O link vale por 30 minutos e só pode ser usado uma vez.",
      `Pedido feito em ${quando()} (IP ${ip}).`,
      "",
      "Se não foi você, ignore este e-mail: a senha atual continua valendo.",
    ].join("\n"),
  });
  return true;
}

export async function tokenValido(token: string): Promise<boolean> {
  if (!token) return false;
  const { DB } = await env();
  const r = await DB.prepare("SELECT 1 AS ok FROM senha_tokens WHERE hash = ? AND usado = 0 AND expira > datetime('now')").bind(await sha256(token)).first();
  return !!r;
}

// Troca a senha, invalida todos os links e todos os logins anteriores e avisa por e-mail.
export async function trocarSenha(token: string, nova: string, h: Headers): Promise<boolean> {
  const { env: e } = await getCloudflareContext({ async: true });
  const usado = await e.DB.prepare("UPDATE senha_tokens SET usado = 1 WHERE hash = ? AND usado = 0 AND expira > datetime('now')")
    .bind(await sha256(token)).run();
  if (!usado.meta.changes) return false;
  const agora = String(Math.floor(Date.now() / 1000));
  const sql = "INSERT INTO config (chave, valor, atualizado_em) VALUES (?, ?, datetime('now')) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor, atualizado_em = excluded.atualizado_em";
  await e.DB.batch([
    e.DB.prepare(sql).bind("senha_hash", await gerarHashSenha(nova)),
    e.DB.prepare(sql).bind("sessoes_desde", agora),
    e.DB.prepare("UPDATE senha_tokens SET usado = 1"),
    e.DB.prepare("DELETE FROM tentativas"),
  ]);
  try {
    await e.EMAIL.send({
      from: { name: "Painel GG Imóveis", email: "painel@ggimoveislitoral.com" },
      to: e.PAINEL_EMAIL,
      subject: "A senha do painel foi trocada",
      text: [
        "Olá, Gustavo.",
        "",
        `A senha do painel foi trocada em ${quando()} (IP ${h.get("cf-connecting-ip") ?? "desconhecido"}).`,
        "Todos os aparelhos que estavam conectados foram desconectados.",
        "",
        "Se não foi você, peça um novo link em \"Esqueci minha senha\" na página do painel.",
      ].join("\n"),
    });
  } catch (erro) {
    console.error("Falha ao avisar troca de senha", erro);
  }
  return true;
}
