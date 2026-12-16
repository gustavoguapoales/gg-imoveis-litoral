// Duplica um imóvel do painel (cria um rascunho com nova referência e cópia das fotos). Exige login.
import { duplicar } from "@/lib/banco";
import { verificarAcesso } from "@/lib/acesso";
import { REF_RE } from "@/lib/referencia";

export async function POST(req: Request) {
  if (!(await verificarAcesso(req.headers))) return Response.json({ erro: "Acesso não autorizado." }, { status: 401 });
  const ref = new URL(req.url).searchParams.get("ref") ?? "";
  if (!REF_RE.test(ref)) return Response.json({ erro: "Referência inválida." }, { status: 400 });
  const registro = await duplicar(ref);
  if (!registro) return Response.json({ erro: "Imóvel não encontrado." }, { status: 404 });
  return Response.json({ registro }, { headers: { "Cache-Control": "no-store" } });
}
