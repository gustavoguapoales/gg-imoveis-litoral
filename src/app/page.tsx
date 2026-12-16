import Link from "next/link";
import { BuscaRapida } from "@/components/BuscaRapida";
import { Carrossel } from "@/components/Carrossel";
import { Revelar } from "@/components/Revelar";
import { CardImovel } from "@/components/CardImovel";
import { MapaRegioes } from "@/components/MapaRegioes";
import { Depoimentos, SobreGustavo } from "@/components/SobreGustavo";
import { COMO_TRABALHO } from "@/data/gustavo";
import { IconeCheck, IconeSeta, IconeWhatsApp } from "@/components/Icones";
import { cidades } from "@/data/imoveis";
import { listarPublicos } from "@/lib/banco";
import { linkWhatsApp, SITE } from "@/lib/site";

const SERVICOS = [
  { titulo: "Compra assistida", texto: "Seleciono imóveis de acordo com o seu perfil e acompanho cada visita, sem você perder tempo com opções que não servem." },
  { titulo: "Venda do seu imóvel", texto: "Fotos, vídeo e imagens com drone, anúncio no site, nas redes sociais e nos portais, e atendimento dos interessados até o fechamento." },
  { titulo: "Avaliação de mercado", texto: "Preço definido com base em vendas reais do bairro, para vender no prazo certo e sem deixar dinheiro na mesa." },
  { titulo: "Documentação e financiamento", texto: "Análise da matrícula, certidões e apoio na simulação e aprovação do financiamento bancário." },
];


export const dynamic = "force-dynamic";

