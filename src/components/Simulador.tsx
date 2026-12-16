"use client";

import { useMemo, useState } from "react";
import { simular } from "@/lib/financiamento";
import { formatarPreco, linkWhatsApp } from "@/lib/site";
import { formatarValorDigitado } from "./CampoValor";
import { IconeWhatsApp } from "./Icones";

const inp = "w-full rounded-sm border border-linha bg-papel px-4 py-3 text-lg tabular-nums text-tinta outline-none transition focus:border-mar";
const digitos = (t: string) => t.replace(/\D/g, "").replace(/^0+/, "").slice(0, 11);
const reais = (n: number) => formatarPreco(Math.round(n));

export function Simulador({ valorInicial, refImovel, tituloImovel }: { valorInicial?: number; refImovel?: string; tituloImovel?: string }) {
  const inicial = valorInicial && valorInicial > 0 ? Math.round(valorInicial) : 400000;
  const [valor, setValor] = useState(String(inicial));
  const [entrada, setEntrada] = useState(String(Math.round(inicial * 0.2)));
  const [anos, setAnos] = useState("30");
  const [juros, setJuros] = useState("11");

  const v = Number(valor), e = Number(entrada), a = Number(anos), j = Number(juros.replace(",", "."));
  const erro = !v ? "Informe o valor do imóvel."
    : e >= v ? "A entrada precisa ser menor que o valor do imóvel."
    : !(a >= 1 && a <= 35) ? "O prazo vai de 1 a 35 anos."
    : !(j >= 0 && j <= 30) ? "Informe uma taxa de juros entre 0 e 30% ao ano."
    : "";
  const r = useMemo(() => (erro ? null : simular(v, e, a, j)), [erro, v, e, a, j]);

  const mensagem = r ? [
    `Olá, Gustavo! Fiz uma simulação de financiamento no site${refImovel ? ` para o imóvel Ref ${refImovel}${tituloImovel ? ` (${tituloImovel})` : ""}` : ""}:`,
    `Valor do imóvel: ${reais(v)}`, `Entrada: ${reais(e)}`, `Prazo: ${a} anos · Juros: ${juros}% ao ano`,
    `Valor financiado: ${reais(r.financiado)}`,
    `Parcela estimada (Price): ${reais(r.price.parcela)}`,
    `Parcela estimada (SAC): de ${reais(r.sac.primeira)} até ${reais(r.sac.ultima)}`,
    "Pode me ajudar com o financiamento?",
  ].join("\n") : "Olá, Gustavo! Quero ajuda para simular um financiamento.";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.15fr]">
      <form className="grid gap-5 self-start rounded-sm border border-linha bg-nevoa p-6 md:p-8" onSubmit={(ev) => ev.preventDefault()} noValidate>
        <label htmlFor="sim-valor" className="flex flex-col gap-2 text-sm">Valor do imóvel
          <input id="sim-valor" inputMode="numeric" className={inp} value={formatarValorDigitado(valor)} onChange={(ev) => setValor(digitos(ev.target.value))} />
        </label>
        <label htmlFor="sim-entrada" className="flex flex-col gap-2 text-sm">
          <span>Entrada {v > 0 && e >= 0 && <span className="text-cinza">({Math.round((e / v) * 100)}% do valor)</span>}</span>
          <input id="sim-entrada" inputMode="numeric" className={inp} value={formatarValorDigitado(entrada) || "R$ 0"} onChange={(ev) => setEntrada(digitos(ev.target.value) || "0")} />
        </label>
        <div className="grid grid-cols-2 gap-4">
          <label htmlFor="sim-anos" className="flex flex-col gap-2 text-sm">Prazo (anos)
            <input id="sim-anos" inputMode="numeric" className={inp} value={anos} onChange={(ev) => setAnos(ev.target.value.replace(/\D/g, "").slice(0, 2))} />
          </label>
          <label htmlFor="sim-juros" className="flex flex-col gap-2 text-sm">Juros (% ao ano)
            <input id="sim-juros" inputMode="decimal" className={inp} value={juros} onChange={(ev) => setJuros(ev.target.value.replace(/[^\d,.]/g, "").slice(0, 5))} />
          </label>
        </div>
        <p className="text-xs leading-relaxed text-cinza">Os valores iniciais são só um ponto de partida. Ajuste com a taxa e o prazo que o seu banco oferecer.</p>
      </form>

      <div aria-live="polite">
        {erro || !r ? (
          <p className="rounded-sm border border-dashed border-linha p-6 text-cinza" role="alert">{erro || "Confira os valores."}</p>
        ) : (
          <>
            <div className="rounded-sm bg-tinta p-6 text-white md:p-8">
              <p className="text-sm text-white/70">Valor financiado</p>
              <p className="mt-1 text-3xl font-semibold tabular-nums">{reais(r.financiado)}</p>
              <p className="mt-1 text-sm text-white/60">em {r.meses} parcelas mensais</p>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="rounded-sm border border-linha bg-papel p-6">
                <p className="rotulo text-latao-escuro">Tabela Price</p>
                <p className="mt-2 text-sm text-cinza">Parcela mensal estimada</p>
                <p className="text-3xl font-semibold tabular-nums">{reais(r.price.parcela)}</p>
                <p className="mt-3 text-sm text-cinza">Total pago no fim: <strong className="text-tinta">{reais(r.price.total)}</strong></p>
                <p className="mt-3 text-xs leading-relaxed text-cinza">Parcela igual do começo ao fim.</p>
              </div>
              <div className="rounded-sm border border-linha bg-papel p-6">
                <p className="rotulo text-latao-escuro">Tabela SAC</p>
                <p className="mt-2 text-sm text-cinza">Primeira parcela</p>
                <p className="text-3xl font-semibold tabular-nums">{reais(r.sac.primeira)}</p>
                <p className="mt-1 text-sm text-cinza">Última: {reais(r.sac.ultima)}</p>
                <p className="mt-3 text-sm text-cinza">Total pago no fim: <strong className="text-tinta">{reais(r.sac.total)}</strong></p>
                <p className="mt-3 text-xs leading-relaxed text-cinza">Começa mais alta e vai diminuindo. No total, paga menos juros.</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-cinza">Total pago no fim = soma das parcelas (sem contar a entrada de {reais(e)}).</p>
          </>
        )}
        <p className="mt-6 rounded-sm border border-latao/40 bg-latao/10 p-4 text-sm leading-relaxed">
          <strong>Simulação apenas estimativa, sem valor de proposta.</strong> As condições reais dependem do banco e da análise de crédito.
          Não inclui seguros, taxas do banco nem correção das parcelas.
        </p>
        <a href={linkWhatsApp(mensagem)} target="_blank" rel="noopener" className="mt-6 inline-flex items-center gap-2 rounded-full bg-whats px-7 py-3.5 font-medium text-white hover:brightness-110">
          <IconeWhatsApp /> Falar sobre esta simulação
        </a>
      </div>
    </div>
  );
}
