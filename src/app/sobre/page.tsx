import { og } from "@/lib/meta";
import type { Metadata } from "next";
import { Depoimentos, SobreGustavo } from "@/components/SobreGustavo";
import { GUSTAVO } from "@/data/gustavo";

export const metadata: Metadata = {
  title: `Sobre o corretor ${GUSTAVO.nome}`,
  description: `${GUSTAVO.nome}, ${GUSTAVO.creci}: corretor de imóveis em Santos e na Baixada Santista, com vídeo e drone na divulgação e atendimento em português, inglês e espanhol.`,
  alternates: { canonical: "/sobre/" },
  openGraph: og(`Sobre o corretor ${GUSTAVO.nome}`, `${GUSTAVO.nome}, ${GUSTAVO.creci}: corretor de imóveis em Santos e na Baixada Santista, com vídeo e drone na divulgação e atendimento em português, inglês e espanhol.`, "/sobre/", "/cidades/santos-orla.jpg"),
};

export default function PaginaSobre() {
  return (
    <>
      <div className="container-site pb-20 pt-28 md:pt-36">
        <SobreGustavo completo />
      </div>
      <Depoimentos />
    </>
  );
}
