import { og } from "@/lib/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { CardImovel, distanciaTexto, Especificacoes, rotuloFinalidade } from "@/components/CardImovel";
import { FormContato } from "@/components/FormContato";
import { Galeria } from "@/components/Galeria";
import { MapaAbrir } from "@/components/MapaAbrir";
import { BotaoInteresse } from "@/components/BotaoInteresse";
import { IconeCheck, IconeOnda, IconePino } from "@/components/Icones";
import { listarPublicos, obterPublico, slugAtual } from "@/lib/banco";
import { formatarPreco, precoImovel, SITE, vendaELocacao } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: PageProps<"/imoveis/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const i = await obterPublico(slug);
  if (!i) return {};
  return {
    title: `${i.titulo}, ${i.bairro}, ${i.cidade}`,
    description: [
      `${rotuloFinalidade(i)} em ${i.bairro}, ${i.cidade}`,
      [i.area ? `${i.area} m²` : "", i.dormitorios ? `${i.dormitorios} dorm.` : "", i.vagas ? `${i.vagas} ${i.vagas === 1 ? "vaga" : "vagas"}` : ""].filter(Boolean).join(", "),
      precoImovel(i), i.resumo,
    ].filter(Boolean).join(". ").slice(0, 300),
    alternates: { canonical: `/imoveis/${i.slug}/` },
    openGraph: og(`${i.titulo} | ${precoImovel(i)}`, i.resumo || `${rotuloFinalidade(i)} em ${i.bairro}, ${i.cidade}`, `/imoveis/${i.slug}/`, i.imagens[0]),
  };
}

