import { og } from "@/lib/meta";
import { SITE } from "@/lib/site";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CardImovel } from "@/components/CardImovel";
import { FormAviseMe } from "@/components/FormAviseMe";
import { IconeCheck, IconeWhatsApp } from "@/components/Icones";
import { MapaRegioes } from "@/components/MapaRegioes";
import { cidades } from "@/data/imoveis";
import { CREDITOS } from "@/data/creditos";
import { PAGINAS_CIDADES } from "@/data/paginas-cidades";
import { listarPublicos } from "@/lib/banco";
import { linkWhatsApp } from "@/lib/site";

export const dynamic = "force-dynamic";

const achar = (slug: string) => cidades.find((c) => c.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[cidade]">): Promise<Metadata> {
  const c = achar((await params).cidade);
  if (!c) return {};
  const p = PAGINAS_CIDADES[c.nome];
  return {
    title: `Imóveis em ${c.nome}`,
    description: p.descricaoGoogle,
    alternates: { canonical: `/${c.slug}/` },
    openGraph: og(`Imóveis em ${c.nome} | ${SITE.nome}`, p.descricaoGoogle, `/${c.slug}/`, `/cidades/${p.fotos[0].arquivo}.jpg`),
  };
}

export default async function PaginaCidade({ params }: PageProps<"/[cidade]">) {
  const c = achar((await params).cidade);
  if (!c) notFound();
  const p = PAGINAS_CIDADES[c.nome];
  const imoveis = (await listarPublicos()).filter((i) => i.cidade === c.nome);
  const credito = (arq: string) => CREDITOS.find((x) => x.arquivo === arq);
  const [capa, ...outras] = p.fotos;

  return (
    <div className="pb-28">
      <section className="relative isolate overflow-hidden bg-tinta pb-16 pt-40 text-white md:pb-20 md:pt-48">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/cidades/${capa.arquivo}.jpg`} srcSet={`/cidades/${capa.arquivo}-800.jpg 800w, /cidades/${capa.arquivo}.jpg 1600w`} sizes="100vw" fetchPriority="high" alt={capa.alt} className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(4,34,43,0.35)_0%,rgba(4,34,43,0.85)_100%)]" />
        <div className="container-site">
          <p className="rotulo text-[#ffd24d]">{c.coordenadas}</p>
          <h1 className="mt-3 font-display text-5xl leading-tight md:text-7xl">Imóveis em {c.nome}</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/85 md:text-xl">{p.chamada}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#imoveis" className="rounded-full bg-latao px-6 py-3 font-medium text-tinta hover:brightness-105">
              {imoveis.length ? `Ver ${imoveis.length} ${imoveis.length === 1 ? "imóvel" : "imóveis"}` : "Ver imóveis"}
            </a>
            <a href={linkWhatsApp(`Olá, Gustavo! Vim pelo site e procuro imóvel em ${c.nome}.`)} target="_blank" rel="noopener" className="flex items-center gap-2 rounded-full bg-whats px-6 py-3 font-medium text-white hover:brightness-110">
              <IconeWhatsApp /> Falar no WhatsApp
            </a>
          </div>
        </div>
      </section>

      <section className="container-site grid gap-12 py-16 md:py-20 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="rotulo text-latao-escuro">Por que {c.nome}</p>
          <h2 className="mt-3 font-display text-4xl leading-tight">O que faz {c.nome} crescer</h2>
          <div className="mt-6 max-w-[62ch] space-y-4 text-[1.05rem] leading-relaxed text-tinta/85">
            {p.crescimento.map((t) => (<p key={t}>{t}</p>))}
          </div>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {p.diferenciais.map((d) => (<li key={d} className="flex items-start gap-2 text-sm"><IconeCheck className="mt-0.5 shrink-0 text-mar" /> {d}</li>))}
          </ul>
          <p className="mt-8 text-sm text-cinza">Bairros onde atendo: {c.bairros.join(" · ")}</p>
        </div>
        <div className="grid gap-3 self-start">
          {outras.map((f) => {
            const cr = credito(f.arquivo);
            return (
              <figure key={f.arquivo} className="overflow-hidden rounded-sm">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/cidades/${f.arquivo}-800.jpg`} alt={f.alt} loading="lazy" className="aspect-[16/10] w-full object-cover" />
                <figcaption className="bg-nevoa px-3 py-1.5 text-[11px] text-cinza">{f.alt}{cr ? ` · Foto: ${cr.autor} (${cr.licenca})` : ""}</figcaption>
              </figure>
            );
          })}
          {credito(capa.arquivo) && <p className="text-[11px] text-cinza">Foto do topo: {credito(capa.arquivo)!.autor} ({credito(capa.arquivo)!.licenca}). <Link href="/creditos/" className="underline">Créditos</Link></p>}
        </div>
      </section>

      <section id="imoveis" className="container-site scroll-mt-24">
        <h2 className="font-display text-4xl">Imóveis disponíveis em {c.nome}</h2>
        {imoveis.length > 0 ? (
          <>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {imoveis.map((i) => (<CardImovel key={i.slug} imovel={i} />))}
            </div>
            {imoveis.some((i) => i.regiao) && (
              <div className="mt-14">
                <h3 className="font-display text-2xl">Onde ficam (região aproximada)</h3>
                <div className="mt-4"><MapaRegioes imoveis={imoveis} centro={c.centro} zoom={12} /></div>
              </div>
            )}
          </>
        ) : (
          <div className="mt-8 rounded-sm border border-dashed border-linha px-6 py-12 text-center">
            <p className="font-display text-2xl">Ainda não há imóveis de {c.nome} publicados aqui.</p>
            <p className="mx-auto mt-3 max-w-md text-cinza">Me conte o que você procura: muitos imóveis chegam antes de serem anunciados. Ou cadastre-se abaixo para ser avisado.</p>
            <a href={linkWhatsApp(`Olá, Gustavo! Procuro imóvel em ${c.nome}.`)} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 rounded-full bg-whats px-6 py-3 font-medium text-white hover:brightness-110">
              <IconeWhatsApp /> Falar no WhatsApp
            </a>
          </div>
        )}
      </section>

      <section className="container-site mt-20">
        <div className="grid gap-10 rounded-sm border border-linha bg-nevoa p-6 md:p-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="rotulo text-latao-escuro">Avise-me de novos imóveis</p>
            <h2 className="mt-3 font-display text-3xl">Quer saber quando entrar um imóvel em {c.nome}?</h2>
            <p className="mt-3 text-cinza">Deixe seu contato e o que procura. Eu aviso quando aparecer algo do seu jeito.</p>
          </div>
          <FormAviseMe cidade={c.nome} compacto />
        </div>
      </section>

      <nav className="container-site mt-16" aria-label="Outras cidades">
        <p className="rotulo text-cinza">Outras cidades</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {cidades.filter((o) => o.slug !== c.slug).map((o) => (
            <li key={o.slug}><Link href={`/${o.slug}/`} className="block rounded-full border border-linha px-4 py-2 text-sm hover:border-tinta">Imóveis em {o.nome}</Link></li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
