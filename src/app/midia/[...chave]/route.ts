// Entrega pública das fotos guardadas no R2 (as fotos dos anúncios são públicas).
// Usa o cache da Cloudflare para não gastar leituras do R2 a cada visita.
import { ambiente } from "@/lib/banco";
import { CHAVE_FOTO_RE } from "@/lib/referencia";

export async function GET(req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const chave = (await params).chave.join("/");
  if (!CHAVE_FOTO_RE.test(chave)) return new Response("Não encontrado", { status: 404 });
  const cache = (caches as unknown as { default: Cache }).default;
  const emCache = await cache.match(req.url);
  if (emCache) return emCache;
  const { FOTOS } = await ambiente();
  // ?m=1: miniatura (640 px) para cards; se ainda não existir, entrega a foto original.
  const mini = new URL(req.url).searchParams.has("m");
  const obj = (mini ? await FOTOS.get(`miniaturas/${chave}`) : null) ?? (await FOTOS.get(chave));
  if (!obj) return new Response("Não encontrado", { status: 404 });
  const resp = new Response(obj.body, {
    headers: { "Content-Type": obj.httpMetadata?.contentType ?? "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable", ETag: obj.httpEtag },
  });
  await cache.put(req.url, resp.clone());
  return resp;
}
