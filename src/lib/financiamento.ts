// Cálculos do simulador (estimativa simples, sem seguros, taxas e correção).
export type Resultado = { financiado: number; meses: number; price: { parcela: number; total: number }; sac: { primeira: number; ultima: number; total: number } };

export function simular(valor: number, entrada: number, anos: number, jurosAno: number): Resultado | null {
  const financiado = valor - entrada;
  const meses = Math.round(anos * 12);
  if (!(valor > 0) || entrada < 0 || !(financiado > 0) || !(meses > 0) || !(jurosAno >= 0)) return null;
  const i = Math.pow(1 + jurosAno / 100, 1 / 12) - 1; // taxa mensal equivalente
  const parcela = i === 0 ? financiado / meses : (financiado * i) / (1 - Math.pow(1 + i, -meses));
  const amortizacao = financiado / meses;
  return {
    financiado,
    meses,
    price: { parcela, total: parcela * meses },
    sac: { primeira: amortizacao + financiado * i, ultima: amortizacao * (1 + i), total: financiado + (i * financiado * (meses + 1)) / 2 },
  };
}
