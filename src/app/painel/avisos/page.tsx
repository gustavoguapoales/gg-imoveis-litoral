import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import type { Imovel } from "@/data/imoveis";
import { ambiente } from "@/lib/banco";
import { verificarAcesso } from "@/lib/acesso";
import { type Alerta, descreverInteresse, mensagemCliente } from "@/lib/alertas";
import { linkWhatsDe } from "@/lib/formularios";
import { precoImovel } from "@/lib/site";
import { IconeWhatsApp } from "@/components/Icones";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Avise-me de novos imóveis", robots: { index: false, follow: false } };

type Linha = Alerta & { criado_em: string };
const data = (utc: string) => new Date(utc.replace(" ", "T") + "Z").toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });
const fone = (d: string) => (d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`);

export default async function PaginaAvisos({ searchParams }: PageProps<"/painel/avisos">) {
  if (!(await verificarAcesso(await headers()))) redirect("/painel/");
  const ok = (await searchParams).ok;
  const { DB } = await ambiente();
  const [pend, ativos, cancelados] = await DB.batch([
    DB.prepare(`SELECT a.*, v.ref AS ref_imovel, v.em AS combinou_em, i.publico FROM alertas_avisos v
      JOIN alertas a ON a.id = v.alerta_id JOIN imoveis i ON i.ref = v.ref
      WHERE v.cliente_avisado_em IS NULL AND a.ativo = 1 ORDER BY v.em DESC LIMIT 100`),
    DB.prepare("SELECT * FROM alertas WHERE ativo = 1 ORDER BY criado_em DESC LIMIT 300"),
    DB.prepare("SELECT count(*) AS n FROM alertas WHERE ativo = 0"),
  ]);
  const pendentes = (pend.results as (Linha & { ref_imovel: string; combinou_em: string; publico: string })[])
    .map((p) => ({ ...p, imovel: JSON.parse(p.publico) as Imovel }));
  const lista = ativos.results as Linha[];
  const nCancelados = (cancelados.results[0] as { n: number }).n;

  return (
    <div className="min-h-screen bg-nevoa">
      <div className="bg-tinta text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 md:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/marca/logo-clara.png" alt="GG Imóveis Litoral" className="h-10 w-auto" />
          <span className="hidden border-l border-white/20 pl-4 text-sm font-medium sm:inline">Painel do corretor</span>
          <Link href="/painel/" className="ml-auto rounded-full border border-white/25 px-4 py-2 text-xs font-medium hover:border-white">← Imóveis</Link>
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 py-8 md:px-8">
        <h1 className="font-display text-4xl">Avise-me de novos imóveis</h1>
        <p className="mt-1 text-sm text-cinza">
          Pessoas que pediram para ser avisadas. Quando você publica um imóvel que combina, ele aparece em &quot;Para avisar&quot; e você recebe um e-mail.
          O aviso ao cliente é feito por você (WhatsApp ou e-mail com a mensagem pronta), porque o envio automático para clientes teria custo.
        </p>
        {ok && <p className="mt-4 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-800" role="status">Feito.</p>}

        <section className="mt-8">
          <h2 className="font-display text-2xl">Para avisar ({pendentes.length})</h2>
          {pendentes.length === 0 ? <p className="mt-3 text-sm text-cinza">Nada pendente.</p> : (
            <ul className="mt-4 grid gap-3">
              {pendentes.map((p) => {
                const msg = mensagemCliente(p, p.imovel);
                return (
                  <li key={`${p.id}-${p.ref_imovel}`} className="rounded-lg border border-linha bg-papel p-4">
                    <p className="font-medium">{p.nome} <span className="font-normal text-cinza">– quer {descreverInteresse(p)}</span></p>
                    <p className="mt-1 text-sm">Combina com <strong>{p.ref_imovel}</strong>: {p.imovel.titulo} · {precoImovel(p.imovel)}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {p.whatsapp && <a href={linkWhatsDe(p.whatsapp, msg)} target="_blank" rel="noopener" className="flex items-center gap-1.5 rounded-full bg-whats px-4 py-2 text-sm font-medium text-white"><IconeWhatsApp width={16} height={16} /> Avisar no WhatsApp</a>}
                      {p.email && <a href={`mailto:${p.email}?subject=${encodeURIComponent("Novo imóvel com o seu perfil – GG Imóveis Litoral")}&body=${encodeURIComponent(msg)}`} className="rounded-full border border-tinta/25 px-4 py-2 text-sm font-medium hover:border-tinta">Avisar por e-mail</a>}
                      <form method="post" action="/api/painel/avisos/">
                        <input type="hidden" name="acao" value="avisado" /><input type="hidden" name="id" value={p.id} /><input type="hidden" name="ref" value={p.ref_imovel} />
                        <button type="submit" className="rounded-full px-3 py-2 text-sm text-mar underline">Já avisei</button>
                      </form>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl">Cadastros ativos ({lista.length})</h2>
          {nCancelados > 0 && <p className="mt-1 text-xs text-cinza">{nCancelados} cancelado(s) pela própria pessoa ou por você.</p>}
          {lista.length === 0 ? <p className="mt-3 text-sm text-cinza">Ninguém cadastrado ainda. O formulário fica em /avise-me e nas páginas das cidades.</p> : (
            <div className="mt-4 overflow-x-auto rounded-lg border border-linha bg-papel">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-linha text-xs text-cinza"><tr><th className="px-4 py-2">Desde</th><th className="px-4 py-2">Nome</th><th className="px-4 py-2">Procura</th><th className="px-4 py-2">Contato</th><th /></tr></thead>
                <tbody>
                  {lista.map((a) => (
                    <tr key={a.id} className="border-b border-linha last:border-0 align-top">
                      <td className="px-4 py-3 text-cinza">{data(a.criado_em)}</td>
                      <td className="px-4 py-3 font-medium">{a.nome}</td>
                      <td className="px-4 py-3">{descreverInteresse(a)}</td>
                      <td className="px-4 py-3">
                        {a.whatsapp && <a href={linkWhatsDe(a.whatsapp)} target="_blank" rel="noopener" className="block text-mar underline">{fone(a.whatsapp)}</a>}
                        {a.email && <a href={`mailto:${a.email}`} className="block break-all text-mar underline">{a.email}</a>}
                      </td>
                      <td className="px-4 py-3">
                        <form method="post" action="/api/painel/avisos/">
                          <input type="hidden" name="acao" value="cancelar" /><input type="hidden" name="id" value={a.id} />
                          <button type="submit" className="text-xs text-rose-700 underline">Cancelar</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
