import { og } from "@/lib/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { AgendarDrone } from "@/components/AgendarDrone";
import { IconeCheck, IconeWhatsApp } from "@/components/Icones";
import { linkDrone } from "@/lib/drone";

export const metadata: Metadata = {
  title: "Fotos e vídeos com drone no litoral paulista",
  description: "Fotos e vídeos aéreos com drone de imóveis, terrenos, condomínios e da região no litoral paulista, para valorizar o anúncio e mostrar localização e entorno. Peça orçamento pelo WhatsApp.",
  alternates: { canonical: "/drone/" },
  openGraph: og("Fotos e vídeos com drone no litoral paulista", "Fotos e vídeos aéreos com drone de imóveis, terrenos, condomínios e da região no litoral paulista, para valorizar o anúncio e mostrar localização e entorno. Peça orçamento pelo WhatsApp.", "/drone/", "/cidades/guaruja-aerea.jpg"),
};

const O_QUE = [
  { titulo: "Imóveis", texto: "Casas e apartamentos vistos de cima: fachada, quintal, piscina, vista da varanda e a distância até a praia." },
  { titulo: "Terrenos e lotes", texto: "O tamanho real do terreno, os acessos e o que tem em volta, sem o comprador precisar ir até lá." },
  { titulo: "Condomínios e prédios", texto: "Área de lazer, fachada e a posição do prédio no bairro, em fotos e vídeos." },
  { titulo: "A região", texto: "Praia, comércio, ruas e pontos de referência perto do imóvel, para mostrar a localização e o entorno." },
];

const PARA_QUEM = ["Proprietários que vão vender ou alugar", "Corretores e imobiliárias", "Construtoras e loteamentos", "Quem quer registrar o andamento de uma obra"];

const ETAPAS = [
  { titulo: "Você me chama no WhatsApp", texto: "Conta o que precisa filmar e onde fica." },
  { titulo: "Combinamos local e data", texto: "Passo o orçamento e marcamos o melhor dia e horário para o voo." },
  { titulo: "Eu filmo e fotografo", texto: "Faço as imagens aéreas no local combinado." },
  { titulo: "Entrego o material", texto: "Você recebe as fotos e os vídeos prontos para usar no anúncio e nas redes." },
];

export default function PaginaDrone() {
  return (
    <div className="pb-28">
      <section className="relative isolate overflow-hidden bg-tinta pb-16 pt-40 text-white md:pb-20 md:pt-48">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/cidades/guaruja-aerea.jpg" alt="Vista aérea da Praia da Enseada, no Guarujá" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(4,34,43,0.92)_0%,rgba(4,34,43,0.6)_55%,rgba(4,34,43,0.25)_100%)]" />
        <div className="container-site">
          <p className="rotulo text-[#ffd24d]">Serviço de drone · GG Imóveis Litoral</p>
          <h1 className="mt-3 max-w-2xl font-display text-5xl leading-tight md:text-6xl">Fotos e vídeos com drone no litoral paulista</h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-white/85">
            Imagens aéreas de imóveis, terrenos, condomínios e da região, para valorizar o anúncio e mostrar a localização e tudo o que está em volta.
          </p>
          <a href={linkDrone()} target="_blank" rel="noopener" className="mt-9 inline-flex items-center gap-2 rounded-full bg-whats px-7 py-4 text-lg font-medium text-white transition hover:brightness-110">
            <IconeWhatsApp /> Pedir orçamento no WhatsApp
          </a>
          <p className="mt-10 text-[11px] text-white/55">Foto de fundo ilustrativa: Praia da Enseada, Guarujá, por Boris Karpuk (CC BY-SA 3.0). <Link href="/creditos/" className="underline">Créditos</Link></p>
        </div>
      </section>

      <section className="container-site py-16 md:py-20">
        <p className="rotulo text-latao-escuro">O que eu ofereço</p>
        <h2 className="mt-3 max-w-2xl font-display text-4xl leading-tight">Imagens aéreas que mostram o que a foto do chão não mostra</h2>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-sm bg-linha sm:grid-cols-2 lg:grid-cols-4">
          {O_QUE.map((s) => (
            <li key={s.titulo} className="bg-papel p-7">
              <IconeCheck className="text-mar" width={22} height={22} />
              <h3 className="mt-3 font-display text-2xl">{s.titulo}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cinza">{s.texto}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-nevoa py-16 md:py-20">
        <div className="container-site grid gap-14 lg:grid-cols-[1fr_1.3fr]">
          <div>
            <p className="rotulo text-latao-escuro">Para quem é</p>
            <h2 className="mt-3 font-display text-4xl leading-tight">Para quem quer vender, alugar ou mostrar melhor</h2>
            <ul className="mt-8 space-y-3">
              {PARA_QUEM.map((p) => (<li key={p} className="flex items-start gap-2"><IconeCheck className="mt-1 shrink-0 text-mar" /> {p}</li>))}
            </ul>
            <p className="mt-8 max-w-md text-sm leading-relaxed text-cinza">
              Sou o Gustavo, corretor de imóveis da <Link href="/" className="underline">GG Imóveis Litoral</Link>, e faço as filmagens com drone. Por conhecer o mercado, sei quais imagens ajudam a vender.
            </p>
          </div>
          <div>
            <p className="rotulo text-latao-escuro">Como funciona</p>
            <ol className="mt-6 grid gap-5 sm:grid-cols-2">
              {ETAPAS.map((e, k) => (
                <li key={e.titulo} className="rounded-sm border border-linha bg-papel p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-tinta font-semibold text-white">{k + 1}</span>
                  <p className="mt-4 font-display text-xl">{e.titulo}</p>
                  <p className="mt-1 text-sm text-cinza">{e.texto}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="marcar" className="container-site scroll-mt-24 pt-16 md:pt-20">
        <div className="grid gap-10 rounded-sm border border-linha bg-papel p-6 shadow-[0_24px_50px_-30px_rgba(14,43,51,0.35)] md:p-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <h2 className="font-display text-3xl">Pedir orçamento</h2>
            <p className="mt-3 text-cinza">
              Escolha o que será filmado e o local. A mensagem abre pronta no WhatsApp ({"(13) 99777-1730"}) e eu respondo com o valor e as datas.
            </p>
          </div>
          <AgendarDrone />
        </div>
      </section>
    </div>
  );
}
