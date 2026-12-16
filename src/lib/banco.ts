// Acesso ao banco D1. Só roda no servidor (Cloudflare Worker).
// Regra principal: as funções "públicas" leem SOMENTE a coluna `publico`.
// Os dados do proprietário (coluna `privado`) só saem por funções do painel, chamadas por rotas protegidas.

import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Imovel } from "@/data/imoveis";
import { NAO_PUBLICADOS, NO_SITE, type DadosPrivados, type StatusImovel } from "@/data/privado-demo";
import { avisarInteressados } from "@/lib/alertas";
import { CHAVE_FOTO_RE, proximaRefDe, refDaCidade } from "@/lib/referencia";

export type Registro = { pub: Imovel; priv: DadosPrivados };


export async function ambiente() {
  return (await getCloudflareContext({ async: true })).env;
}

// ---------- Site público ----------

export async function listarPublicos(): Promise<Imovel[]> {
  const { DB } = await ambiente();
  const r = await DB.prepare(
    `SELECT publico FROM imoveis WHERE status IN (${NO_SITE.map(() => "?").join(",")}) ORDER BY criado_em DESC, ordem`, // mais recentes primeiro
  ).bind(...NO_SITE).all<{ publico: string }>();
  return r.results.map((l) => JSON.parse(l.publico) as Imovel);
}

export async function obterPublico(slug: string): Promise<Imovel | null> {
  const { DB } = await ambiente();
  const l = await DB.prepare(`SELECT publico FROM imoveis WHERE slug = ? AND status IN (${NO_SITE.map(() => "?").join(",")})`)
    .bind(slug, ...NO_SITE).first<{ publico: string }>();
  return l ? (JSON.parse(l.publico) as Imovel) : null;
}

// Endereço atual de um imóvel que mudou de endereço (para redirecionar links antigos).
export async function slugAtual(antigo: string): Promise<string | null> {
  const { DB } = await ambiente();
  const l = await DB.prepare(
    `SELECT i.slug FROM redirecionamentos r JOIN imoveis i ON i.ref = r.ref WHERE r.de = ? AND i.status IN (${NO_SITE.map(() => "?").join(",")})`,
  ).bind(antigo, ...NO_SITE).first<{ slug: string }>();
  return l?.slug ?? null;
}

// ---------- Painel (somente rotas protegidas) ----------

export async function listarTodos(): Promise<Registro[]> {
  const { DB } = await ambiente();
  const r = await DB.prepare("SELECT status, publico, privado FROM imoveis ORDER BY criado_em DESC, ordem")
    .all<{ status: StatusImovel; publico: string; privado: string }>();
  return r.results.map((l) => ({ pub: JSON.parse(l.publico), priv: { ...JSON.parse(l.privado), status: l.status } }));
}

const slugify = (t: string) =>
  t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 80);

// Endereço do imóvel: título (sem "(cópia)") + cidade, se o título não tiver, + Ref. Ex.: casa-com-piscina-itanhaem-gg-0207.
function gerarSlug(p: Imovel): string {
  const titulo = slugify(p.titulo.replace(/\(c[oó]pia\)/gi, "")).slice(0, 70).replace(/-$/, "");
  const cidade = slugify(p.cidade);
  return [titulo, titulo.includes(cidade) ? "" : cidade, p.ref.toLowerCase()].filter(Boolean).join("-");
}

