import type { MetadataRoute } from "next";
import { listarPublicos } from "@/lib/banco";
import { SITE } from "@/lib/site";
import { cidades } from "@/data/imoveis";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const imoveis = await listarPublicos();
  return [
    { url: `${SITE.url}/`, priority: 1 },
    { url: `${SITE.url}/imoveis/`, priority: 0.9 },
    { url: `${SITE.url}/anunciar/`, priority: 0.7 },
    { url: `${SITE.url}/avaliacao/`, priority: 0.7 },
    { url: `${SITE.url}/drone/`, priority: 0.6 },
    { url: `${SITE.url}/contato/`, priority: 0.6 },
    { url: `${SITE.url}/simulador/`, priority: 0.6 },
    { url: `${SITE.url}/avise-me/`, priority: 0.6 },
    { url: `${SITE.url}/sobre/`, priority: 0.7 },
    ...cidades.map((c) => ({ url: `${SITE.url}/${c.slug}/`, priority: 0.85 })),
    ...imoveis.map((i) => ({ url: `${SITE.url}/imoveis/${i.slug}/`, priority: 0.8 })),
  ];
}
