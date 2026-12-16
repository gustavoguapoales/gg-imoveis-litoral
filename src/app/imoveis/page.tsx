import { og } from "@/lib/meta";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ListaImoveis, ListaImoveisEstatica } from "@/components/ListaImoveis";
import { listarPublicos } from "@/lib/banco";

export const metadata: Metadata = {
  title: "Imóveis para comprar e alugar no litoral paulista",
  description: "Apartamentos, casas, coberturas e salas comerciais para comprar ou alugar em Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá e Itanhaém.",
  alternates: { canonical: "/imoveis/" },
  openGraph: og("Imóveis para comprar e alugar no litoral paulista", "Apartamentos, casas, coberturas e salas comerciais para comprar ou alugar em Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá e Itanhaém.", "/imoveis/", "/cidades/santos-orla.jpg"),
};

export const dynamic = "force-dynamic";

export default async function PaginaImoveis() {
  const imoveis = await listarPublicos();
  return (
    <div className="container-site pb-28 pt-24 md:pt-28">
      <div>
        <h1 className="mt-4 font-display text-4xl md:text-5xl">Imóveis para comprar e alugar</h1>
        <p className="mt-3 max-w-2xl text-cinza md:text-lg">Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá e Itanhaém. Use os filtros para encontrar o imóvel certo.</p>
      </div>
      <div className="mt-6">
        <Suspense fallback={<ListaImoveisEstatica imoveis={imoveis} />}>
          <ListaImoveis imoveis={imoveis} />
        </Suspense>
      </div>
    </div>
  );
}
