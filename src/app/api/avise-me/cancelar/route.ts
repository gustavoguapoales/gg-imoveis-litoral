// Cancela o "Avise-me" pelo link pessoal (só por POST: prévias de link do WhatsApp não cancelam sem querer).
import { getCloudflareContext } from "@opennextjs/cloudflare";

export async function POST(req: Request) {
  const { env } = await getCloudflareContext({ async: true });
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("t") ?? "");
  let ok = false;
  if (/^[a-f0-9]{32}$/.test(token)) {
    const r = await env.DB.prepare("UPDATE alertas SET ativo = 0, cancelado_em = datetime('now') WHERE token = ? AND ativo = 1").bind(token).run();
    ok = r.meta.changes > 0;
  }
  return Response.redirect(new URL(`/avise-me/cancelar/?t=${token}&${ok ? "cancelado=1" : "erro=1"}`, req.url), 303);
}