export default async function PaginaImovel({ params }: PageProps<"/imoveis/[slug]">) {
  const { slug } = await params;
  const i = await obterPublico(slug);
  if (!i) {
    const novo = await slugAtual(slug); // link antigo de um imóvel que mudou de endereço
    if (novo) permanentRedirect(`/imoveis/${novo}/`);
    notFound();
  }
  const imoveis = await listarPublicos();
  // "Lazer do condomínio" só para imóvel de condomínio (apartamento ou casa com taxa de condomínio), nunca casa de rua.
  const emCondominio = ["Apartamento", "Cobertura", "Studio", "Sala comercial"].includes(i.tipo) || !!i.condominio;

  const msgInteresse = `Tenho interesse no imóvel Ref ${i.ref} (${i.titulo}, ${i.bairro}, ${i.cidade}). Pode me passar mais informações?`;
  const semelhantes = imoveis.filter((o) => o.slug !== i.slug && (o.cidade === i.cidade || o.tipo === i.tipo)).slice(0, 3);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: i.titulo,
    url: `${SITE.url}/imoveis/${i.slug}/`,
    offers: [
      { "@type": "Offer", price: i.preco, priceCurrency: "BRL", businessFunction: i.finalidade === "aluguel" ? "LeaseOut" : "Sell" },
      ...(vendaELocacao(i) ? [{ "@type": "Offer", price: i.precoAluguel, priceCurrency: "BRL", businessFunction: "LeaseOut" }] : []),
    ],
    address: { "@type": "PostalAddress", addressLocality: i.cidade, addressRegion: "SP", addressCountry: "BR" },
  };

  return (
    <div className="pb-20 pt-24 md:pt-28 lg:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="container-site">
        <nav aria-label="Você está em" className="rotulo flex flex-wrap gap-2 py-5 text-cinza">
          <Link href="/" className="hover:text-tinta">Início</Link> /
          <Link href="/imoveis/" className="hover:text-tinta">Imóveis</Link> /
          <Link href={`/${i.cidade.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ /g, "-")}/`} className="hover:text-tinta">{i.cidade}</Link> /
          <span className="text-tinta">Ref {i.ref}</span>
        </nav>
        <Galeria imagens={i.imagens} titulo={i.titulo} ilustrativas={i.fotosIlustrativas ?? []} avisoGeral={!!i.ilustrativas && !i.fotosIlustrativas?.length} />
      </div>

      <div className="container-site grid gap-14 py-12 lg:grid-cols-[1fr_380px] lg:py-16">
        <div className="min-w-0">
          <p className="rotulo text-latao-escuro">{rotuloFinalidade(i)} · Ref {i.ref}</p>
          <h1 className="mt-3 font-display text-4xl leading-tight md:text-5xl">{i.titulo}</h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-cinza">
            <span className="flex items-center gap-1.5"><IconePino /> {i.bairro}, {i.cidade} · SP</span>
            {(i.vistaMar || i.distanciaPraia > 0) && <span className="flex items-center gap-1.5"><IconeOnda /> {[distanciaTexto(i.distanciaPraia), i.vistaMar ? "vista mar" : ""].filter(Boolean).join(" · ")}</span>}
          </p>

          <div className="mt-6 flex items-center justify-between gap-4 border-y border-linha py-5 lg:hidden">
            <div>
              <p className="text-xs text-cinza">{i.finalidade === "aluguel" ? "Aluguel mensal" : "Valor de venda"}</p>
              <p className="text-2xl font-semibold tabular-nums">{precoImovel({ ...i, precoAluguel: undefined })}</p>
              {vendaELocacao(i) && <p className="text-sm tabular-nums text-cinza">ou aluguel {formatarPreco(i.precoAluguel!)}/mês</p>}
              {i.finalidade === "venda" && <Link href={`/simulador/?valor=${i.preco}&ref=${i.ref}`} className="text-xs text-mar underline">Simular financiamento</Link>}
            </div>
            <BotaoInteresse refImovel={i.ref} titulo={i.titulo} mensagem={msgInteresse} rotulo="Consultar" className="flex items-center gap-2 rounded-full bg-whats px-5 py-3 text-sm font-medium text-white" />
          </div>

          <div className="mt-8"><Especificacoes imovel={i} /></div>

          <section className="mt-12">
            <h2 className="font-display text-3xl">Sobre o imóvel</h2>
            <div className="mt-5 max-w-[68ch] space-y-4 whitespace-pre-line text-[1.05rem] leading-relaxed text-tinta/85">
              {i.descricao.map((p, k) => (<p key={k}>{p}</p>))}
            </div>
            {i.ilustrativas && <p className="mt-4 text-sm text-cinza">As fotos marcadas com “Imagem ilustrativa” mostram móveis, decoração ou acabamento sugeridos. As demais são fotos reais do imóvel.</p>}
          </section>

          {(i.caracteristicas.length > 0 || i.lazer.length > 0) && <section className={`mt-12 grid gap-10 ${i.lazer.length && i.caracteristicas.length ? "sm:grid-cols-2" : ""}`}>
            {i.caracteristicas.length > 0 && <div>
              <h2 className="font-display text-2xl">Características</h2>
              <ul className="mt-5 space-y-2.5">
                {i.caracteristicas.map((c) => (<li key={c} className="flex items-center gap-3"><IconeCheck className="text-mar" /> {c}</li>))}
              </ul>
            </div>}
            {i.lazer.length > 0 && (<div>
              <h2 className="font-display text-2xl">{emCondominio ? "Lazer e áreas do condomínio" : "Área de lazer do imóvel"}</h2>
              <ul className="mt-5 space-y-2.5">
                {i.lazer.map((c) => (<li key={c} className="flex items-center gap-3"><IconeCheck className="text-mar" /> {c}</li>))}
              </ul>
            </div>)}
          </section>}

          <section className="mt-12">
            <h2 className="font-display text-3xl">Localização</h2>
            <div className="mt-5 flex flex-col gap-5 rounded-sm border border-linha bg-nevoa p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-medium">{i.bairro}, {i.cidade} · SP</p>
                <p className="mt-1 text-sm text-cinza">O endereço exato é informado no agendamento da visita.</p>
              </div>
              <a href={`https://www.google.com/maps/search/${encodeURIComponent(`${i.bairro}, ${i.cidade}, SP`)}`} target="_blank" rel="noopener" className="shrink-0 rounded-full border border-tinta/25 px-5 py-2.5 text-sm font-medium hover:border-tinta">
                Ver bairro no mapa
              </a>
            </div>
            <MapaAbrir imovel={i} />
          </section>

          <section className="mt-12" id="interesse">
            <h2 className="font-display text-3xl">Tenho interesse</h2>
            <p className="mt-2 text-cinza">Deixe seus dados e eu retorno com fotos, vídeo e horários de visita.</p>
            <div className="mt-6"><FormContato imovelRef={i.ref} /></div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-sm border border-linha bg-papel p-7 shadow-[0_24px_50px_-30px_rgba(14,43,51,0.35)]">
            <p className="text-sm text-cinza">{i.finalidade === "aluguel" ? "Aluguel mensal" : "Valor de venda"}</p>
            <p className="mt-1 text-4xl font-semibold tabular-nums">{precoImovel({ ...i, precoAluguel: undefined })}</p>
            {i.finalidade === "venda" && (
              <Link href={`/simulador/?valor=${i.preco}&ref=${i.ref}`} className="mt-2 inline-block text-sm text-mar underline underline-offset-4">Simular financiamento</Link>
            )}
            {vendaELocacao(i) && (
              <div className="mt-5 border-t border-linha pt-5">
                <p className="text-sm text-cinza">Também para alugar · aluguel mensal</p>
                <p className="mt-1 text-2xl font-semibold tabular-nums">{formatarPreco(i.precoAluguel!)}/mês</p>
              </div>
            )}
            <dl className="mt-6 space-y-2 border-t border-linha pt-5 text-sm">
              {i.condominio && (<div className="flex justify-between"><dt className="text-cinza">Condomínio</dt><dd className="tabular-nums">{formatarPreco(i.condominio)}/mês</dd></div>)}
              {i.iptu && (<div className="flex justify-between"><dt className="text-cinza">IPTU</dt><dd className="tabular-nums">{formatarPreco(i.iptu)}/mês</dd></div>)}
              {i.andar && (<div className="flex justify-between"><dt className="text-cinza">Andar</dt><dd className="tabular-nums">{i.andar}º</dd></div>)}
              {i.aceitaFinanciamento && (<div className="flex justify-between"><dt className="text-cinza">Aceita financiamento</dt><dd>{i.aceitaFinanciamento === "sim" ? "Sim" : "Não"}</dd></div>)}
              {i.finalidade === "venda" && i.area > 0 && (<div className="flex justify-between"><dt className="text-cinza">Valor por m²</dt><dd className="tabular-nums">{formatarPreco(Math.round(i.preco / i.area))}</dd></div>)}
              {(i.finalidade === "aluguel" || vendaELocacao(i)) && (<div className="flex justify-between border-t border-linha pt-2 font-medium"><dt>{vendaELocacao(i) ? "Total mensal do aluguel" : "Total mensal"}</dt><dd className="tabular-nums">{formatarPreco((i.finalidade === "aluguel" ? i.preco : i.precoAluguel!) + (i.condominio ?? 0) + (i.iptu ?? 0))}</dd></div>)}
            </dl>
            <BotaoInteresse refImovel={i.ref} titulo={i.titulo} mensagem={msgInteresse} rotulo="Consultar pelo WhatsApp" className="mt-7 flex w-full items-center justify-center gap-2 rounded-full bg-whats py-4 font-medium text-white transition hover:brightness-110" />
            <a href="#interesse" className="mt-3 flex items-center justify-center rounded-full border border-tinta/25 py-3.5 text-sm font-medium hover:border-tinta">
              Agendar visita
            </a>
            <p className="mt-5 text-center text-xs text-cinza">Atendimento direto com o corretor · {SITE.whatsappExibicao}</p>
          </div>
        </aside>
      </div>

      {semelhantes.length > 0 && (
        <section className="border-t border-linha bg-nevoa">
          <div className="container-site py-20">
            <h2 className="font-display text-3xl md:text-4xl">Você também pode gostar</h2>
            <div className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {semelhantes.map((s) => (<CardImovel key={s.slug} imovel={s} />))}
            </div>
          </div>
        </section>
      )}

      {/* Celular: barra fixa com preço e botão de interesse (pede nome e telefone antes do WhatsApp). */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-linha bg-papel/95 px-4 py-3 backdrop-blur lg:hidden" style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}>
        <div className="min-w-0">
          <p className="truncate text-xs text-cinza">{i.tipo} · {i.bairro}</p>
          <p className="text-lg font-semibold tabular-nums">{precoImovel(i)}</p>
        </div>
        <BotaoInteresse refImovel={i.ref} titulo={i.titulo} mensagem={msgInteresse} rotulo="Consultar" className="flex shrink-0 items-center gap-2 rounded-full bg-whats px-5 py-3 text-sm font-medium text-white" />
      </div>
    </div>
  );
}
