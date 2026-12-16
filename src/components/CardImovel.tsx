import Link from "next/link";
import { ehComercial, type Imovel } from "@/data/imoveis";
import { formatarPreco, vendaELocacao } from "@/lib/site";
import { miniatura } from "@/lib/foto";
import { IconeArea, IconeBanho, IconeCama, IconeSeta, IconeSuite, IconeVaga } from "./Icones";

// Distância da praia como está no cadastro. 0 = não informado (não mostra). Nunca deduz "frente mar".
export function distanciaTexto(m: number) {
  if (!m) return "";
  if (m >= 1000) return `${(m / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km da praia`;
  return `${m} m da praia`;
}

export const rotuloFinalidade = (i: Imovel) =>
  i.finalidade === "aluguel" ? `${i.tipo} para alugar` : vendaELocacao(i) ? `${i.tipo} à venda ou para alugar` : `${i.tipo} à venda`;

export function Especificacoes({ imovel, compacto = false }: { imovel: Imovel; compacto?: boolean }) {
  const comercial = ehComercial(imovel.tipo);
  // Só mostra o que tem valor: nada de "0 suítes" ou "0 vagas".
  const itens = [
    { Icone: IconeArea, valor: imovel.area ? `${imovel.area} m²` : 0, rotulo: imovel.tipo === "Terreno" ? "Área do terreno" : "Área útil" },
    ...(comercial
      ? []
      : [
          { Icone: IconeCama, valor: imovel.dormitorios, rotulo: imovel.dormitorios === 1 ? "Dormitório" : "Dormitórios" },
          { Icone: IconeSuite, valor: imovel.suites, rotulo: imovel.suites === 1 ? "Suíte" : "Suítes" },
        ]),
    { Icone: IconeBanho, valor: imovel.banheiros, rotulo: imovel.banheiros === 1 ? "Banheiro" : "Banheiros" },
    { Icone: IconeVaga, valor: imovel.vagas, rotulo: imovel.vagas === 1 ? "Vaga" : "Vagas" },
  ].filter((x) => x.valor);
  if (!itens.length) return null;
  const colunas = ["grid-cols-1", "grid-cols-2", "grid-cols-3", "grid-cols-4", "grid-cols-5"][itens.length - 1];
  if (compacto) {
    return (
      <ul className={`grid ${colunas} border-y border-linha py-3 text-tinta`}>
        {itens.map(({ Icone, valor, rotulo }) => (
          <li key={rotulo} className="flex flex-col items-center gap-1 text-center" title={rotulo}>
            <Icone className="text-mar" />
            <span className="text-sm font-medium tabular-nums">{valor}</span>
            <span className="text-[0.65rem] leading-none text-cinza">{rotulo}</span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className={`grid grid-cols-2 gap-px overflow-hidden rounded-sm border border-linha bg-linha ${["sm:grid-cols-1", "sm:grid-cols-2", "sm:grid-cols-3", "sm:grid-cols-4", "sm:grid-cols-5"][itens.length - 1]}`}>
      {itens.map(({ Icone, valor, rotulo }) => (
        <li key={rotulo} className={`flex items-center gap-3 bg-papel px-4 py-4 ${itens.length % 2 ? "max-sm:last:col-span-2" : ""}`}>
          <Icone className="shrink-0 text-mar" width={22} height={22} />
          <span>
            <span className="block text-lg font-medium tabular-nums leading-tight">{valor}</span>
            <span className="text-xs text-cinza">{rotulo}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function CardImovel({ imovel }: { imovel: Imovel }) {
  return (
    <article
      className="group flex flex-col"
      data-cidade={imovel.cidade}
      data-tipo={imovel.tipo}
      data-finalidade={imovel.finalidade}
      data-dorm={imovel.dormitorios}
      data-preco={imovel.preco}
      data-vista={imovel.vistaMar ? "1" : ""}
      data-praia={imovel.distanciaPraia}
    >
      <Link href={`/imoveis/${imovel.slug}/`} className="relative block aspect-[4/3] overflow-hidden bg-nevoa">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={miniatura(imovel.imagens[0] ?? "")}
          alt={`${imovel.titulo}, ${imovel.bairro}, ${imovel.cidade}`}
          loading="lazy" decoding="async" width={640} height={480}
          className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute left-3 top-3 flex gap-1.5">
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${imovel.finalidade === "aluguel" ? "bg-latao text-tinta" : "bg-tinta text-white"}`}>
            {imovel.finalidade === "aluguel" ? "Aluguel" : vendaELocacao(imovel) ? "Venda e aluguel" : "Venda"}
          </span>
          {(imovel.vistaMar || imovel.distanciaPraia > 0) && (
            <span className="rounded-full bg-papel/92 px-3 py-1 text-xs font-medium text-tinta backdrop-blur">
              {[imovel.vistaMar ? "Vista mar" : "", distanciaTexto(imovel.distanciaPraia)].filter(Boolean).join(" · ")}
            </span>
          )}
        </span>
        <span className="rotulo absolute bottom-3 right-3 rounded-sm bg-tinta/70 px-2 py-1 !text-[0.65rem] text-white backdrop-blur">
          Ref {imovel.ref}
        </span>
      </Link>
      <div className="flex flex-1 flex-col pt-5">
        <p className="rotulo text-cinza">
          {imovel.bairro} · {imovel.cidade}
        </p>
        <h3 className="mt-2 font-display text-[1.45rem] leading-snug">
          <Link href={`/imoveis/${imovel.slug}/`} className="hover:text-mar">
            {imovel.titulo}
          </Link>
        </h3>
        <div className="mt-4">
          <Especificacoes imovel={imovel} compacto />
        </div>
        <div className="mt-4 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs text-cinza">{rotuloFinalidade(imovel)}</p>
            <p className="text-xl font-semibold tabular-nums">{formatarPreco(imovel.preco)}{imovel.finalidade === "aluguel" && "/mês"}</p>
            {vendaELocacao(imovel) && <p className="text-sm tabular-nums text-cinza">ou aluguel {formatarPreco(imovel.precoAluguel!)}/mês</p>}
            {(imovel.finalidade === "aluguel" || vendaELocacao(imovel)) && <p className="text-[11px] text-cinza">Pacote do aluguel (condomínio e IPTU incluídos)</p>}
          </div>
          <Link
            href={`/imoveis/${imovel.slug}/`}
            className="flex items-center gap-1.5 text-sm font-medium text-mar transition group-hover:gap-2.5 hover:text-latao-escuro"
          >
            Ver detalhes <IconeSeta width={16} height={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}
