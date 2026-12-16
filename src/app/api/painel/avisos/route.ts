// Ações da página "Avise-me" do painel (marcar como avisado, cancelar cadastro). Exige login.
import { ambiente } from "@/lib/banco";
import { verificarAcesso } from "@/lib/acesso";
import { REF_RE } from "@/lib/referencia";

export async function POST(req: Request) {
  if (!(await verificarAcesso(req.headers))) return Response.redirect(new URL("/painel/", req.url), 303);
  const f = await req.formData().catch(() => null);
  const acao = String(f?.get("acao") ?? "");
  const id = Number(f?.get("id"));
  const ref = String(f?.get("ref") ?? "");
  const { DB } = await ambiente();
  if (Number.isInteger(id) && id > 0) {
    if (acao === "avisado" && REF_RE.test(ref))
      await DB.prepare("UPDATE alertas_avisos SET cliente_avisado_em = datetime('now') WHERE alerta_id = ? AND ref = ?").bind(id, ref).run();
    if (acao === "cancelar")
      await DB.prepare("UPDATE alertas SET ativo = 0, cancelado_em = datetime('now') WHERE id = ?").bind(id).run();
  }
  return Response.redirect(new URL("/painel/avisos/?ok=1", req.url), 303);
}
