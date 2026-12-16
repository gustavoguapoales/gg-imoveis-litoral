/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { COMO_TRABALHO, DEPOIMENTOS, GUSTAVO, cidadesAtendidas } from "@/data/gustavo";
import { linkWhatsApp, SITE } from "@/lib/site";
import { IconeCheck, IconeDrone, IconeIdiomas, IconeInstagram, IconePino, IconeSeta, IconeWhatsApp } from "./Icones";

// Foto do Gustavo. Sem foto real cadastrada: quadro com a marca (nunca foto de banco fingindo ser ele).
export function FotoGustavo({ className = "" }: { className?: string }) {
  if (GUSTAVO.foto) {
    return <img src={GUSTAVO.foto} alt={`${GUSTAVO.nome}, corretor de imóveis`} loading="lazy" className={`h-full w-full object-cover ${className}`} />;
  }
  return (
    <div className={`flex h-full w-full flex-col items-center justify-center gap-5 bg-[radial-gradient(circle_at_30%_20%,#0d4c8f_0%,#04222b_70%)] p-8 text-center text-white ${className}`}>
      <img src="/marca/icone.png" alt="" width={96} height={96} className="h-20 w-20 rounded-full bg-white p-2" />
      <div>
        <p className="font-display text-2xl">{GUSTAVO.nome}</p>
        <p className="rotulo mt-2 text-[#ffd24d]">{GUSTAVO.creci}</p>
      </div>
    </div>
  );
}

export function SobreGustavo({ completo = false }: { completo?: boolean }) {
  const cidadesTxt = cidadesAtendidas();
  const Titulo = completo ? "h1" : "h2";
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
      <div className={`mx-auto w-full overflow-hidden rounded-sm shadow-[0_30px_60px_-30px_rgba(4,34,43,0.5)] lg:mx-0 ${GUSTAVO.foto ? "aspect-[4/5] max-w-sm" : "aspect-[4/3] max-w-xs lg:aspect-[4/5] lg:max-w-sm"}`}>
        <FotoGustavo />
      </div>
      <div>
        <p className="rotulo text-latao-escuro">Sobre o corretor</p>
        <Titulo className="mt-3 font-display text-4xl leading-tight md:text-5xl">{GUSTAVO.nome}</Titulo>
        <p className="mt-3 text-lg text-cinza">{GUSTAVO.apresentacao} · {GUSTAVO.creci}</p>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed">
          Trabalho com compra, venda e aluguel de imóveis no litoral paulista. Uso vídeo e drone para divulgar cada imóvel
          e acompanho o cliente pessoalmente, da primeira visita até a assinatura.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          <li className="flex gap-3"><IconeDrone className="mt-0.5 shrink-0 text-mar" width={22} height={22} />
            <span><strong className="block">Vídeo e drone</strong><span className="text-sm text-cinza">Imagens aéreas e vídeo para mostrar vista, prédio e localização.</span></span></li>
          <li className="flex gap-3"><IconeIdiomas className="mt-0.5 shrink-0 text-mar" width={22} height={22} />
            <span><strong className="block">Atendo em 3 idiomas</strong><span className="text-sm text-cinza">{GUSTAVO.idiomas.join(", ").replace(/, ([^,]*)$/, " e $1")}.</span></span></li>
          <li className="flex gap-3 sm:col-span-2"><IconePino className="mt-0.5 shrink-0 text-mar" width={22} height={22} />
            <span><strong className="block">Cidades que atendo</strong><span className="text-sm text-cinza">{cidadesTxt.join(", ").replace(/, ([^,]*)$/, " e $1")}.</span></span></li>
        </ul>

        {completo && (
          <div className="mt-10">
            <h2 className="font-display text-3xl">Como eu trabalho</h2>
            <ol className="mt-6 grid gap-6 sm:grid-cols-2">
              {COMO_TRABALHO.map((e, k) => (
                <li key={e.titulo} className="border-t border-tinta/20 pt-4">
                  <span className="rotulo text-latao-escuro">Etapa {k + 1}</span>
                  <p className="mt-2 font-display text-xl">{e.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-cinza">{e.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <a href={linkWhatsApp("Olá, Gustavo! Vim pelo site e gostaria de atendimento.")} target="_blank" rel="noopener"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-whats px-6 py-3.5 font-medium text-white hover:brightness-110">
            <IconeWhatsApp /> {SITE.whatsappExibicao}
          </a>
          <a href={GUSTAVO.instagramUrl} target="_blank" rel="noopener"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-tinta/25 px-6 py-3.5 font-medium hover:border-tinta">
            <IconeInstagram /> @{GUSTAVO.instagram}
          </a>
          <a href={GUSTAVO.avaliarGoogle} target="_blank" rel="noopener"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-tinta/25 px-6 py-3.5 font-medium hover:border-tinta">
            <span aria-hidden="true" className="text-latao-escuro">★</span> Avalie no Google
          </a>
          {!completo && (
            <Link href="/sobre/" className="inline-flex items-center justify-center gap-2 px-2 py-3.5 font-medium text-mar hover:text-latao-escuro">
              Saiba mais sobre mim <IconeSeta width={16} height={16} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

// Depoimentos reais. Sem nenhum cadastrado, não mostra nada (nada de texto ou nome inventado).
export function Depoimentos() {
  if (!DEPOIMENTOS.length) return null;
  return (
    <section className="container-site py-20 md:py-24" aria-labelledby="titulo-depoimentos">
      <p className="rotulo text-latao-escuro">Depoimentos</p>
      <h2 id="titulo-depoimentos" className="mt-3 font-display text-4xl md:text-5xl">O que dizem os clientes</h2>
      <ul className="mt-10 grid gap-6 md:grid-cols-3">
        {DEPOIMENTOS.map((d) => (
          <li key={d.nome + d.data} className="rounded-sm border border-linha bg-papel p-7">
            <IconeCheck className="text-mar" />
            <blockquote className="mt-4 leading-relaxed">“{d.texto}”</blockquote>
            <p className="mt-5 text-sm font-semibold">{d.nome}</p>
            <p className="text-xs text-cinza">{d.cidade}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
