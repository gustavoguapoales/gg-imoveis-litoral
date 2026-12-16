"use client";

import { useState } from "react";
import type { Imovel } from "@/data/imoveis";
import { MapaRegioes } from "./MapaRegioes";

// Botão que abre o mapa com a região aproximada de um imóvel (o mapa só carrega quando a pessoa pede).
export function MapaAbrir({ imovel }: { imovel: Pick<Imovel, "slug" | "titulo" | "preco" | "finalidade" | "bairro" | "cidade" | "imagens" | "regiao"> }) {
  const [aberto, setAberto] = useState(false);
  if (!imovel.regiao) return null;
  return (
    <div className="mt-4">
      {aberto ? <MapaRegioes imoveis={[imovel]} altura="h-72 md:h-96" popup={false} /> : (
        <button type="button" onClick={() => setAberto(true)} className="rounded-full bg-tinta px-5 py-2.5 text-sm font-medium text-white hover:bg-mar">
          Ver região aproximada no mapa
        </button>
      )}
    </div>
  );
}
