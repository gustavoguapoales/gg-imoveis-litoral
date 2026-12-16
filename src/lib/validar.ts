// Validação do que chega do painel antes de gravar no banco.
import { cidades, tipos, type Imovel } from "@/data/imoveis";
import { STATUS, type DadosPrivados } from "@/data/privado-demo";
import type { Registro } from "./banco";
import { REF_RE } from "@/lib/referencia";

const texto = (v: unknown, max = 300) => (typeof v === "string" ? v.slice(0, max) : "");
const numero = (v: unknown, max = 1e10) => (typeof v === "number" && isFinite(v) && v >= 0 ? Math.min(Math.round(v), max) : 0);
const lista = (v: unknown, max = 40, tam = 200) => (Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(0, max).map((x) => x.slice(0, tam)) : []);
const foto = (s: string) => /^\/(fotos|midia)\/[\w\-./]+$/.test(s);

// Ponto do mapa marcado no painel (só litoral de SP, para evitar erro de clique).
function coordenada(v: unknown) {
  const c = v as { lat?: unknown; lng?: unknown } | undefined;
  if (!c || typeof c.lat !== "number" || typeof c.lng !== "number") return undefined;
  if (c.lat < -25.5 || c.lat > -23 || c.lng < -48.5 || c.lng > -45) return undefined;
  return { lat: Math.round(c.lat * 1e5) / 1e5, lng: Math.round(c.lng * 1e5) / 1e5 };
}

export function validarRegistro(dados: unknown): Registro | string {
  const d = dados as { pub?: Partial<Imovel>; priv?: Partial<DadosPrivados> };
  const p = d?.pub, q = d?.priv;
  if (!p || !q) return "Dados incompletos.";
  const ref = texto(p.ref, 20);
  if (!REF_RE.test(ref)) return "Referência inválida.";
  if (!texto(p.titulo).trim() || !texto(p.bairro).trim() || !numero(p.preco)) return "Preencha pelo menos título, bairro e preço.";
  if (!cidades.some((c) => c.nome === p.cidade)) return "Cidade inválida.";
  if (!tipos.includes(p.tipo as Imovel["tipo"])) return "Tipo inválido.";
  if (p.finalidade !== "venda" && p.finalidade !== "aluguel") return "Finalidade inválida.";
  if (!STATUS.includes(q.status as DadosPrivados["status"])) return "Status inválido.";
  if (!texto(q.proprietario).trim() || !texto(q.telefone).trim()) return "Preencha o nome e o telefone do proprietário.";
  let imagens = lista(p.imagens, 30, 300).filter(foto);
  // Fotos ilustrativas (IA/decoradas): só as que estão no anúncio, e a capa tem que ser uma foto REAL.
  const fotosIlustrativas = lista(p.fotosIlustrativas, 30, 300).filter((u) => imagens.includes(u));
  const real = imagens.findIndex((u) => !fotosIlustrativas.includes(u));
  if (real > 0) imagens = [imagens[real], ...imagens.filter((_, k) => k !== real)];

  const pub: Imovel = {
    slug: texto(p.slug, 120), ref, titulo: texto(p.titulo, 120).trim(), tipo: p.tipo as Imovel["tipo"], finalidade: p.finalidade,
    cidade: p.cidade as Imovel["cidade"], bairro: texto(p.bairro, 80).trim(), preco: numero(p.preco),
    precoAluguel: (p.finalidade === "venda" && numero(p.precoAluguel)) || undefined,
    condominio: numero(p.condominio) || undefined, iptu: numero(p.iptu) || undefined, area: numero(p.area, 100000),
    dormitorios: numero(p.dormitorios, 50), suites: numero(p.suites, 50), banheiros: numero(p.banheiros, 50), vagas: numero(p.vagas, 50),
    distanciaPraia: numero(p.distanciaPraia, 100000), vistaMar: !!p.vistaMar, destaque: !!p.destaque,
    resumo: texto(p.resumo, 300), descricao: lista(p.descricao, 20, 3000), caracteristicas: lista(p.caracteristicas), lazer: lista(p.lazer), imagens,
    fotosIlustrativas: fotosIlustrativas.length ? fotosIlustrativas : undefined,
    ilustrativas: fotosIlustrativas.length > 0 || undefined,
    andar: numero(p.andar, 300) || undefined,
    aceitaFinanciamento: p.aceitaFinanciamento === "sim" || p.aceitaFinanciamento === "nao" ? p.aceitaFinanciamento : undefined,
  };
  const priv: DadosPrivados = {
    status: q.status as DadosPrivados["status"], endereco: texto(q.endereco, 200), complemento: texto(q.complemento, 100), cep: texto(q.cep, 12),
    proprietario: texto(q.proprietario, 120), telefone: texto(q.telefone, 30), email: texto(q.email, 120), chaves: texto(q.chaves, 60),
    chavesObs: texto(q.chavesObs, 200), comissao: texto(q.comissao, 60), exclusividade: !!q.exclusividade,
    exclusividadeAte: /^\d{4}-\d{2}-\d{2}$/.test(texto(q.exclusividadeAte)) ? texto(q.exclusividadeAte) : "",
    captadoEm: /^\d{4}-\d{2}-\d{2}$/.test(texto(q.captadoEm)) ? texto(q.captadoEm) : "", observacoes: texto(q.observacoes, 3000),
    localizacao: coordenada(q.localizacao),
  };
  return { pub, priv };
}
