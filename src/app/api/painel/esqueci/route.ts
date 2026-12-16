// "Esqueci minha senha" / "Trocar senha": manda um link para o e-mail do corretor (o único endereço que o site consegue usar).
import { enviarLinkSenha } from "@/lib/acesso";
import { SITE } from "@/lib/site";

const ir = (q: string) => new Response(null, { status: 303, headers: { Location: `/painel/nova-senha/?${q}` } });

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") ?? "local";
  try {
    return ir((await enviarLinkSenha(ip, SITE.url)) ? "enviado=1" : "erro=limite");
  } catch (erro) {
    console.error("Falha ao enviar link de senha", erro);
    return ir("erro=email");
  }
}
