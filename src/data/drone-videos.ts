// Vídeos de drone do Gustavo (trabalho real dele), mostrados na página /drone/.
// Os arquivos ficam no R2 em drone/<arquivo> e são servidos por /midia/drone/...
// Versão 720p comprimida (H.264, sem som, logo pequeno gravado no canto); as capas são do próprio vídeo.
// Para trocar um vídeo, suba com nome novo (ex.: -v2): o cache guarda cada endereço por 1 ano.

export type VideoDrone = { arquivo: string; titulo: string; duracao: string };
export type GrupoDrone = { titulo: string; texto: string; videos: VideoDrone[] };

export const ABERTURA = {
  video: "/midia/drone/abertura-v2.mp4", // vídeo 2 (praia, prédios e serra) quase inteiro, 31 s; o fim se funde com o começo para o loop não dar pulo
  capa: "/midia/drone/abertura-v2.jpg",
  capaPequena: "/midia/drone/abertura-800-v1.jpg",
};

export const GRUPOS_DRONE: GrupoDrone[] = [
  {
    titulo: "Imóveis e obras",
    texto: "Terrenos, casas novas e o andamento da obra, mostrando o imóvel e o bairro em volta.",
    videos: [
      { arquivo: "terreno-vazio-v1", titulo: "Terreno vazio e o bairro em volta", duracao: "0:22" },
      { arquivo: "casa-sobrado-v1", titulo: "Casa sobrado nova", duracao: "0:16" },
      { arquivo: "casas-geminadas-v1", titulo: "Conjunto de casas novas", duracao: "0:13" },
      { arquivo: "obra-construcao-v1", titulo: "Acompanhamento de obra", duracao: "0:47" },
    ],
  },
  {
    titulo: "Praia e cidade",
    texto: "A orla, a praia e a cidade vistas de cima, para mostrar onde o imóvel está.",
    videos: [
      { arquivo: "praia-orla-serra-v1", titulo: "Praia, orla e a serra ao fundo", duracao: "0:32" },
      { arquivo: "praia-orla-coqueiros-v1", titulo: "Praia e orla com coqueiros", duracao: "0:37" },
      { arquivo: "cidade-morro-mar-v1", titulo: "Cidade, morro e mar", duracao: "0:14" },
    ],
  },
  {
    titulo: "Porto e região",
    texto: "Panorâmicas do bairro, das ruas e do porto, com navios e contêineres.",
    videos: [
      { arquivo: "porto-morro-v1", titulo: "Bairro, morro verde e porto", duracao: "1:19" },
      { arquivo: "porto-bairro-v1", titulo: "Bairro, campo, rodovia e porto", duracao: "0:21" },
    ],
  },
];

export const videoDrone = (arquivo: string) => `/midia/drone/${arquivo}.mp4`;
export const capaDrone = (arquivo: string) => `/midia/drone/${arquivo}.webp`;
