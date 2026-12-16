"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";
import { RAIO_REGIAO } from "../MapaRegioes";

type Ponto = { lat: number; lng: number };

// Só no painel: o corretor toca no mapa mais ou menos onde fica o imóvel. Esse ponto fica PRIVADO;
// o site recebe apenas um círculo de ~10 km² com o centro deslocado (sorteado no servidor ao salvar).
export function MapaMarcar({ valor, centro, aoMudar }: { valor?: Ponto; centro: [number, number]; aoMudar: (p: Ponto | undefined) => void }) {
  const caixa = useRef<HTMLDivElement>(null);
  const estado = useRef<{ L?: typeof import("leaflet"); mapa?: import("leaflet").Map; marca?: import("leaflet").CircleMarker; area?: import("leaflet").Circle }>({});
  const mudar = useRef(aoMudar);
  mudar.current = aoMudar;

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const L = (await import("leaflet")).default;
      if (cancelado || !caixa.current) return;
      const mapa = L.map(caixa.current, { scrollWheelZoom: false }).setView(centro, 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "&copy; OpenStreetMap" }).addTo(mapa);
      mapa.on("click", (e) => mudar.current({ lat: Math.round(e.latlng.lat * 1e5) / 1e5, lng: Math.round(e.latlng.lng * 1e5) / 1e5 }));
      estado.current = { L, mapa };
      desenhar(valor, true);
    })();
    return () => { cancelado = true; estado.current.mapa?.remove(); estado.current = {}; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function desenhar(p: Ponto | undefined, centralizar: boolean) {
    const { L, mapa } = estado.current;
    if (!L || !mapa) return;
    estado.current.marca?.remove();
    estado.current.area?.remove();
    if (p) {
      estado.current.area = L.circle([p.lat, p.lng], { radius: RAIO_REGIAO, color: "#0d4c8f", weight: 1, dashArray: "4", fillOpacity: 0.08 }).addTo(mapa);
      estado.current.marca = L.circleMarker([p.lat, p.lng], { radius: 7, color: "#b3261e", fillColor: "#b3261e", fillOpacity: 1 }).addTo(mapa);
      if (centralizar) mapa.setView([p.lat, p.lng], 14);
    } else if (centralizar) mapa.setView(centro, 13);
  }

  useEffect(() => { desenhar(valor, false); }, [valor?.lat, valor?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!valor) desenhar(undefined, true); }, [centro[0], centro[1]]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div>
      <div ref={caixa} className="h-64 w-full overflow-hidden rounded-sm border border-linha bg-nevoa" />
      <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-cinza">
        <span>{valor ? "Ponto marcado (privado). No site aparece só um círculo grande e deslocado, sem o endereço." : "Toque no mapa mais ou menos onde fica o imóvel. Sem ponto, o imóvel não aparece no mapa do site."}</span>
        {valor && <button type="button" onClick={() => aoMudar(undefined)} className="text-rose-700 underline">Tirar do mapa</button>}
      </div>
    </div>
  );
}
