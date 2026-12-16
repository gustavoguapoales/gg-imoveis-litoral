import type { Metadata } from "next";
import Link from "next/link";
import { tokenValido } from "@/lib/acesso";

// Página do link enviado por e-mail: escolher a senha nova do painel.
export const metadata: Metadata = {
  title: "Trocar senha do painel",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};
export const dynamic = "force-dynamic";

const ERROS: Record<string, string> = {
  curta: "A senha precisa ter pelo menos 10 caracteres.",
  diferentes: "As duas senhas não são iguais. Digite de novo.",
  link: "Este link já foi usado ou passou de 30 minutos. Peça um novo abaixo.",
  limite: "Já enviamos 3 links na última hora. Espere um pouco e tente de novo.",
  email: "Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.",
};

const caixa = "w-full max-w-md rounded-lg border border-linha bg-papel p-8 shadow-[0_30px_60px_-30px_rgba(4,34,43,0.35)]";
const campo = "rounded-sm border border-linha bg-papel px-4 py-3 outline-none focus:border-mar";
const botao = "rounded-full bg-tinta py-3.5 font-medium text-white hover:bg-mar";

function PedirLink() {
  return (
    <form method="post" action="/api/painel/esqueci/" className="mt-6">
      <button className={`${botao} w-full`}>Enviar link para o meu e-mail</button>
    </form>
  );
}

export default async function NovaSenha({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const q = await searchParams;
  const t = String(q.t ?? "");
  const erro = ERROS[String(q.erro ?? "")];
  const valido = await tokenValido(t);

  return (
    <div className="grid min-h-screen place-items-center bg-nevoa px-4 py-10">
      <div className={caixa}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/marca/logo.png" alt="GG Imóveis Litoral" className="h-16 w-auto" />
        <h1 className="mt-6 font-display text-3xl">{valido ? "Escolha a senha nova" : "Trocar a senha"}</h1>

        {q.enviado ? (
          <p className="mt-4 leading-relaxed" role="status">
            Pronto! Enviamos um link para o <strong>e-mail do corretor</strong>. Abra o e-mail e toque no link em até 30 minutos.
            Se não aparecer, olhe também a pasta de spam.
          </p>
        ) : valido ? (
          <form method="post" action="/api/painel/nova-senha/" className="mt-6 grid gap-4">
            <input type="hidden" name="t" value={t} />
            <label className="grid gap-2 text-sm">
              Senha nova (mínimo 10 caracteres)
              <input name="senha" type="password" required minLength={10} maxLength={200} autoFocus autoComplete="new-password" className={campo} />
            </label>
            <label className="grid gap-2 text-sm">
              Repita a senha nova
              <input name="repetir" type="password" required minLength={10} maxLength={200} autoComplete="new-password" className={campo} />
            </label>
            {erro && <p className="text-sm text-rose-700" role="alert">{erro}</p>}
            <button className={botao}>Salvar senha nova</button>
            <p className="text-xs text-cinza">Ao salvar, todos os aparelhos conectados ao painel serão desconectados e você entra de novo com a senha nova.</p>
          </form>
        ) : (
          <>
            {erro ? <p className="mt-4 text-sm text-rose-700" role="alert">{erro}</p>
              : t ? <p className="mt-4 text-sm text-rose-700" role="alert">{ERROS.link}</p>
              : <p className="mt-4 leading-relaxed text-cinza">Vamos mandar um link para o e-mail do corretor. Por esse link você escolhe a senha nova.</p>}
            <PedirLink />
          </>
        )}
        <Link href="/painel/" className="mt-6 inline-block text-sm text-mar underline">Voltar para o painel</Link>
      </div>
    </div>
  );
}
