// Proprietário anuncia pelo site: o imóvel entra no PAINEL como "Aguardando avaliação" e NÃO aparece no site
// até o Gustavo conferir e clicar em "Publicar no site". Dados pessoais ficam só na parte privada.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { MARCA_VERSAO } from "@/lib/foto";
import { cidades, tipos, type Cidade, type Imovel } from "@/data/imoveis";
import type { DadosPrivados } from "@/data/privado-demo";
import { proximaRef, salvar } from "@/lib/banco";
import { dentroDoLimite, emailValido, normalizarWhats, texto } from "@/lib/formularios";
import { SITE } from "@/lib/site";

const MAX_FOTOS = 15;
const MAX_FOTO = 4 * 1024 ** 2; // o formulário já reduz cada foto para ~300 KB
const LIMITE_BYTES = 8 * 1024 ** 3; // mesma trava do painel (plano gratuito do R2)
const TIPOS_FOTO: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const inteiro = (v: string, max: number) => { const n = Math.round(Number(v.replace(/\D/g, ""))); return Number.isFinite(n) ? Math.min(n, max) : 0; };

export async function POST(req: Request) {
  const { env } = await getCloudflareContext({ async: true });
  const f = await req.formData().catch(() => null);
  if (!f) return Response.json({ erro: "Dados inválidos." }, { status: 400 });
  const v = (k: string, max = 200) => texto(f.get(k), max);
  if (v("site")) return Response.json({ ok: true }); // campo-armadilha = robô

  const nome = v("nome", 120);
  const telefone = normalizarWhats(v("telefone", 30));
  const emailBruto = v("email", 120).toLowerCase();
  const cidade = v("cidade") as Cidade;
  const tipo = v("tipo") as Imovel["tipo"];
  const bairro = v("bairro", 80);
  const preco = inteiro(v("preco", 20), 1e10);
  if (nome.length < 2 || !telefone) return Response.json({ erro: "Informe seu nome e um WhatsApp com DDD." }, { status: 400 });
  if (!cidades.some((c) => c.nome === cidade)) return Response.json({ erro: "Escolha a cidade." }, { status: 400 });
  if (!tipos.includes(tipo)) return Response.json({ erro: "Escolha o tipo de imóvel." }, { status: 400 });
  if (!preco) return Response.json({ erro: "Informe o valor pretendido." }, { status: 400 });
  if (f.get("autorizo") !== "sim") return Response.json({ erro: "Marque a caixa de autorização." }, { status: 400 });

  const fotos = f.getAll("fotos").filter((x): x is File => x instanceof File && x.size > 0).slice(0, MAX_FOTOS);
  if (fotos.length && f.get("marca") !== MARCA_VERSAO)
    return Response.json({ erro: "Esta página está desatualizada. Recarregue a página e envie de novo." }, { status: 409 });
  for (const foto of fotos) {
    if (!TIPOS_FOTO[foto.type]) return Response.json({ erro: "Envie fotos em JPG, PNG ou WEBP." }, { status: 400 });
    if (foto.size > MAX_FOTO) return Response.json({ erro: "Uma das fotos é grande demais." }, { status: 400 });
  }

  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  if (!(await dentroDoLimite(env.DB, ip, "anunciar", 3))) return Response.json({ erro: "Muitos envios seguidos. Tente de novo mais tarde ou fale comigo no WhatsApp." }, { status: 429 });

  const uso = await env.DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS total FROM fotos").first<{ total: number }>();
  const tamanho = fotos.reduce((t, x) => t + x.size, 0);
  const fotosCabem = (uso?.total ?? 0) + tamanho <= LIMITE_BYTES;

  const ref = await proximaRef(cidade);
  const imagens: string[] = [];
  if (fotosCabem) {
    for (const foto of fotos) {
      const chave = `imoveis/${ref}/${crypto.randomUUID()}.${TIPOS_FOTO[foto.type]}`;
      await env.FOTOS.put(chave, foto.stream(), { httpMetadata: { contentType: foto.type, cacheControl: "public, max-age=31536000, immutable" } });
      await env.DB.prepare("INSERT INTO fotos (chave, ref, bytes) VALUES (?, ?, ?)").bind(chave, ref, foto.size).run();
      imagens.push(`/midia/${chave}`);
    }
  }

  const finalidade = v("finalidade") === "aluguel" ? "aluguel" : "venda";
  const descricao = v("descricao", 3000);
  const pub: Imovel = {
    // bairro agora é opcional no formulário
    slug: "", ref, titulo: bairro ? `${tipo} em ${bairro}, ${cidade}` : `${tipo} em ${cidade}`, tipo, finalidade, cidade, bairro, preco,
    condominio: inteiro(v("condominio", 20), 1e7) || undefined,
    area: inteiro(v("area", 10), 100000), dormitorios: inteiro(v("dormitorios", 3), 50), suites: inteiro(v("suites", 3), 50),
    banheiros: inteiro(v("banheiros", 3), 50), vagas: inteiro(v("vagas", 3), 50), distanciaPraia: inteiro(v("praia", 10), 100000),
    vistaMar: v("vistaMar") === "sim", destaque: true, resumo: "", descricao: descricao ? descricao.split(/\n\s*\n/) : [],
    caracteristicas: [], lazer: [], imagens,
  };
  const priv: DadosPrivados = {
    status: "Aguardando avaliação", endereco: v("endereco", 200), complemento: v("complemento", 100), cep: v("cep", 12),
    proprietario: nome, telefone, email: emailValido(emailBruto) ? emailBruto : "", chaves: "Com o proprietário", chavesObs: "",
    comissao: "6%", exclusividade: false, exclusividadeAte: "", captadoEm: new Date().toISOString().slice(0, 10),
    observacoes: ["Enviado pelo próprio proprietário no site. Conferir fotos, preço e informações antes de publicar.",
      !fotosCabem && fotos.length ? `As ${fotos.length} fotos não foram guardadas: limite de 8 GB de fotos atingido.` : ""].filter(Boolean).join("\n"),
  };
  const salvo = await salvar({ pub, priv });

  // Também entra na planilha de clientes, como já acontecia antes.
  await env.DB.prepare("INSERT INTO clientes (nome, telefone, email, interesse, ref, imovel, bairro, cidade, valor, finalidade, mensagem, pagina, ip, sessao) VALUES (?, ?, ?, 'Quer anunciar imóvel', ?, ?, ?, ?, ?, ?, ?, '/anunciar/', ?, ?)")
    .bind(nome, telefone, priv.email, salvo.pub.ref, salvo.pub.titulo, bairro, cidade, preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }),
      finalidade === "aluguel" ? "Alugar" : "Vender", `Enviado pelo formulário com ${imagens.length} foto(s). Aguardando avaliação no painel.`, ip,
      /^[a-z0-9-]{8,40}$/i.test(v("sessao", 40)) ? v("sessao", 40) : null).run();

  try {
    await env.EMAIL.send({
      from: { name: "Site GG Imóveis", email: "painel@ggimoveislitoral.com" },
      to: env.PAINEL_EMAIL,
      subject: `Imóvel para avaliar: ${salvo.pub.ref} – ${salvo.pub.titulo}`,
      text: [
        `${nome} (WhatsApp ${telefone}) enviou um imóvel pelo site.`,
        `${salvo.pub.titulo} – ${finalidade === "aluguel" ? "aluguel" : "venda"} – ${preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 })}`,
        `Fotos recebidas: ${imagens.length}`,
        "", "Ele NÃO aparece no site. Está no painel como \"Aguardando avaliação\": confira e clique em \"Publicar no site\" quando estiver tudo certo.",
        `${SITE.url}/painel/`,
      ].join("\n"),
    });
  } catch (e) {
    console.error("Falha ao avisar imóvel para avaliar", e);
  }
  return Response.json({ ok: true, ref: salvo.pub.ref });
}
