"use client";

import "leaflet/dist/leaflet.css";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import type { Imovel } from "@/data/imoveis";
import { precoImovel } from "@/lib/site";
import { miniatura } from "@/lib/foto";

// Raio do círculo: π·r² ≈ 10 km² → r ≈ 1,78 km. O centro já vem deslocado do ponto real (calculado no servidor).
export const RAIO_REGIAO = 1785;

type Ponto = Pick<Imovel, "slug" | "titulo" | "preco" | "precoAluguel" | "finalidade" | "bairro" | "cidade" | "imagens" | "regiao">;

// Mapa gratuito (OpenStreetMap + Leaflet) com um círculo de região aproximada por imóvel. Nunca mostra pino nem endereço.
// Etiqueta por cidade (opcional, usada na página inicial): nome + quantidade de imóveis no site.
// Lado do nome de cada cidade no mapa (as cidades da Baixada ficam muito perto umas das outras).
const LADO: Record<string, "top" | "bottom" | "left" | "right"> = {
  bertioga: "top", guaruja: "right", santos: "top", "sao-vicente": "left", "praia-grande": "bottom", mongagua: "bottom", itanhaem: "bottom",
};

export type CidadeNoMapa = { nome: string; slug: string; centro: [number, number]; qtd: number };

export function MapaRegioes({ imoveis, centro, zoom = 11, altura = "h-[420px]", popup = true, cidades }: {
  imoveis: Ponto[]; centro?: [number, number]; zoom?: number; altura?: string; popup?: boolean; cidades?: CidadeNoMapa[];
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pontos = imoveis.filter((i) => i.regiao);
  const chave = pontos.map((p) => p.slug).join("|") + "#" + (cidades ?? []).map((c) => `${c.slug}:${c.qtd}`).join("|");

  useEffect(() => {
    let mapa: import("leaflet").Map | undefined;
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !caixa.current) return;
      const toque = window.matchMedia("(pointer: coarse)").matches;
      mapa = L.map(caixa.current, {
        scrollWheelZoom: false, // a roda do mouse continua rolando a página
        dragging: !toque, // no celular, um dedo rola a página; use os botões + e −
        maxZoom: 14, // sem zoom de rua
        minZoom: 8,
        attributionControl: true,
      });
      mapa.setView(centro ?? [-24.05, -46.55], zoom); // precisa de uma vista antes de desenhar os círculos
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 14,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      }).addTo(mapa);
      const circulos = pontos.map((p) => {
        const c = L.circle([p.regiao!.lat, p.regiao!.lng], { radius: RAIO_REGIAO, color: "#0d4c8f", weight: 2, fillColor: "#0d4c8f", fillOpacity: 0.18 }).addTo(mapa!);
        if (popup) {
          // Monta o balão com texto puro (sem HTML vindo dos dados).
          const el = document.createElement("a");
          el.href = `/imoveis/${p.slug}/`;
          el.className = "mapa-balao";
          if (p.imagens[0]) { const img = document.createElement("img"); img.src = miniatura(p.imagens[0]); img.alt = ""; img.loading = "lazy"; el.appendChild(img); }
          const t = document.createElement("strong"); t.textContent = p.titulo; el.appendChild(t);
          const l = document.createElement("span"); l.textContent = `${p.bairro}, ${p.cidade} · região aproximada`; el.appendChild(l);
          const v = document.createElement("span"); v.className = "mapa-preco"; v.textContent = precoImovel(p); el.appendChild(v);
          const ver = document.createElement("span"); ver.className = "mapa-ver"; ver.textContent = "Ver imóvel →"; el.appendChild(ver);
          c.bindPopup(el, { maxWidth: 240, minWidth: 200 });
        }
        return c;
      });
      const etiquetas = (cidades ?? []).map((c) => {
        // Bolinha no centro da cidade (maior se tem imóvel) + nome fixo ao lado, para não encavalar Santos/SV/PG.
        const ponto = L.circleMarker(c.centro, {
          radius: c.qtd ? 9 : 5, weight: 2, color: c.qtd ? "#ffd24d" : "#0d4c8f",
          fillColor: c.qtd ? "#04222b" : "#ffffff", fillOpacity: 1,
        }).addTo(mapa!);
        const el = document.createElement("a");
        el.href = `/${c.slug}/`;
        el.className = `mapa-cidade${c.qtd ? "" : " mapa-cidade-vazia"}`;
        const n = document.createElement("strong"); n.textContent = c.nome; el.appendChild(n);
        if (c.qtd) { const q = document.createElement("span"); q.textContent = `${c.qtd} ${c.qtd === 1 ? "imóvel" : "imóveis"}`; el.appendChild(q); }
        ponto.bindTooltip(el, { permanent: true, interactive: true, direction: LADO[c.slug] ?? "top", offset: [0, 0], className: "mapa-cidade-tip" });
        ponto.on("click", () => router.push(`/${c.slug}/`));
        return ponto;
      });
      const tudo = [...circulos, ...etiquetas];
      if (tudo.length) mapa.fitBounds(L.featureGroup(tudo).getBounds(), { padding: cidades ? [56, 48] : [24, 24], maxZoom: 13 }); // folga para os nomes das cidades
    })();
    return () => { cancelado = true; mapa?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, centro?.[0], centro?.[1], zoom, popup]);

  const semRegiao = imoveis.length - pontos.length;

  return (
    <div className="overflow-hidden rounded-sm border border-linha">
      <div ref={caixa} className={`${altura} w-full bg-nevoa`} role="region" aria-label="Mapa com a região aproximada dos imóveis" />
      <p className="bg-papel px-4 py-2 text-xs text-cinza">
        Os círculos mostram só a <strong>região aproximada</strong> (cerca de 10 km²), não o endereço.
        {cidades ? " Toque no nome da cidade para ver os imóveis de lá." : semRegiao > 0 && ` ${semRegiao === 1 ? "1 imóvel ainda não tem" : `${semRegiao} imóveis ainda não têm`} região no mapa e aparece${semRegiao === 1 ? "" : "m"} só na lista.`}
      </p>
    </div>
  );
}
