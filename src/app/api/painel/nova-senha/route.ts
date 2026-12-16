// Grava a senha nova escolhida pelo link do e-mail e já entra no painel.
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { criarCookieSessao, registrarAcesso, trocarSenha } from "@/lib/acesso";

const voltar = (t: string, erro: string) =>
  new Response(null, { status: 303, headers: { Location: `/painel/nova-senha/?t=${encodeURIComponent(t)}&erro=${erro}` } });

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const t = String(form?.get("t") ?? "");
  const nova = String(form?.get("senha") ?? "");
  const repetir = String(form?.get("repetir") ?? "");
  if (nova.length < 10 || nova.length > 200) return voltar(t, "curta");
  if (nova !== repetir) return voltar(t, "diferentes");
  if (!(await trocarSenha(t, nova, req.headers))) return voltar(t, "link");
  const { valor, sessao } = await criarCookieSessao();
  const { env } = await getCloudflareContext({ async: true });
  await registrarAcesso({ email: env.PAINEL_EMAIL, sessao }, req.headers);
  return new Response(null, { status: 303, headers: { Location: "/painel/", "Set-Cookie": valor } });
}
