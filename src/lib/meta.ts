// Dados de compartilhamento (WhatsApp, Facebook, Google): título, descrição e FOTO REAL de cada página.
import { SITE } from "./site";

export function og(titulo: string, descricao: string, caminho: string, imagem = "/cidades/santos-orla.jpg") {
  return {
    title: titulo, description: descricao, url: caminho, type: "website" as const, locale: "pt_BR", siteName: SITE.nome,
    images: [{ url: imagem, alt: titulo }],
  };
}
