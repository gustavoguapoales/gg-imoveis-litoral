import { og } from "@/lib/meta";
import type { Metadata } from "next";
import { FormAviseMe } from "@/components/FormAviseMe";
import { IconeCheck } from "@/components/Icones";

export const metadata: Metadata = {
  title: "Avise-me de novos imóveis",
  description: "Diga o que você procura no litoral paulista e receba um aviso quando entrar um imóvel com o seu perfil em Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá ou Itanhaém.",
  alternates: { canonical: "/avise-me/" },
  openGraph: og("Avise-me de novos imóveis", "Diga o que você procura no litoral paulista e receba um aviso quando entrar um imóvel com o seu perfil em Santos, São Vicente, Praia Grande, Guarujá, Bertioga, Mongaguá ou Itanhaém.", "/avise-me/", "/cidades/mongagua-vista-mar.jpg"),
};

export default function PaginaAviseMe() {
  return (
    <div className="container-site grid gap-14 pb-28 pt-32 md:pt-40 lg:grid-cols-[1fr_1.3fr]">
      <div>
        <p className="rotulo text-latao-escuro">Avise-me de novos imóveis</p>
        <h1 className="mt-3 font-display text-5xl leading-tight md:text-6xl">Não achou o imóvel certo ainda?</h1>
        <p className="mt-6 max-w-md text-lg leading-relaxed text-cinza">
          Me conte o que você procura. Quando entrar um imóvel com esse perfil, você fica sabendo antes de muita gente.
        </p>
        <ul className="mt-8 space-y-3 text-sm">
          {["Gratuito e sem compromisso", "Seus dados não aparecem no site", "Cancele quando quiser"].map((t) => (
            <li key={t} className="flex items-center gap-2"><IconeCheck className="text-mar" /> {t}</li>
          ))}
        </ul>
      </div>
      <div className="self-start rounded-sm border border-linha bg-nevoa p-6 md:p-10">
        <FormAviseMe />
      </div>
    </div>
  );
}