export default async function Inicio() {
  const imoveis = await listarPublicos();
  // Imóveis marcados como destaque primeiro, do mais recente para o mais antigo (o banco já vem nessa ordem).
  const destaques = [...imoveis].sort((a, b) => Number(b.destaque) - Number(a.destaque)).slice(0, 12);

  return (
    <>
      {/* ABERTURA: tudo o que importa na primeira tela, sem rolar (título, frase, foto real e dois botões) */}
      <section className="relative isolate flex min-h-[86svh] items-end overflow-hidden bg-tinta md:min-h-[78vh] md:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/cidades/santos-orla.jpg" srcSet="/cidades/santos-orla-800.jpg 800w, /cidades/santos-orla.jpg 1347w" sizes="100vw"
          alt="Vista do alto da orla de Santos, com os jardins da praia" fetchPriority="high"
          className="absolute inset-0 -z-10 h-full w-full object-cover object-[60%_50%]"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(4,34,43,0.55)_0%,rgba(4,34,43,0.35)_35%,rgba(4,34,43,0.92)_100%)] md:bg-[linear-gradient(90deg,rgba(4,34,43,0.9)_0%,rgba(4,34,43,0.6)_55%,rgba(4,34,43,0.15)_100%)]" />
        <div className="container-site pb-12 pt-28 md:py-32">
          <p className="rotulo animate-surgir text-[#ffd24d]">Gustavo Guapo Alves · {SITE.creci}</p>
          <h1 className="mt-4 max-w-3xl animate-surgir font-display text-[2.6rem] leading-[1.05] text-white [animation-delay:120ms] md:text-7xl">
            Corretor de imóveis no litoral paulista
          </h1>
          <p className="mt-5 max-w-xl animate-surgir text-lg leading-relaxed text-white/85 [animation-delay:240ms] md:text-xl">
            Compra, venda e aluguel em Santos e na Baixada Santista, com vídeo e drone na divulgação e acompanhamento da visita à assinatura.
          </p>
          <div className="mt-8 grid animate-surgir gap-3 [animation-delay:360ms] sm:flex">
            <Link href="/imoveis/" className="inline-flex items-center justify-center gap-2 rounded-full bg-latao px-7 py-4 font-semibold text-tinta transition hover:brightness-105">
              Ver imóveis <IconeSeta />
            </Link>
            <Link href="/anunciar/" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/50 bg-white/5 px-7 py-4 font-medium text-white backdrop-blur transition hover:border-white">
              Anunciar meu imóvel
            </Link>
          </div>
        </div>
      </section>

      {/* BUSCA RÁPIDA */}
      <section className="bg-tinta pb-10 md:pb-14">
        <div className="container-site">
          <BuscaRapida />
        </div>
      </section>

      {/* IMÓVEIS DISPONÍVEIS (carrossel) */}
      <section id="disponiveis" className="container-site scroll-mt-20 py-20 md:py-28">
        <Revelar className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="rotulo text-latao-escuro">{imoveis.length} {imoveis.length === 1 ? "imóvel disponível" : "imóveis disponíveis"}</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Imóveis à venda e para alugar</h2>
          </div>
          <Link href="/imoveis/" className="flex items-center gap-2 font-medium text-mar hover:text-latao-escuro">
            Ver todos com filtros <IconeSeta />
          </Link>
        </Revelar>
        <Revelar atraso={150} className="mt-12">
          <Carrossel rotulo="Imóveis disponíveis">
            {destaques.map((i) => (<CardImovel key={i.slug} imovel={i} />))}
          </Carrossel>
        </Revelar>
      </section>

      {/* SOBRE O GUSTAVO */}
      <section id="sobre" className="scroll-mt-20 border-t border-linha">
        <div className="container-site py-20 md:py-28">
          <SobreGustavo />
        </div>
      </section>
      <Depoimentos />

      {/* REGIÕES (carrossel) */}
      <section id="regioes" className="scroll-mt-20 bg-nevoa py-20 md:py-28">
        <div className="container-site">
          <Revelar className="max-w-2xl">
            <p className="rotulo text-latao-escuro">Onde atuo</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Regiões que atendemos</h2>
            <p className="mt-4 text-lg text-cinza">Escolha a cidade para conhecer a região e ver os imóveis disponíveis.</p>
          </Revelar>
          <Revelar atraso={150} className="mt-12">
            <Carrossel rotulo="Regiões atendidas" intervalo={4500} larguraItem="min(80%,320px)">
              {cidades.map((c) => {
                const qtd = imoveis.filter((i) => i.cidade === c.nome).length;
                return (
                  <Link key={c.slug} href={`/${c.slug}/`} className="group relative isolate flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-sm p-6 text-white">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.imagem.replace(".jpg", "-800.jpg")} alt="" loading="lazy" className="absolute inset-0 -z-10 h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]" />
                    <div className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(4,34,43,0)_35%,rgba(4,34,43,0.92)_100%)]" />
                    <h3 className="font-display text-3xl">{c.nome}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-white/80">{c.bairros.slice(0, 4).join(" · ")}</p>
                    <span className="mt-4 flex items-center gap-2 text-sm font-medium text-[#ffd24d]">
                      {qtd === 0 ? "Consultar imóveis" : `${qtd} ${qtd === 1 ? "imóvel disponível" : "imóveis disponíveis"}`} <IconeSeta width={16} height={16} />
                    </span>
                  </Link>
                );
              })}
            </Carrossel>
          </Revelar>
        </div>
      </section>

      {/* ATUAÇÃO */}
      <section id="atuacao" className="scroll-mt-20 bg-nevoa">
        <div className="container-site grid gap-16 py-24 md:py-32 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="rotulo text-latao-escuro">Como trabalho</p>
            <h2 className="mt-3 font-display text-4xl leading-tight md:text-[3.2rem]">
              Do anúncio à assinatura, com o mesmo corretor.
            </h2>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-cinza">
              Quem cuida do seu atendimento sou eu, Gustavo, do primeiro contato à entrega das chaves. Para quem vende, faço fotos,
              vídeo e imagens com drone e divulgo o imóvel. Para quem compra, separo as opções, acompanho as visitas e cuido da documentação.
            </p>
            <ol className="mt-12 grid gap-6 sm:grid-cols-2">
              {COMO_TRABALHO.map((e, k) => (
                <li key={e.titulo} className="border-t border-tinta/20 pt-4">
                  <span className="rotulo text-latao-escuro">Etapa {k + 1}</span>
                  <p className="mt-2 font-display text-xl">{e.titulo}</p>
                  <p className="mt-1 text-sm leading-relaxed text-cinza">{e.texto}</p>
                </li>
              ))}
            </ol>
          </div>
          <ul className="grid content-start gap-px self-start overflow-hidden rounded-sm bg-linha">
            {SERVICOS.map((s) => (
              <li key={s.titulo} className="flex gap-5 bg-papel p-7 md:p-9">
                <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-tinta text-[#ffd24d]">
                  <IconeCheck width={17} height={17} />
                </span>
                <div>
                  <h3 className="font-display text-2xl">{s.titulo}</h3>
                  <p className="mt-2 leading-relaxed text-cinza">{s.texto}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* VENDER */}
      <section id="vender" className="scroll-mt-20 bg-tinta text-white">
        <div className="container-site grid items-center gap-14 py-24 md:py-28 lg:grid-cols-2">
          <div className="relative aspect-[4/3] overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cidades/santos-jardins-800.jpg" alt="" loading="lazy" className="h-full w-full object-cover" />
          </div>
          <div>
            <p className="rotulo text-[#ffd24d]">Para proprietários</p>
            <h2 className="mt-3 font-display text-4xl leading-tight md:text-5xl">Quer vender ou alugar seu imóvel no litoral?</h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">
              Faço a avaliação sem custo e apresento um plano de divulgação para vender pelo melhor valor, com segurança em cada etapa.
            </p>
            <ul className="mt-8 space-y-3">
              {["Avaliação gratuita com base no mercado do bairro", "Fotos e anúncio profissionais", "Divulgação nos principais portais e redes sociais", "Acompanhamento até a escritura"].map((t) => (
                <li key={t} className="flex items-start gap-3 text-white/85">
                  <IconeCheck className="mt-0.5 shrink-0 text-[#ffd24d]" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/anunciar/" className="inline-flex items-center justify-center gap-2 rounded-full bg-latao px-7 py-4 font-semibold text-tinta transition hover:brightness-105">
                Anunciar meu imóvel <IconeSeta />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* MAPA: imóveis disponíveis por região (só região aproximada, nunca o endereço) */}
      <section id="mapa" className="container-site scroll-mt-20 pt-24 md:pt-28">
        <Revelar className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p className="rotulo text-latao-escuro">Mapa</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Imóveis disponíveis por região</h2>
            <p className="mt-4 text-lg text-cinza">Veja onde estão os imóveis à venda e para alugar. Toque na cidade para ver os imóveis de lá.</p>
          </div>
          <Link href="/imoveis/" className="flex items-center gap-2 font-medium text-mar hover:text-latao-escuro">
            Ver todos com filtros <IconeSeta />
          </Link>
        </Revelar>
        <div className="mt-10">
          <MapaRegioes
            altura="h-[440px] md:h-[520px]"
            imoveis={imoveis.map(({ slug, titulo, preco, precoAluguel, finalidade, bairro, cidade, imagens, regiao }) => ({ slug, titulo, preco, precoAluguel, finalidade, bairro, cidade, imagens: imagens.slice(0, 1), regiao }))}
            cidades={cidades.map((c) => ({ nome: c.nome, slug: c.slug, centro: c.centro, qtd: imoveis.filter((i) => i.cidade === c.nome).length }))}
          />
        </div>
      </section>

      {/* SERVIÇOS */}
      <section className="container-site grid gap-6 pt-20 md:grid-cols-2 md:pt-24">
        {[
          { href: "/anunciar/", foto: "sao-vicente-porchat", titulo: "Anuncie seu imóvel", texto: "Cadastre para vender ou alugar. Eu cuido das fotos, do anúncio e dos interessados." },
          { href: "/drone/", foto: "guaruja-aerea", titulo: "Fotos com drone", texto: "Imagens aéreas e vídeos que valorizam a vista e a localização." },
        ].map((s) => (
          <Link key={s.href} href={s.href} className="group flex flex-col">
            <span className="block aspect-[16/9] overflow-hidden bg-nevoa">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/cidades/${s.foto}-800.jpg`} alt="" loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
            </span>
            <span className="mt-5 font-display text-2xl group-hover:text-mar">{s.titulo}</span>
            <span className="mt-2 text-cinza">{s.texto}</span>
            <span className="mt-4 flex items-center gap-2 text-sm font-medium text-mar">Saiba mais <IconeSeta width={16} height={16} /></span>
          </Link>
        ))}
      </section>

      {/* CONTATO RÁPIDO */}
      <section className="container-site py-24 text-center md:py-28">
        <h2 className="mx-auto max-w-3xl font-display text-4xl leading-tight md:text-5xl">
          Não encontrou o imóvel ideal? <em className="text-mar">Eu procuro para você.</em>
        </h2>
        <p className="mx-auto mt-5 max-w-xl text-lg text-cinza">
          Diga o bairro, o tamanho e o valor que você tem em mente. Eu procuro, separo as opções e envio só o que combina com você.
        </p>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <a href={linkWhatsApp("Olá! Estou procurando um imóvel no litoral e gostaria de ajuda.")} target="_blank" rel="noopener" className="inline-flex items-center justify-center gap-2 rounded-full bg-whats px-7 py-4 font-medium text-white transition hover:brightness-110">
            <IconeWhatsApp /> Falar no WhatsApp
          </a>
          <Link href="/contato/" className="inline-flex items-center justify-center gap-2 rounded-full border border-tinta/25 px-7 py-4 font-medium transition hover:border-tinta">
            Preencher formulário
          </Link>
        </div>
      </section>
    </>
  );
}
