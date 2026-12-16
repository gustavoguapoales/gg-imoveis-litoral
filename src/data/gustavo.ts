// Dados do corretor que aparecem no site (seção "Sobre", página /sobre e rodapé).
// Só informação confirmada pelo Gustavo. Não inventar número de vendas, anos de mercado nem resultado.
import { cidades } from "./imoveis";

export const GUSTAVO = {
  nome: "Gustavo Guapo Alves",
  creci: "CRECI-SP 323268-F",
  apresentacao: "Corretor de imóveis em Santos e na Baixada Santista",
  idiomas: ["Português", "Inglês", "Espanhol"],
  instagram: "guapo.negociosimobiliarios",
  instagramUrl: "https://www.instagram.com/guapo.negociosimobiliarios/",
  // Link do Perfil da Empresa no Google para o cliente deixar uma avaliação.
  avaliarGoogle: "https://g.page/r/CcLdjVPr71zbEBM/review",
  // Foto real do Gustavo (arquivo em /public/gustavo/). Enquanto for null, o site mostra um quadro sem foto de pessoa.
  foto: null as string | null,
};

export const cidadesAtendidas = () => cidades.map((c) => c.nome);

// O que o Gustavo faz, em frases concretas (sem prometer resultado).
export const COMO_TRABALHO = [
  { titulo: "Vídeo e drone no anúncio", texto: "Gravo vídeo do imóvel e imagens aéreas com drone para mostrar a vista, o prédio e a localização." },
  { titulo: "Divulgação do imóvel", texto: "Monto o anúncio com fotos, vídeo e descrição clara e divulgo no site, nas redes sociais e nos portais." },
  { titulo: "Visitas acompanhadas", texto: "Agendo e acompanho as visitas pessoalmente. Se você mora longe, faço a visita por vídeo chamada." },
  { titulo: "Da proposta à assinatura", texto: "Cuido da proposta, da documentação e do contrato, e acompanho até a assinatura e a entrega das chaves." },
];

// Depoimentos REAIS, só com autorização do cliente. Enquanto a lista estiver vazia, a seção não aparece no site.
export type Depoimento = { nome: string; cidade: string; texto: string; data: string };
export const DEPOIMENTOS: Depoimento[] = [];
