import { linkWhatsApp } from "./site";

export const TIPOS_FILMAGEM = ["Casa ou apartamento", "Terreno ou lote", "Prédio ou condomínio", "Obra em andamento", "Vista da região", "Outro"];
export const CIDADES_DRONE = ["Santos", "São Vicente", "Praia Grande", "Guarujá", "Cubatão", "Bertioga", "Mongaguá", "Itanhaém", "Peruíbe", "Outra cidade"];

export function linkDrone({ tipo, cidade, bairro }: { tipo?: string; cidade?: string; bairro?: string } = {}) {
  const linhas = [
    "Olá, Gustavo! Vim pelo site da GG Imóveis Litoral e quero um orçamento do serviço de fotos e vídeos com drone.",
    tipo ? `Tipo de imóvel: ${tipo}` : "",
    cidade ? `Cidade: ${cidade}` : "",
    bairro ? `Bairro: ${bairro}` : "",
  ].filter(Boolean);
  return linkWhatsApp(linhas.join("\n"));
}
