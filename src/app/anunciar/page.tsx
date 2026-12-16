import { og } from "@/lib/meta";
import { miniatura } from "@/lib/foto";
import type { Metadata } from "next";
import { FormAnunciar } from "@/components/FormAnunciar";
import { IconeArea, IconeBanho, IconeCama, IconeCheck, IconeVaga } from "@/components/Icones";
import { listarPublicos } from "@/lib/banco";
import { formatarPreco } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Anuncie seu imóvel para vender ou alugar",
  description: "Quer vender ou alugar seu imóvel no litoral paulista? Cadastre os dados e a GG Imóveis Litoral cuida das fotos, do anúncio e do atendimento.",
  alternates: { canonical: "/anunciar/" },
  openGraph: og("Anuncie seu imóvel para vender ou alugar", "Quer vender ou alugar seu imóvel no litoral paulista? Cadastre os dados e a GG Imóveis Litoral cuida das fotos, do anúncio e do atendimento.", "/anunciar/", "/cidades/sao-vicente-porchat.jpg"),
};

const ETAPAS = [
  { titulo: "Você envia os dados", texto: "Preencha o formulário e, se quiser, já mande as fotos. Nada vai para o site sem a minha conferência." },
  { titulo: "Visita e avaliação", texto: "Visito o imóvel, confirmo as informações e sugiro o valor de mercado." },
  { titulo: "Anúncio no ar", texto: "Fotos profissionais, anúncio aqui no site, nos portais e nas redes sociais." },
];

export default async function PaginaAnunciar() {
  // Mostra um anúncio de verdade do site como exemplo (o mais recente com foto).
  const ex = (await listarPublicos()).find((i) => i.imagens.length > 0);
  return (
    <div className="pb-28 pt-32 md:pt-40">
      <div className="container-site grid gap-16 lg:grid-cols-[1fr_1.15fr]">
        <div>
          <p className="rotulo text-latao-escuro">Para proprietários</p>
          <h1 className="mt-3 font-display text-5xl leading-tight md:text-6xl">Anuncie seu imóvel para vender ou alugar.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-cinza">
            Cadastre seu imóvel em poucos minutos. Eu cuido da divulgação e do atendimento dos interessados, com segurança em cada etapa.
          </p>
          <ol className="mt-10 grid max-w-md gap-6">
            {ETAPAS.map((e, k) => (
              <li key={e.titulo} className="border-t border-tinta/15 pt-4">
                <span className="rotulo text-latao-escuro">Etapa {k + 1}</span>
                <p className="mt-1 font-display text-xl">{e.titulo}</p>
                <p className="mt-1 text-sm text-cinza">{e.texto}</p>
              </li>
            ))}
          </ol>

          {ex && <div className="mt-12 max-w-md">
            <p className="rotulo text-cinza">Veja como fica um anúncio</p>
            <div className="mt-3 overflow-hidden rounded-sm border border-linha bg-papel">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={miniatura(ex.imagens[0] ?? "")} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" />
              <div className="p-5">
                <p className="rotulo text-cinza">{ex.bairro} · {ex.cidade}</p>
                <a href={`/imoveis/${ex.slug}/`} className="mt-1 block font-display text-xl hover:text-mar">{ex.titulo}</a>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-cinza">
                  <li className="flex items-center gap-1.5"><IconeArea width={16} height={16} /> {ex.area} m²</li>
                  <li className="flex items-center gap-1.5"><IconeCama width={16} height={16} /> {ex.dormitorios} dorm.</li>
                  <li className="flex items-center gap-1.5"><IconeBanho width={16} height={16} /> {ex.banheiros} banh.</li>
                  <li className="flex items-center gap-1.5"><IconeVaga width={16} height={16} /> {ex.vagas} {ex.vagas === 1 ? "vaga" : "vagas"}</li>
                </ul>
                <p className="mt-3 text-lg font-semibold">{formatarPreco(ex.preco)}{ex.finalidade === "aluguel" ? "/mês" : ""}</p>
              </div>
            </div>
            <ul className="mt-5 space-y-2 text-sm">
              {["Sem custo para anunciar", "Você aprova o anúncio antes de publicar", "Comissão só quando o negócio fechar"].map((t) => (
                <li key={t} className="flex items-center gap-2"><IconeCheck className="text-mar" /> {t}</li>
              ))}
            </ul>
          </div>}
        </div>

        <div className="self-start rounded-sm border border-linha bg-nevoa p-6 md:p-10">
          <h2 className="font-display text-3xl">Dados do imóvel</h2>
          <p className="mt-2 text-cinza">Quanto mais detalhes, mais rápido eu preparo o anúncio.</p>
          <div className="mt-8">
            <FormAnunciar />
          </div>
        </div>
      </div>
    </div>
  );
}
