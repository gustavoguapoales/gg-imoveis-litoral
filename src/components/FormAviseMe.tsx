"use client";

import { useState } from "react";
import { cidades, tipos, type Cidade } from "@/data/imoveis";
import { CampoValor } from "./CampoValor";
import { IconeCheck } from "./Icones";

const inp = "w-full rounded-sm border border-linha bg-papel px-4 py-3 text-tinta outline-none transition focus:border-mar";

// "Avise-me de novos imóveis": a pessoa deixa o contato e o que procura. Fica só no painel do Gustavo.
export function FormAviseMe({ cidade = "", compacto }: { cidade?: Cidade | ""; compacto?: boolean }) {
  const [preco, setPreco] = useState("");
  const [estado, setEstado] = useState<"" | "enviando" | "ok">("");
  const [erro, setErro] = useState("");
  const [cancelar, setCancelar] = useState("");
  const id = compacto ? "av2" : "av";

  async function enviar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (k: string) => String(f.get(k) ?? "").trim();
    if (v("nome").length < 2) return setErro("Informe seu nome.");
    if (!v("email") && !v("whatsapp")) return setErro("Informe um e-mail ou um WhatsApp para eu te avisar.");
    if (v("consentimento") !== "sim") return setErro("Marque a caixa autorizando os avisos.");
    setErro("");
    setEstado("enviando");
    try {
      const r = await fetch("/api/avise-me/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: v("nome"), email: v("email"), whatsapp: v("whatsapp"), finalidade: v("finalidade"), cidade: v("cidade"),
          tipo: v("tipo"), preco_max: Number(preco) || null, consentimento: true, site: v("site"),
        }),
      });
      const j = (await r.json()) as { ok?: boolean; erro?: string; link?: string };
      if (!r.ok || !j.ok) throw new Error(j.erro ?? "Não foi possível cadastrar.");
      setCancelar(j.link ?? "");
      setEstado("ok");
    } catch (er) {
      setEstado("");
      setErro(er instanceof Error ? er.message : "Não foi possível cadastrar. Tente de novo.");
    }
  }

  if (estado === "ok") {
    return (
      <div className="rounded-sm border border-mar/30 bg-papel p-6 text-tinta" role="status">
        <p className="flex items-center gap-2 font-display text-2xl"><IconeCheck className="text-mar" width={24} height={24} /> Pronto, cadastro feito!</p>
        <p className="mt-3 text-cinza">Quando entrar um imóvel com o que você procura, eu te aviso.</p>
        {cancelar && <p className="mt-3 text-xs text-cinza">Quer parar de receber avisos um dia? Guarde este link: <a href={cancelar} className="break-all text-mar underline">{cancelar}</a></p>}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="grid gap-4 text-tinta sm:grid-cols-2" noValidate>
      <input type="text" name="site" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <label htmlFor={`${id}-fin`} className="flex flex-col gap-2 text-sm">Quero
        <select id={`${id}-fin`} name="finalidade" className={inp}><option value="venda">Comprar</option><option value="aluguel">Alugar</option><option value="">Tanto faz</option></select>
      </label>
      <label htmlFor={`${id}-cid`} className="flex flex-col gap-2 text-sm">Cidade
        <select id={`${id}-cid`} name="cidade" defaultValue={cidade} className={inp}><option value="">Qualquer cidade</option>{cidades.map((c) => (<option key={c.slug}>{c.nome}</option>))}</select>
      </label>
      <label htmlFor={`${id}-tipo`} className="flex flex-col gap-2 text-sm">Tipo de imóvel
        <select id={`${id}-tipo`} name="tipo" className={inp}><option value="">Qualquer tipo</option>{tipos.map((t) => (<option key={t}>{t}</option>))}</select>
      </label>
      <label htmlFor={`${id}-preco`} className="flex flex-col gap-2 text-sm">Valor máximo <span className="sr-only">(opcional)</span>
        <CampoValor id={`${id}-preco`} rotuloAcessivel="Valor máximo" valor={preco} aoMudar={setPreco} placeholder="Ex.: R$ 400.000 (opcional)" className={inp} />
      </label>
      <label htmlFor={`${id}-nome`} className="flex flex-col gap-2 text-sm">Seu nome
        <input id={`${id}-nome`} name="nome" autoComplete="name" className={inp} />
      </label>
      <label htmlFor={`${id}-whats`} className="flex flex-col gap-2 text-sm">WhatsApp com DDD
        <input id={`${id}-whats`} name="whatsapp" type="tel" autoComplete="tel" className={inp} placeholder="(13) 90000-0000" />
      </label>
      <label htmlFor={`${id}-email`} className="flex flex-col gap-2 text-sm sm:col-span-2">E-mail <span className="text-cinza">(preencha WhatsApp, e-mail ou os dois)</span>
        <input id={`${id}-email`} name="email" type="email" autoComplete="email" className={inp} />
      </label>
      <label className="flex items-start gap-2 text-sm sm:col-span-2">
        <input type="checkbox" name="consentimento" value="sim" className="mt-0.5 h-4 w-4 shrink-0 accent-mar" />
        <span>Aceito receber avisos de novos imóveis da GG Imóveis Litoral. Posso cancelar quando quiser.</span>
      </label>
      {erro && <p className="text-sm text-red-700 sm:col-span-2" role="alert">{erro}</p>}
      <div className="sm:col-span-2">
        <button type="submit" disabled={estado === "enviando"} className="w-full rounded-full bg-tinta px-7 py-3.5 font-medium text-white transition hover:bg-mar disabled:opacity-60 sm:w-auto">
          {estado === "enviando" ? "Cadastrando…" : "Quero ser avisado"}
        </button>
      </div>
    </form>
  );
}
