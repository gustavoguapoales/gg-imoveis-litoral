// "Avise-me de novos imóveis": quando um imóvel entra no site, procura quem pediu algo parecido
// (cidade, tipo, finalidade e preço máximo) e avisa o Gustavo por e-mail, uma vez por pessoa e imóvel.
// O e-mail do site (Cloudflare Email Routing, gratuito) só entrega para o e-mail do Gustavo; por isso o aviso
// ao cliente é feito pelo painel (/painel/avisos), com a mensagem pronta para WhatsApp ou e-mail.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Imovel } from "@/data/imoveis";
import { SITE, precoImovel } from "@/lib/site";
import { linkWhatsDe } from "@/lib/formularios";

export type Alerta = {
  id: number; token: string; nome: string; email: string | null; whatsapp: string | null;
  finalidade: string | null; cidade: string | null; tipo: string | null; preco_max: number | null;
};

export const descreverInteresse = (a: Pick<Alerta, "finalidade" | "cidade" | "tipo" | "preco_max">) =>
  [
    a.tipo ?? "Qualquer tipo",
    a.finalidade === "aluguel" ? "para alugar" : a.finalidade === "venda" ? "para comprar" : "",
    a.cidade ? `em ${a.cidade}` : "em qualquer cidade",
    a.preco_max ? `até ${a.preco_max.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}` : "",
  ].filter(Boolean).join(" ");

export const linkImovel = (i: Pick<Imovel, "slug">) => `${SITE.url}/imoveis/${i.slug}/`;
export const linkCancelar = (token: string) => `${SITE.url}/avise-me/cancelar/?t=${token}`;

// Mensagem pronta para o Gustavo mandar ao cliente.
export function mensagemCliente(a: Pick<Alerta, "nome" | "token">, i: Pick<Imovel, "titulo" | "bairro" | "cidade" | "preco" | "precoAluguel" | "finalidade" | "slug">) {
  return [
    `Olá, ${a.nome.split(" ")[0]}! Aqui é o Gustavo, da GG Imóveis Litoral.`,
    `Entrou um imóvel dentro do que você pediu no "Avise-me de novos imóveis":`,
    `${i.titulo} – ${i.bairro}, ${i.cidade} – ${precoImovel(i)}`,
    linkImovel(i),
    "",
    `Se não quiser mais receber avisos: ${linkCancelar(a.token)}`,
  ].join("\n");
}

export async function avisarInteressados(i: Imovel) {
  const { env } = await getCloudflareContext({ async: true });
  const r = await env.DB.prepare(
    `SELECT a.* FROM alertas a
     WHERE a.ativo = 1
       AND (a.cidade IS NULL OR a.cidade = ?) AND (a.tipo IS NULL OR a.tipo = ?)
       AND (
         (a.finalidade IS NULL AND (a.preco_max IS NULL OR a.preco_max >= ?))
         OR (a.finalidade = ? AND (a.preco_max IS NULL OR a.preco_max >= ?))
         OR (? > 0 AND a.finalidade = 'aluguel' AND (a.preco_max IS NULL OR a.preco_max >= ?))
       )
       AND NOT EXISTS (SELECT 1 FROM alertas_avisos v WHERE v.alerta_id = a.id AND v.ref = ?)`,
  ).bind(i.cidade, i.tipo, i.preco, i.finalidade, i.preco, i.precoAluguel ?? 0, i.precoAluguel ?? 0, i.ref).all<Alerta>();
  if (!r.results.length) return 0;
  await env.DB.batch(r.results.map((a) => env.DB.prepare("INSERT OR IGNORE INTO alertas_avisos (alerta_id, ref) VALUES (?, ?)").bind(a.id, i.ref)));

  const linhas = r.results.map((a, k) => [
    `${k + 1}. ${a.nome} – quer: ${descreverInteresse(a)}`,
    a.whatsapp && `   WhatsApp: ${a.whatsapp} → ${linkWhatsDe(a.whatsapp, mensagemCliente(a, i))}`,
    a.email && `   E-mail: ${a.email}`,
  ].filter(Boolean).join("\n"));
  try {
    await env.EMAIL.send({
      from: { name: "Site GG Imóveis", email: "painel@ggimoveislitoral.com" },
      to: env.PAINEL_EMAIL,
      subject: `Novo imóvel combina com ${r.results.length} ${r.results.length === 1 ? "cliente" : "clientes"}: ${i.ref}`,
      text: [
        `O imóvel ${i.ref} acabou de entrar no site:`,
        `${i.titulo} – ${i.bairro}, ${i.cidade} – ${precoImovel(i)}`,
        linkImovel(i),
        "",
        `Ele combina com o "Avise-me de novos imóveis" de:`,
        "",
        ...linhas,
        "",
        `Para avisar cada pessoa, toque no link do WhatsApp (a mensagem já vai pronta) ou abra o painel: ${SITE.url}/painel/avisos/`,
      ].join("\n"),
    });
  } catch (e) {
    console.error("Falha ao enviar e-mail de novos imóveis", e);
  }
  return r.results.length;
}
