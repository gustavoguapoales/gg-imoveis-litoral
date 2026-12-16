export const SITE = {
  nome: "GG Imóveis Litoral",
  url: "https://ggimoveislitoral.com",
  // true: o Google pode mostrar o site (liberado quando entraram os imóveis reais).
  indexar: true,
  descricao:
    "Corretor de imóveis no litoral paulista: Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá e Itanhaém. Compra, venda e aluguel, com atendimento direto pelo WhatsApp.",
  whatsapp: "5513997771730",
  whatsappExibicao: "(13) 99777-1730",
  email: "contato@ggimoveislitoral.com", // configurar o Roteamento de e-mail na Cloudflare
  creci: "CRECI-SP 323268-F",
  horario: "Segunda a sábado, das 9h às 19h",
};

export function linkWhatsApp(mensagem?: string) {
  const texto = mensagem ?? "Olá! Vim pelo site da GG Imóveis Litoral e gostaria de atendimento.";
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(texto)}`;
}

export const formatarPreco = (valor: number) =>
  valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

type ComPreco = { preco: number; finalidade: "venda" | "aluguel"; precoAluguel?: number };

// Imóvel à venda que também pode ser alugado.
export const vendaELocacao = (i: ComPreco) => i.finalidade === "venda" && !!i.precoAluguel;
// Serve para quem procura "venda" ou "aluguel"? (vazio = qualquer)
export const atendeFinalidade = (i: ComPreco, f?: string | null) =>
  !f || i.finalidade === f || (f === "aluguel" && vendaELocacao(i));
// Preço que vale para a finalidade procurada (aluguel de um imóvel de venda e locação = precoAluguel).
export const precoPara = (i: ComPreco, f?: string | null) =>
  f === "aluguel" && vendaELocacao(i) ? i.precoAluguel! : i.preco;

export const precoImovel = (i: ComPreco) =>
  i.finalidade === "aluguel" ? `${formatarPreco(i.preco)}/mês`
  : vendaELocacao(i) ? `${formatarPreco(i.preco)} ou ${formatarPreco(i.precoAluguel!)}/mês`
  : formatarPreco(i.preco);
