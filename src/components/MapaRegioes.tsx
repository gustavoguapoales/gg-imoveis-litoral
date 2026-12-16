"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import type { Imovel } from "@/data/imoveis";
import { precoImovel } from "@/lib/site";

// Raio do círculo: π·r² ≈ 10 km² → r ≈ 1,78 km. O centro já vem deslocado do ponto real (calculado no servidor).
export const RAIO_REGIAO = 1785;

type Ponto = Pick<Imovel, "slug" | "titulo" | "preco" | "finalidade" | "bairro" | "cidade" | "imagens" | "regiao">;

// Mapa gratuito (OpenStreetMap + Leaflet) com um círculo de região aproximada por imóvel. Nunca mostra pino nem endereço.
export function MapaRegioes({ imoveis, centro, zoom = 11, altura = "h-[420px]", popup = true }: {
  imoveis: Ponto[]; centro?: [number, number]; zoom?: number; altura?: string; popup?: boolean;
}) {
  const caixa = useRef<HTMLDivElement>(null);
  const pontos = imoveis.filter((i) => i.regiao);
  const chave = pontos.map((p) => p.slug).join("|");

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
          if (p.imagens[0]) { const img = document.createElement("img"); img.src = p.imagens[0]; img.alt = ""; img.loading = "lazy"; el.appendChild(img); }
          const t = document.createElement("strong"); t.textContent = p.titulo; el.appendChild(t);
          const l = document.createElement("span"); l.textContent = `${p.bairro}, ${p.cidade} · região aproximada`; el.appendChild(l);
          const v = document.createElement("span"); v.className = "mapa-preco"; v.textContent = precoImovel(p); el.appendChild(v);
          const ver = document.createElement("span"); ver.className = "mapa-ver"; ver.textContent = "Ver imóvel →"; el.appendChild(ver);
          c.bindPopup(el, { maxWidth: 240, minWidth: 200 });
        }
        return c;
      });
      if (circulos.length) mapa.fitBounds(L.featureGroup(circulos).getBounds(), { padding: [24, 24], maxZoom: 13 });
    })();
    return () => { cancelado = true; mapa?.remove(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, centro?.[0], centro?.[1], zoom, popup]);

  return (
    <div className="overflow-hidden rounded-sm border border-linha">
      <div ref={caixa} className={`${altura} w-full bg-nevoa`} role="region" aria-label="Mapa com a região aproximada dos imóveis" />
      <p className="bg-papel px-4 py-2 text-xs text-cinza">
        Os círculos mostram só a <strong>região aproximada</strong> (cerca de 10 km²), não o endereço.
        {pontos.length < imoveis.length && ` ${imoveis.length - pontos.length === 1 ? "1 imóvel ainda não tem" : `${imoveis.length - pontos.length} imóveis ainda não têm`} região no mapa e aparece${imoveis.length - pontos.length === 1 ? "" : "m"} só na lista.`}
      </p>
    </div>
  );
}
