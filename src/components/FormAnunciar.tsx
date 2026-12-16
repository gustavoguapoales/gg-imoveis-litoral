"use client";

import { useState } from "react";
import { cidades, tipos } from "@/data/imoveis";
import { MARCA_VERSAO, reduzirFoto } from "@/lib/foto";
import { linkWhatsApp } from "@/lib/site";
import { visitaAtual } from "./Rastreador";
import { IconeCheck, IconeWhatsApp } from "./Icones";

const inp = "w-full rounded-sm border border-linha bg-papel px-4 py-3 text-tinta outline-none transition focus:border-mar";
const MAX_FOTOS = 15;

function Campo({ id, rotulo, opcional, largo, children }: { id: string; rotulo: string; opcional?: boolean; largo?: boolean; children: React.ReactNode }) {
  return (
    <label htmlFor={id} className={`flex flex-col gap-2 text-sm ${largo ? "sm:col-span-2" : ""}`}>
      <span>{rotulo}{opcional && <span className="text-cinza"> (opcional)</span>}</span>
      {children}
    </label>
  );
}

// Cadastro do proprietário: vai para o painel como "Aguardando avaliação" (não aparece no site sozinho).
export function FormAnunciar() {
  const [fotos, setFotos] = useState<File[]>([]);
  const [estado, setEstado] = useState<"" | "enviando" | "ok">("");
  const [erro, setErro] = useState("");
  const [ref, setRef] = useState("");

  function escolher(lista: FileList | null) {
    const novas = [...fotos, ...Array.from(lista ?? []).filter((f) => f.type.startsWith("image/"))].slice(0, MAX_FOTOS);
    setFotos(novas);
  }

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const v = (k: string) => String(form.get(k) ?? "").trim();
    const faltando = [["nome", "seu nome"], ["telefone", "WhatsApp"], ["preco", "preço pretendido"]].filter(([k]) => !v(k)).map(([, r]) => r);
    if (faltando.length) return setErro(`Preencha: ${faltando.join(", ")}.`);
    if (v("autorizo") !== "sim") return setErro("Marque a caixa de autorização para enviar.");
    setErro("");
    setEstado("enviando");
    form.delete("fotos");
    try {
      form.set("marca", MARCA_VERSAO);
      for (const f of fotos) form.append("fotos", new File([await reduzirFoto(f)], "foto.jpg", { type: "image/jpeg" }));
    } catch {
      // Se o aparelho não conseguir reduzir, envia a original (o servidor limita o tamanho).
      form.delete("fotos");
      fotos.forEach((f) => form.append("fotos", f));
    }
    form.set("sessao", String(visitaAtual()?.sessao ?? ""));
    try {
      const r = await fetch("/api/anunciar/", { method: "POST", body: form });
      const j = (await r.json()) as { ok?: boolean; ref?: string; erro?: string };
      if (!r.ok || !j.ok) throw new Error(j.erro ?? "Não foi possível enviar.");
      setRef(j.ref ?? "");
      setEstado("ok");
    } catch (er) {
      setEstado("");
      setErro(er instanceof Error ? er.message : "Não foi possível enviar. Tente de novo ou me chame no WhatsApp.");
    }
  }

  if (estado === "ok") {
    return (
      <div className="rounded-sm border border-mar/30 bg-papel p-6" role="status">
        <p className="flex items-center gap-2 font-display text-2xl"><IconeCheck className="text-mar" width={24} height={24} /> Recebi o seu imóvel!</p>
        <p className="mt-3 text-cinza">
          Vou conferir as fotos e as informações e entro em contato pelo WhatsApp. O anúncio só vai para o site depois da nossa conversa e da sua aprovação.
        </p>
        <a href={linkWhatsApp(`Olá, Gustavo! Acabei de cadastrar meu imóvel no site${ref ? ` (Ref ${ref})` : ""}.`)} target="_blank" rel="noopener"
          className="mt-5 inline-flex items-center gap-2 rounded-full bg-whats px-6 py-3 font-medium text-white hover:brightness-110">
          <IconeWhatsApp /> Avisar no WhatsApp (opcional)
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-5 sm:grid-cols-2" noValidate>
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {/* ETAPA 1: só o essencial (o resto é opcional, logo abaixo) */}
      <p className="rotulo text-latao-escuro sm:col-span-2">Etapa 1 · leva 1 minuto</p>
      <Campo id="an-nome" rotulo="Seu nome"><input id="an-nome" name="nome" autoComplete="name" className={inp} /></Campo>
      <Campo id="an-tel" rotulo="WhatsApp com DDD"><input id="an-tel" name="telefone" type="tel" autoComplete="tel" className={inp} placeholder="(13) 90000-0000" /></Campo>
      <Campo id="an-cid" rotulo="Cidade"><select id="an-cid" name="cidade" className={inp}>{cidades.map((c) => (<option key={c.slug}>{c.nome}</option>))}</select></Campo>
      <Campo id="an-tipo" rotulo="Tipo de imóvel"><select id="an-tipo" name="tipo" className={inp}>{tipos.map((t) => (<option key={t}>{t}</option>))}</select></Campo>
      <Campo id="an-fin" rotulo="Quero"><select id="an-fin" name="finalidade" className={inp}><option value="venda">Vender</option><option value="aluguel">Alugar</option></select></Campo>
      <Campo id="an-preco" rotulo="Preço pretendido (R$)"><input id="an-preco" name="preco" inputMode="numeric" className={inp} placeholder="Ex.: 450.000" /></Campo>

      {/* ETAPA 2: complementar. Fica fechada para não assustar; os campos continuam no mesmo envio. */}
      <details className="group rounded-sm border border-linha bg-papel sm:col-span-2" open={fotos.length > 0}>
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-4 font-medium [&::-webkit-details-marker]:hidden">
          <span>Etapa 2 · mais detalhes e fotos <span className="font-normal text-cinza">(opcional)</span></span>
          <span className="text-mar transition group-open:rotate-45" aria-hidden>＋</span>
        </summary>
        <div className="grid gap-5 border-t border-linha p-4 sm:grid-cols-2">
          <p className="text-sm text-cinza sm:col-span-2">Se preferir, pule esta parte: eu pego os detalhes com você pelo WhatsApp.</p>
          <Campo id="an-bai" rotulo="Bairro" opcional><input id="an-bai" name="bairro" className={inp} placeholder="Ex.: Gonzaga" /></Campo>
          <Campo id="an-area" rotulo="Área (m²)" opcional><input id="an-area" name="area" inputMode="numeric" className={inp} placeholder="Ex.: 85" /></Campo>
          <div className="grid grid-cols-2 gap-3 sm:col-span-2 sm:grid-cols-4">
            {[["dormitorios", "Dormitórios"], ["suites", "Suítes"], ["banheiros", "Banheiros"], ["vagas", "Vagas"]].map(([k, r]) => (
              <Campo key={k} id={`an-${k}`} rotulo={r}><input id={`an-${k}`} name={k} inputMode="numeric" className={inp} placeholder="0" /></Campo>
            ))}
          </div>
          <Campo id="an-praia" rotulo="Distância da praia (metros)" opcional><input id="an-praia" name="praia" inputMode="numeric" className={inp} placeholder="Ex.: 300" /></Campo>
          <Campo id="an-cond" rotulo="Condomínio (R$/mês)" opcional><input id="an-cond" name="condominio" inputMode="numeric" className={inp} /></Campo>
          <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="vistaMar" value="sim" className="h-4 w-4 accent-mar" /> Tem vista para o mar</label>
          <Campo id="an-desc" rotulo="Conte mais sobre o imóvel" opcional largo>
            <textarea id="an-desc" name="descricao" rows={4} className={inp} placeholder="Reformado, lazer do condomínio, documentação, aceita financiamento..." />
          </Campo>

          <div className="sm:col-span-2">
            <p className="text-sm">Fotos <span className="text-cinza">(opcional, até {MAX_FOTOS})</span></p>
            <div className="mt-2 flex flex-wrap gap-2">
              {fotos.map((f, k) => (
                <div key={k} className="relative h-20 w-24 overflow-hidden rounded-sm bg-nevoa">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={URL.createObjectURL(f)} alt="" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setFotos(fotos.filter((_, i) => i !== k))} aria-label={`Remover foto ${k + 1}`}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-tinta/80 text-xs text-white">✕</button>
                </div>
              ))}
              {fotos.length < MAX_FOTOS && (
                <label htmlFor="an-fotos" className="grid h-20 w-24 cursor-pointer place-items-center rounded-sm border border-dashed border-mar text-xs font-medium text-mar hover:bg-nevoa">
                  + Fotos
                  <input id="an-fotos" type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { escolher(e.target.files); e.target.value = ""; }} />
                </label>
              )}
            </div>
          </div>

          <p className="rotulo pt-2 text-latao-escuro sm:col-span-2">Seus dados (não aparecem no site)</p>
          <Campo id="an-email" rotulo="E-mail" opcional><input id="an-email" name="email" type="email" autoComplete="email" className={inp} /></Campo>
          <Campo id="an-end" rotulo="Endereço (rua e número)" opcional><input id="an-end" name="endereco" className={inp} /></Campo>
        </div>
      </details>

      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="autorizo" value="sim" className="mt-0.5 h-4 w-4 shrink-0 accent-mar" />
        <span>Sou o proprietário (ou tenho autorização) e aceito ser contatado pela GG Imóveis Litoral sobre este imóvel. O anúncio só vai para o site depois de conferido e aprovado.</span>
      </label>
      {erro && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{erro}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={estado === "enviando"} className="w-full rounded-full bg-tinta px-7 py-3.5 font-medium text-white transition hover:bg-mar disabled:opacity-60 sm:w-auto">
          {estado === "enviando" ? "Enviando…" : "Enviar meu imóvel"}
        </button>
      </div>
    </form>
  );
}
