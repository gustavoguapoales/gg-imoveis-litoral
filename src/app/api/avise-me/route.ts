// Cadastro público do "Avise-me de novos imóveis". Os contatos ficam só no banco e no painel.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cidades, tipos } from "@/data/imoveis";
import { descreverInteresse, linkCancelar } from "@/lib/alertas";
import { dentroDoLimite, emailValido, normalizarWhats, texto } from "@/lib/formularios";
import { SITE } from "@/lib/site";

export async function POST(req: Request) {
  const { env } = await getCloudflareContext({ async: true });
  const d = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!d) return Response.json({ erro: "Dados inválidos." }, { status: 400 });
  if (texto(d.site, 50)) return Response.json({ ok: true, link: "" }); // campo-armadilha preenchido = robô

  const nome = texto(d.nome, 80);
  const emailBruto = texto(d.email, 120).toLowerCase();
  const email = emailValido(emailBruto) ? emailBruto : "";
  const whatsapp = normalizarWhats(texto(d.whatsapp, 30));
  if (nome.length < 2) return Response.json({ erro: "Informe seu nome." }, { status: 400 });
  if (!email && !whatsapp) return Response.json({ erro: "Informe um e-mail válido ou um WhatsApp com DDD." }, { status: 400 });
  if (d.consentimento !== true) return Response.json({ erro: "Marque a caixa autorizando os avisos." }, { status: 400 });

  const cidade = cidades.some((c) => c.nome === d.cidade) ? String(d.cidade) : null;
  const tipo = tipos.includes(d.tipo as never) ? String(d.tipo) : null;
  const finalidade = d.finalidade === "venda" || d.finalidade === "aluguel" ? d.finalidade : null;
  const preco = Math.round(Number(d.preco_max));
  const preco_max = Number.isFinite(preco) && preco > 0 ? Math.min(preco, 1e10) : null;

  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  if (!(await dentroDoLimite(env.DB, ip, "avise-me", 5))) return Response.json({ erro: "Muitos cadastros seguidos. Tente de novo mais tarde." }, { status: 429 });

  const token = crypto.randomUUID().replace(/-/g, "");
  await env.DB.prepare("INSERT INTO alertas (token, nome, email, whatsapp, finalidade, cidade, tipo, preco_max, ip) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(token, nome, email || null, whatsapp || null, finalidade, cidade, tipo, preco_max, ip).run();

  try {
    await env.EMAIL.send({
      from: { name: "Site GG Imóveis", email: "painel@ggimoveislitoral.com" },
      to: env.PAINEL_EMAIL,
      subject: `Novo "Avise-me": ${nome} – ${descreverInteresse({ finalidade, cidade, tipo, preco_max })}`,
      text: [
        `${nome} pediu para ser avisado(a) de novos imóveis.`,
        `Procura: ${descreverInteresse({ finalidade, cidade, tipo, preco_max })}`,
        ...(whatsapp ? [`WhatsApp: ${whatsapp}`] : []), ...(email ? [`E-mail: ${email}`] : []),
        "", `Quando você publicar um imóvel que combine, o site te avisa por e-mail. Lista completa: ${SITE.url}/painel/avisos/`,
      ].join("\n"),
    });
  } catch (e) {
    console.error("Falha ao enviar aviso de cadastro", e);
  }
  return Response.json({ ok: true, link: linkCancelar(token) });
}
