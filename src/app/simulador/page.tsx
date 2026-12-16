import { og } from "@/lib/meta";
import type { Metadata } from "next";
import Link from "next/link";
import { Simulador } from "@/components/Simulador";
import { ambiente } from "@/lib/banco";
import { NO_SITE } from "@/data/privado-demo";
import type { Imovel } from "@/data/imoveis";
import { REF_RE } from "@/lib/referencia";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Simulador de financiamento imobiliário",
  description: "Simule a parcela do financiamento do seu imóvel no litoral paulista: valor financiado, parcela mensal e total pago nas tabelas Price e SAC.",
  alternates: { canonical: "/simulador/" },
  openGraph: og("Simulador de financiamento imobiliário", "Simule a parcela do financiamento do seu imóvel no litoral paulista: valor financiado, parcela mensal e total pago nas tabelas Price e SAC.", "/simulador/", "/cidades/praia-grande-predios.jpg"),
};

export default async function PaginaSimulador({ searchParams }: PageProps<"/simulador">) {
  const q = await searchParams;
  // Quando vem de um anúncio, usa o valor e o título do próprio imóvel (do banco, não do link).
  let imovel: Imovel | null = null;
  if (typeof q.ref === "string" && REF_RE.test(q.ref)) {
    const { DB } = await ambiente();
    const l = await DB.prepare(`SELECT publico FROM imoveis WHERE ref = ? AND status IN (${NO_SITE.map(() => "?").join(",")})`).bind(q.ref, ...NO_SITE).first<{ publico: string }>();
    if (l) imovel = JSON.parse(l.publico) as Imovel;
  }
  const valor = imovel?.finalidade === "venda" ? imovel.preco : Number(typeof q.valor === "string" ? q.valor : "") || undefined;

  return (
    <div className="container-site pb-28 pt-32 md:pt-40">
      <p className="rotulo text-latao-escuro">Simulador de financiamento</p>
      <h1 className="mt-3 font-display text-5xl leading-tight md:text-6xl">Quanto fica a parcela?</h1>
      <p className="mt-4 max-w-2xl text-lg text-cinza">
        Coloque o valor do imóvel, a entrada, o prazo e a taxa de juros. O resultado muda na hora.
      </p>
      {imovel && (
        <p className="mt-4 text-sm">
          Simulando o imóvel <Link href={`/imoveis/${imovel.slug}/`} className="text-mar underline underline-offset-4">Ref {imovel.ref} · {imovel.titulo}</Link>
        </p>
      )}
      <div className="mt-10">
        <Simulador valorInicial={valor} refImovel={imovel?.ref} tituloImovel={imovel?.titulo} />
      </div>
    </div>
  );
}
