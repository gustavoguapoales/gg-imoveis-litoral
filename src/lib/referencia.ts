// Referência do imóvel: 3 letras da cidade + 4 dígitos (ex.: ITA0001, MON0002). Numeração separada por cidade.
// Refs antigas "GG-0000" continuam aceitas (fotos guardadas no R2 com esse nome, leads antigos).
import type { Cidade } from "@/data/imoveis";

export const PREFIXO_CIDADE: Record<Cidade, string> = {
  Santos: "SAN",
  "São Vicente": "SAO",
  "Praia Grande": "PRA",
  "Guarujá": "GUA",
  "Bertioga": "BER",
  "Mongaguá": "MON",
  "Itanhaém": "ITA",
};

export const REF_PADRAO = "(?:GG-\\d{4,6}|(?:SAN|SAO|PRA|GUA|BER|MON|ITA)\\d{4,6})";
export const REF_RE = new RegExp(`^${REF_PADRAO}$`);
// Chave de foto no R2: imoveis/<REF>/<id>.<ext>
export const CHAVE_FOTO_RE = new RegExp(`^imoveis\\/${REF_PADRAO}\\/[\\w-]+\\.(jpg|png|webp)$`);

export const refDaCidade = (ref: string, cidade: Cidade) => ref.startsWith(PREFIXO_CIDADE[cidade]);

// Próxima referência livre da cidade, olhando as refs que já existem.
export function proximaRefDe(cidade: Cidade, existentes: string[]): string {
  const p = PREFIXO_CIDADE[cidade];
  const maior = Math.max(0, ...existentes.filter((r) => r.startsWith(p)).map((r) => Number(r.slice(p.length)) || 0));
  return `${p}${String(maior + 1).padStart(4, "0")}`;
}