export async function salvar(r: Registro): Promise<Registro> {
  const { DB } = await ambiente();
  const { status, ...privado } = r.priv;
  // A Ref começa com as letras da cidade. Se a cidade de um imóvel novo ou rascunho mudar, ele ganha a Ref da nova cidade.
  if (!refDaCidade(r.pub.ref, r.pub.cidade)) {
    const atual = await DB.prepare("SELECT status FROM imoveis WHERE ref = ?").bind(r.pub.ref).first<{ status: StatusImovel }>();
    if (!atual || NAO_PUBLICADOS.includes(atual.status)) r = await trocarRef(r, await proximaRef(r.pub.cidade), !!atual);
  }
  const existente = await DB.prepare("SELECT slug, status, publico, privado FROM imoveis WHERE ref = ?").bind(r.pub.ref)
    .first<{ slug: string; status: StatusImovel; publico: string; privado: string }>();
  // O endereço (slug) acompanha o título enquanto o imóvel é Rascunho; depois de publicado fica fixo (preserva links e Google).
  // Se mudar, o endereço antigo continua funcionando (redireciona para o novo).
  let slug = existente?.slug ?? gerarSlug(r.pub);
  if (existente && NAO_PUBLICADOS.includes(existente.status)) {
    const novo = gerarSlug(r.pub);
    if (novo !== existente.slug) {
      await DB.prepare("INSERT OR REPLACE INTO redirecionamentos (de, ref) VALUES (?, ?)").bind(existente.slug, r.pub.ref).run();
      slug = novo;
    }
  }
  // Mapa: o site só recebe uma região deslocada do ponto real (sorteada uma vez; muda só se o ponto mudar).
  const antes = existente ? { pub: JSON.parse(existente.publico) as Imovel, priv: JSON.parse(existente.privado) as DadosPrivados } : null;
  const loc = privado.localizacao;
  const mesmoPonto = !!loc && !!antes?.priv.localizacao && antes.priv.localizacao.lat === loc.lat && antes.priv.localizacao.lng === loc.lng;
  const regiao = !loc ? undefined : mesmoPonto && antes?.pub.regiao ? antes.pub.regiao : regiaoAproximada(loc);
  const pub: Imovel = { ...r.pub, slug, regiao };
  if (existente) {
    await DB.prepare("UPDATE imoveis SET slug = ?, status = ?, publico = ?, privado = ?, atualizado_em = datetime('now') WHERE ref = ?")
      .bind(slug, status, JSON.stringify(pub), JSON.stringify(privado), pub.ref).run();
  } else {
    await DB.prepare("INSERT INTO imoveis (ref, slug, status, publico, privado, ordem) VALUES (?, ?, ?, ?, ?, -1)")
      .bind(pub.ref, slug, status, JSON.stringify(pub), JSON.stringify(privado)).run();
  }
  // Fotos enviadas antes de salvar ficam ligadas a esta Ref (para apagar junto se o imóvel for excluído).
  const chaves = pub.imagens.filter((u) => u.startsWith("/midia/")).map((u) => u.slice(7));
  if (chaves.length) await DB.prepare(`UPDATE fotos SET ref = ? WHERE chave IN (${chaves.map(() => "?").join(",")})`).bind(pub.ref, ...chaves).run();
  await registrarProprietario(pub, r.priv);
  // Entrou no site agora (não é edição de quem já estava publicado): avisa quem pediu "Avise-me de novos imóveis".
  if (NO_SITE.includes(status) && !(existente && NO_SITE.includes(existente.status))) {
    try { await avisarInteressados(pub); } catch (e) { console.error("Falha nos avisos de novos imóveis", e); }
  }
  return { pub, priv: r.priv };
}

// Centro do círculo público: o ponto real deslocado de 300 m a 1 km em direção sorteada e arredondado (~100 m).
// O círculo do site tem raio de 1,8 km (cerca de 10 km²), então cobre o imóvel sem revelar rua ou prédio.
function regiaoAproximada(p: { lat: number; lng: number }) {
  const distancia = 300 + Math.random() * 700; // metros
  const angulo = Math.random() * 2 * Math.PI;
  const lat = p.lat + (distancia * Math.cos(angulo)) / 111320;
  const lng = p.lng + (distancia * Math.sin(angulo)) / (111320 * Math.cos((p.lat * Math.PI) / 180));
  return { lat: Math.round(lat * 1000) / 1000, lng: Math.round(lng * 1000) / 1000 };
}

const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
const dataBR = (iso: string) => (iso ? iso.split("-").reverse().join("/") : "");

// Guarda uma cópia dos dados do proprietário para a planilha "Proprietários GG Imóveis".
async function registrarProprietario(pub: Imovel, priv: DadosPrivados, situacao?: string) {
  const { DB } = await ambiente();
  const dados = {
    ref: pub.ref, proprietario: priv.proprietario, telefone: priv.telefone, email: priv.email,
    endereco: priv.endereco, complemento: priv.complemento, cep: priv.cep, bairro: pub.bairro, cidade: pub.cidade,
    imovel: pub.titulo, finalidade: pub.finalidade === "aluguel" ? "Aluguel" : pub.precoAluguel ? "Venda e locação" : "Venda",
    valor: pub.finalidade === "aluguel" ? `${brl(pub.preco)}/mês` : pub.precoAluguel ? `${brl(pub.preco)} ou ${brl(pub.precoAluguel)}/mês` : brl(pub.preco),
    situacao: situacao ?? (NO_SITE.includes(priv.status) ? `No site (${priv.status})` : priv.status),
    comissao: priv.comissao, exclusividade: priv.exclusividade ? dataBR(priv.exclusividadeAte) || "Sim" : "Não",
    captado: dataBR(priv.captadoEm), chaves: [priv.chaves, priv.chavesObs].filter(Boolean).join(" — "), observacoes: priv.observacoes,
  };
  await DB.prepare(
    "INSERT INTO proprietarios (ref, dados, atualizado_em, sincronizado) VALUES (?, ?, datetime('now'), 0) " +
    "ON CONFLICT(ref) DO UPDATE SET dados = excluded.dados, atualizado_em = excluded.atualizado_em, sincronizado = 0",
  ).bind(pub.ref, JSON.stringify(dados)).run();
}

