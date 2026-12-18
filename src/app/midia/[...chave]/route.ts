// Entrega pública das fotos guardadas no R2 (as fotos dos anúncios são públicas).
// Usa o cache da Cloudflare para não gastar leituras do R2 a cada visita.
// Também entrega os vídeos e capas da página de drone (pasta drone/ do R2), com suporte a
// pedidos parciais (Range), que o Safari e o celular usam para tocar vídeo.
import { ambiente } from "@/lib/banco";
import { CHAVE_FOTO_RE } from "@/lib/referencia";

const CHAVE_DRONE_RE = /^drone\/[\w-]+\.(mp4|jpg|webp)$/;
const CACHE_LONGO = "public, max-age=31536000, immutable";

export async function GET(req: Request, { params }: { params: Promise<{ chave: string[] }> }) {
  const chave = (await params).chave.join("/");
  const drone = CHAVE_DRONE_RE.test(chave);
  if (!drone && !CHAVE_FOTO_RE.test(chave)) return new Response("Não encontrado", { status: 404 });
  const { FOTOS } = await ambiente();

  // Pedido de um trecho do vídeo: vai direto ao R2 (o cache guarda só o arquivo inteiro).
  if (drone && req.headers.has("range")) {
    let obj: R2ObjectBody | R2Object | null;
    try {
      obj = await FOTOS.get(chave, { range: req.headers });
    } catch {
      return new Response("Trecho inválido", { status: 416 });
    }
    if (!obj || !("body" in obj)) return new Response("Não encontrado", { status: 404 });
    const tamanho = obj.size;
    const r = obj.range as { offset?: number; length?: number; suffix?: number } | undefined;
    const inicio = r?.suffix !== undefined ? Math.max(0, tamanho - r.suffix) : (r?.offset ?? 0);
    const comprimento = r?.suffix !== undefined ? tamanho - inicio : (r?.length ?? tamanho - inicio);
    return new Response(obj.body, {
      status: 206,
      headers: {
        "Content-Type": obj.httpMetadata?.contentType ?? "video/mp4",
        "Content-Length": String(comprimento),
        "Content-Range": `bytes ${inicio}-${inicio + comprimento - 1}/${tamanho}`,
        "Accept-Ranges": "bytes",
        "Cache-Control": CACHE_LONGO,
        ETag: obj.httpEtag,
      },
    });
  }

  const cache = (caches as unknown as { default: Cache }).default;
  const emCache = await cache.match(req.url);
  if (emCache) return emCache;
  // ?m=1: miniatura (640 px) para cards; se ainda não existir, entrega a foto original.
  const mini = !drone && new URL(req.url).searchParams.has("m");
  const obj = (mini ? await FOTOS.get(`miniaturas/${chave}`) : null) ?? (await FOTOS.get(chave));
  if (!obj) return new Response("Não encontrado", { status: 404 });
  const headers: Record<string, string> = { "Content-Type": obj.httpMetadata?.contentType ?? "image/jpeg", "Cache-Control": CACHE_LONGO, ETag: obj.httpEtag };
  if (drone) {
    headers["Accept-Ranges"] = "bytes";
    headers["Content-Length"] = String(obj.size);
  }
  const resp = new Response(obj.body, { headers });
  await cache.put(req.url, resp.clone());
  return resp;
}
