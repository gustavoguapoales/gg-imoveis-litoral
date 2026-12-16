// Envio de fotos pelo painel para o R2, com trava de espaço para nunca passar do plano gratuito.
import { ambiente } from "@/lib/banco";
import { verificarAcesso } from "@/lib/acesso";
import { CHAVE_FOTO_RE, REF_RE } from "@/lib/referencia";
import { MARCA_VERSAO } from "@/lib/foto";

const LIMITE_BYTES = 8 * 1024 ** 3; // 8 GB (o gratuito é 10 GB)
const MAX_FOTO = 5 * 1024 ** 2; // 5 MB por foto (o painel já reduz para ~300 KB)
const TIPOS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export async function POST(req: Request) {
  if (!(await verificarAcesso(req.headers))) return Response.json({ erro: "Acesso não autorizado." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const arquivo = form?.get("foto");
  const ref = String(form?.get("ref") ?? "");
  if (!(arquivo instanceof File) || !REF_RE.test(ref)) return Response.json({ erro: "Envie uma foto válida." }, { status: 400 });
  // Painel aberto numa versão antiga (sem marca d'água): não aceita, pede para recarregar.
  if (form?.get("marca") !== MARCA_VERSAO)
    return Response.json({ erro: "O painel está desatualizado. Recarregue a página (F5 ou puxe a tela para baixo) e envie a foto de novo." }, { status: 409 });
  const ext = TIPOS[arquivo.type];
  if (!ext) return Response.json({ erro: "Formato não aceito. Use JPG, PNG ou WEBP." }, { status: 400 });
  if (arquivo.size > MAX_FOTO) return Response.json({ erro: "Foto muito grande (máximo 5 MB)." }, { status: 400 });

  const { DB, FOTOS } = await ambiente();
  const uso = await DB.prepare("SELECT COALESCE(SUM(bytes), 0) AS total FROM fotos").first<{ total: number }>();
  if ((uso?.total ?? 0) + arquivo.size > LIMITE_BYTES)
    return Response.json({ erro: "Limite de 8 GB de fotos atingido. Apague fotos antigas antes de enviar novas." }, { status: 507 });

  const chave = `imoveis/${ref}/${crypto.randomUUID()}.${ext}`;
  await FOTOS.put(chave, arquivo.stream(), { httpMetadata: { contentType: arquivo.type, cacheControl: "public, max-age=31536000, immutable" } });
  // Miniatura opcional (feita no aparelho) para os cards carregarem rápido.
  const mini = form?.get("miniatura");
  let bytes = arquivo.size;
  if (mini instanceof File && mini.type === "image/jpeg" && mini.size <= 400 * 1024) {
    await FOTOS.put(`miniaturas/${chave}`, mini.stream(), { httpMetadata: { contentType: "image/jpeg", cacheControl: "public, max-age=31536000, immutable" } });
    bytes += mini.size;
  }
  await DB.prepare("INSERT INTO fotos (chave, ref, bytes) VALUES (?, ?, ?)").bind(chave, ref, bytes).run();
  return Response.json({ url: `/midia/${chave}`, bytes: arquivo.size });
}

// Apaga uma foto (libera espaço no R2).
export async function DELETE(req: Request) {
  if (!(await verificarAcesso(req.headers))) return Response.json({ erro: "Acesso não autorizado." }, { status: 401 });
  const chave = new URL(req.url).searchParams.get("chave") ?? "";
  if (!CHAVE_FOTO_RE.test(chave)) return Response.json({ erro: "Foto inválida." }, { status: 400 });
  const { DB, FOTOS } = await ambiente();
  await FOTOS.delete([chave, `miniaturas/${chave}`]);
  await DB.prepare("DELETE FROM fotos WHERE chave = ?").bind(chave).run();
  const cache = (caches as unknown as { default: Cache }).default;
  await cache.delete(new URL(`/midia/${chave}`, req.url).toString());
  await cache.delete(new URL(`/midia/${chave}?m=1`, req.url).toString());
  return Response.json({ ok: true });
}