export async function proximaRef(cidade: Imovel["cidade"]): Promise<string> {
  const { DB } = await ambiente();
  const r = await DB.prepare("SELECT ref FROM imoveis").all<{ ref: string }>();
  return proximaRefDe(cidade, r.results.map((l) => l.ref));
}

// Muda a Ref de um rascunho (ex.: a cidade mudou). O registro antigo do proprietário fica marcado na planilha.
async function trocarRef(r: Registro, nova: string, existe: boolean): Promise<Registro> {
  const { DB } = await ambiente();
  const antiga = r.pub.ref;
  if (existe) {
    const antes = await DB.prepare("SELECT publico, privado FROM imoveis WHERE ref = ?").bind(antiga).first<{ publico: string; privado: string }>();
    if (antes) await registrarProprietario(JSON.parse(antes.publico), { ...JSON.parse(antes.privado), status: "Rascunho" }, `Ref mudou para ${nova}`);
    await DB.batch([
      DB.prepare("UPDATE imoveis SET ref = ? WHERE ref = ?").bind(nova, antiga),
      DB.prepare("UPDATE fotos SET ref = ? WHERE ref = ?").bind(nova, antiga),
      DB.prepare("UPDATE redirecionamentos SET ref = ? WHERE ref = ?").bind(nova, antiga),
    ]);
  }
  return { ...r, pub: { ...r.pub, ref: nova } };
}

// Exclui o imóvel e as fotos dele que estão no R2.
export async function remover(ref: string) {
  const { DB, FOTOS } = await ambiente();
  // Mantém o proprietário na planilha, marcado como excluído do painel.
  const antes = await DB.prepare("SELECT publico, privado FROM imoveis WHERE ref = ?").bind(ref).first<{ publico: string; privado: string }>();
  if (antes) await registrarProprietario(JSON.parse(antes.publico), { ...JSON.parse(antes.privado), status: "Suspenso" }, "Excluído do painel");
  const fotos = await DB.prepare("SELECT chave FROM fotos WHERE ref = ?").bind(ref).all<{ chave: string }>();
  if (fotos.results.length) await FOTOS.delete(fotos.results.flatMap((f) => [f.chave, `miniaturas/${f.chave}`]));
  await DB.batch([DB.prepare("DELETE FROM fotos WHERE ref = ?").bind(ref), DB.prepare("DELETE FROM imoveis WHERE ref = ?").bind(ref)]);
}

// Cria uma cópia de um imóvel (nova referência, como rascunho). As fotos do R2 são copiadas com chave nova,
// para que excluir uma foto em um anúncio não apague a do outro.
export async function duplicar(ref: string): Promise<Registro | null> {
  const { DB, FOTOS } = await ambiente();
  const l = await DB.prepare("SELECT status, publico, privado FROM imoveis WHERE ref = ?").bind(ref).first<{ status: StatusImovel; publico: string; privado: string }>();
  if (!l) return null;
  const pub = JSON.parse(l.publico) as Imovel;
  const priv = { ...JSON.parse(l.privado), status: "Rascunho" } as DadosPrivados;
  const nova = await proximaRef(pub.cidade);
  const imagens: string[] = [];
  const ilustrativas: string[] = []; // mantém a marcação "ilustrativa" nas cópias
  for (const src of pub.imagens) {
    const m = src.startsWith("/midia/") && CHAVE_FOTO_RE.exec(src.slice(7));
    if (!m) { imagens.push(src); if (pub.fotosIlustrativas?.includes(src)) ilustrativas.push(src); continue; }
    const obj = await FOTOS.get(m[0]);
    if (!obj) continue;
    const corpo = await obj.arrayBuffer();
    const chave = `imoveis/${nova}/${crypto.randomUUID()}.${m[1]}`;
    await FOTOS.put(chave, corpo, { httpMetadata: { contentType: obj.httpMetadata?.contentType ?? "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
    const mini = await FOTOS.get(`miniaturas/${m[0]}`);
    let bytes = corpo.byteLength;
    if (mini) { const b = await mini.arrayBuffer(); bytes += b.byteLength; await FOTOS.put(`miniaturas/${chave}`, b, { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } }); }
    await DB.prepare("INSERT INTO fotos (chave, ref, bytes) VALUES (?, ?, ?)").bind(chave, nova, bytes).run();
    imagens.push(`/midia/${chave}`);
    if (pub.fotosIlustrativas?.includes(src)) ilustrativas.push(`/midia/${chave}`);
  }
  return salvar({ pub: { ...pub, ref: nova, slug: "", titulo: `${pub.titulo} (cópia)`, imagens, fotosIlustrativas: ilustrativas.length ? ilustrativas : undefined }, priv });
}
