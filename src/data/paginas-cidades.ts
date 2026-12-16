// Textos das páginas de cada cidade (/santos, /sao-vicente...). Sem números que não dá para comprovar.
import type { Cidade } from "./imoveis";

export type PaginaCidade = {
  fotos: { arquivo: string; alt: string }[]; // arquivos em /public/cidades (créditos em src/data/creditos.ts)
  chamada: string;
  crescimento: string[];
  diferenciais: string[];
  descricaoGoogle: string;
};

export const PAGINAS_CIDADES: Record<Cidade, PaginaCidade> = {
  Santos: {
    fotos: [
      { arquivo: "santos-orla", alt: "Jardins da orla de Santos" },
      { arquivo: "santos-jardins", alt: "Orla de Santos" },
      { arquivo: "santos-predios", alt: "Prédios na orla de Santos" },
    ],
    chamada: "A cidade mais completa da Baixada Santista: praia, jardins na orla e tudo perto de casa.",
    crescimento: [
      "Santos vive do porto, do comércio e dos serviços, o que mantém a procura por imóveis o ano inteiro, e não só no verão.",
      "Prédios antigos vêm dando lugar a empreendimentos novos, e a cidade é muito procurada tanto para morar quanto para alugar, por quem trabalha na região, estuda ou se aposenta no litoral.",
    ],
    diferenciais: [
      "Orla com jardins, ciclovia e calçadão para caminhar",
      "Hospitais, universidades e comércio forte na própria cidade",
      "Bairros para todos os perfis, do Gonzaga à Ponta da Praia",
      "Boa procura para aluguel, o que ajuda quem investe",
    ],
    descricaoGoogle: "Apartamentos e casas para comprar e alugar em Santos: Gonzaga, Boqueirão, Embaré, Aparecida, Ponta da Praia e mais. Atendimento direto com corretor CRECI.",
  },
  "São Vicente": {
    fotos: [
      { arquivo: "sao-vicente-itarare", alt: "Praia do Itararé, São Vicente" },
      { arquivo: "sao-vicente-porchat", alt: "Vista da Ilha Porchat, São Vicente" },
    ],
    chamada: "A primeira vila do Brasil, com praias tranquilas e preço mais em conta, colada em Santos.",
    crescimento: [
      "Por estar ao lado de Santos, São Vicente oferece a mesma estrutura da região com um custo de compra e de aluguel normalmente menor.",
      "É uma boa porta de entrada para quem quer morar perto da praia gastando menos, ou para quem busca imóvel para alugar.",
    ],
    diferenciais: [
      "Praias do Itararé e do Gonzaguinha, mais calmas",
      "Ilha Porchat, com um dos mirantes mais bonitos do litoral",
      "Perto de Santos, com acesso rápido ao comércio e aos serviços",
      "Ótimo custo-benefício para morar ou investir",
    ],
    descricaoGoogle: "Imóveis para comprar e alugar em São Vicente: Itararé, Gonzaguinha, Centro, Boa Vista e mais. Ótimo custo-benefício perto de Santos.",
  },
  "Praia Grande": {
    fotos: [
      { arquivo: "praia-grande-orla", alt: "Orla de Praia Grande" },
      { arquivo: "praia-grande-predios", alt: "Prédios em Praia Grande" },
    ],
    chamada: "Prédios novos com lazer completo e uma orla enorme, muito procurada por famílias.",
    crescimento: [
      "Praia Grande é uma das cidades que mais recebem lançamentos no litoral, com muitos prédios novos e com lazer de clube.",
      "O acesso fácil a partir da capital e a orla extensa fazem da cidade uma das preferidas de quem quer veranear ou mudar de vez para a praia.",
    ],
    diferenciais: [
      "Muitos prédios novos com piscina, academia e salão de festas",
      "Orla longa com ciclovia, quiosques e espaço para as crianças",
      "Bairros como Canto do Forte, Boqueirão, Guilhermina e Ocian",
      "Opções para vários bolsos, do primeiro imóvel ao alto padrão",
    ],
    descricaoGoogle: "Apartamentos e casas em Praia Grande: Canto do Forte, Boqueirão, Guilhermina, Aviação, Tupi, Ocian. Prédios novos com lazer completo.",
  },
  "Guarujá": {
    fotos: [
      { arquivo: "guaruja-pitangueiras", alt: "Praia de Pitangueiras, Guarujá" },
      { arquivo: "guaruja-aerea", alt: "Praia da Enseada, Guarujá" },
    ],
    chamada: "Praias famosas, condomínios de alto padrão e o clima de veraneio mais conhecido do litoral.",
    crescimento: [
      "O Guarujá é tradicional destino de férias e tem imóveis muito procurados para temporada, o que valoriza quem compra para alugar.",
      "Além do veraneio, cada vez mais gente escolhe morar na ilha, atraída pelas praias e pela proximidade com Santos.",
    ],
    diferenciais: [
      "Praias conhecidas, como Pitangueiras, Enseada, Tombo e Pernambuco",
      "Condomínios fechados e apartamentos de alto padrão",
      "Forte procura para aluguel por temporada",
      "Natureza, trilhas e mirantes por toda a ilha",
    ],
    descricaoGoogle: "Imóveis no Guarujá para comprar e alugar: Pitangueiras, Enseada, Astúrias, Tombo, Pernambuco. Apartamentos e casas de veraneio e alto padrão.",
  },
  Bertioga: {
    fotos: [
      { arquivo: "bertioga-pier", alt: "Barcos no píer de Bertioga" },
      { arquivo: "bertioga-forte", alt: "Forte São João, em Bertioga" },
    ],
    chamada: "Praias extensas e calmas, mata atlântica preservada e condomínios fechados entre a serra e o mar.",
    crescimento: [
      "Bertioga combina natureza preservada com bairros planejados, como a Riviera de São Lourenço, e tem casas e apartamentos para quem quer morar ou passar a temporada.",
      "É procurada por famílias que buscam segurança em condomínio, por quem vem da capital e do Alto Tietê pela Mogi-Bertioga e por quem quer investir em aluguel de temporada.",
    ],
    diferenciais: [
      "Praias longas, de mar calmo e areia limpa",
      "Condomínios fechados e bairros planejados",
      "Forte São João, um dos mais antigos do país",
      "Acesso pela Rio-Santos, pela Mogi-Bertioga e pela balsa do Guarujá",
    ],
    descricaoGoogle: "Casas e apartamentos em Bertioga para comprar e alugar: Riviera de São Lourenço, Centro, Indaiá e condomínios fechados. Atendimento direto com corretor CRECI.",
  },
  "Mongaguá": {
    fotos: [
      { arquivo: "mongagua-vista-mar", alt: "Vista do mar em Mongaguá" },
      { arquivo: "mongagua-monumento", alt: "Orla de Mongaguá" },
    ],
    chamada: "Praias tranquilas, clima de cidade pequena e preços acessíveis para morar ou veranear.",
    crescimento: [
      "Mongaguá está recebendo prédios novos perto da praia, e ainda tem preços mais acessíveis do que as cidades vizinhas do norte da Baixada.",
      "É uma escolha muito boa para quem quer o primeiro imóvel na praia, para aposentados que buscam sossego e para quem quer alugar na temporada.",
    ],
    diferenciais: [
      "Praias calmas e cidade tranquila para morar",
      "A famosa plataforma de pesca",
      "Imóveis novos com preço mais em conta",
      "Fácil acesso pela Rodovia Padre Manoel da Nóbrega",
    ],
    descricaoGoogle: "Apartamentos e casas em Mongaguá para comprar e alugar: imóveis novos perto da praia, com preço acessível. Atendimento direto com corretor CRECI.",
  },
  "Itanhaém": {
    fotos: [
      { arquivo: "itanhaem-praia", alt: "Praia em Itanhaém" },
      { arquivo: "itanhaem-por-do-sol", alt: "Pôr do sol em Itanhaém" },
    ],
    chamada: "Rio, mar e mata atlântica em uma das cidades mais antigas do país, com casas amplas e clima de interior.",
    crescimento: [
      "Itanhaém tem muitos terrenos e casas novas sendo construídas, com espaço para piscina e área gourmet, algo cada vez mais difícil nas cidades vizinhas.",
      "É procurada por famílias que querem casa com quintal perto da praia, por quem trabalha de casa e por quem pensa em morar no litoral de vez.",
    ],
    diferenciais: [
      "Casas amplas, muitas com piscina e churrasqueira",
      "Praias extensas e o encontro do rio com o mar",
      "Centro histórico, com o Convento de Nossa Senhora da Conceição",
      "Bom espaço por um preço mais acessível",
    ],
    descricaoGoogle: "Casas e apartamentos em Itanhaém para comprar e alugar: casas novas com piscina e área gourmet perto da praia. Atendimento direto com corretor CRECI.",
  },
};
