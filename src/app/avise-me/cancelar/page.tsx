import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Cancelar avisos de novos imóveis", robots: { index: false } };

export default async function PaginaCancelar({ searchParams }: PageProps<"/avise-me/cancelar">) {
  const q = await searchParams;
  const t = typeof q.t === "string" && /^[a-f0-9]{32}$/.test(q.t) ? q.t : "";
  return (
    <div className="container-site max-w-xl pb-28 pt-36 md:pt-44">
      <h1 className="font-display text-4xl">Avisos de novos imóveis</h1>
      {q.cancelado ? (
        <p className="mt-5 text-lg text-cinza" role="status">Pronto: você não vai mais receber avisos. Se mudar de ideia, é só se cadastrar de novo.</p>
      ) : q.erro ? (
        <p className="mt-5 text-lg text-cinza" role="alert">Esse cadastro já estava cancelado ou o link não é válido. Se precisar, fale comigo pelo WhatsApp.</p>
      ) : t ? (
        <form method="post" action="/api/avise-me/cancelar/" className="mt-6">
          <input type="hidden" name="t" value={t} />
          <p className="text-lg text-cinza">Quer parar de receber avisos quando entrar um imóvel com o seu perfil?</p>
          <button type="submit" className="mt-6 rounded-full bg-tinta px-7 py-3.5 font-medium text-white hover:bg-mar">Sim, cancelar meus avisos</button>
        </form>
      ) : (
        <p className="mt-5 text-lg text-cinza">Link incompleto. Use o link que você recebeu ao se cadastrar.</p>
      )}
      <Link href="/imoveis/" className="mt-10 inline-block text-mar underline underline-offset-4">Ver imóveis disponíveis</Link>
    </div>
  );
}
