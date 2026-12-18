"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { capaDrone, videoDrone, type VideoDrone } from "@/data/drone-videos";

// Vídeo de fundo da abertura: sem som, em loop, tocando sozinho.
// O React não grava "muted" no HTML do servidor, e sem ele o celular bloqueia o autoplay;
// por isso o muted é ligado aqui e o play() é chamado na mão. Quem pede menos movimento fica só com a capa.
export function VideoFundo({ src, capa, className }: { src: string; capa: string; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    v.muted = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      v.pause();
      return;
    }
    v.play().catch(() => {});
  }, []);
  return (
    <video
      ref={ref}
      className={className}
      src={src}
      poster={capa}
      muted
      loop
      playsInline
      autoPlay
      preload="auto"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}

// Exemplo de trabalho: mostra só a capa; o vídeo só é criado (e baixado) quando a pessoa toca.
export function ExemploDrone({ video }: { video: VideoDrone }) {
  const [tocando, setTocando] = useState(false);
  return (
    <figure className="group">
      <div className="relative aspect-video overflow-hidden rounded-sm bg-tinta">
        {tocando ? (
          <video className="h-full w-full object-cover" src={videoDrone(video.arquivo)} poster={capaDrone(video.arquivo)} controls autoPlay muted playsInline preload="auto" />
        ) : (
          <button type="button" onClick={() => setTocando(true)} className="absolute inset-0 block h-full w-full cursor-pointer" aria-label={`Assistir: ${video.titulo}`}>
            <img src={capaDrone(video.arquivo)} alt="" width={800} height={450} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
            <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-tinta shadow-lg transition group-hover:scale-110 group-hover:bg-white">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" /></svg>
            </span>
            <span className="absolute bottom-2.5 left-3 rounded-sm bg-black/60 px-1.5 py-0.5 text-xs font-medium text-white">{video.duracao}</span>
          </button>
        )}
      </div>
      <figcaption className="mt-3 font-medium">{video.titulo}</figcaption>
    </figure>
  );
}
