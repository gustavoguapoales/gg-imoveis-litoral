import Link from "next/link";
import { Logo } from "./Logo";
import { IconeInstagram, IconeWhatsApp } from "./Icones";
import { BotaoAssistente } from "./Chatbot";
import { SITE, linkWhatsApp } from "@/lib/site";
import { GUSTAVO } from "@/data/gustavo";
import { cidades } from "@/data/imoveis";

export function Rodape() {
  return (
    <footer className="bg-tinta text-white/80">
      <div className="container-site grid gap-12 py-16 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div className="max-w-xs">
          <Logo claro />
          <p className="mt-6 text-sm leading-relaxed text-white/70">
            <Link href="/sobre/" className="font-semibold text-white hover:text-[#ffd24d]">{GUSTAVO.nome}</Link>, corretor de imóveis em Santos e na Baixada Santista.
            Compra, venda e aluguel, com vídeo e drone na divulgação.
          </p>
          <p className="rotulo mt-5 text-white/60">{SITE.creci}</p>
          <a href={GUSTAVO.instagramUrl} target="_blank" rel="noopener" className="mt-4 inline-flex items-center gap-2 text-sm text-white hover:text-[#ffd24d]">
            <IconeInstagram /> @{GUSTAVO.instagram}
          </a>
          <a href={GUSTAVO.avaliarGoogle} target="_blank" rel="noopener" className="mt-3 flex items-center gap-2 text-sm text-white hover:text-[#ffd24d]">
            <span aria-hidden="true" className="text-[#ffd24d]">★</span> Avalie meu atendimento no Google
          </a>
        </div>

        <div>
          <p className="rotulo text-latao">Cidades</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            {cidades.map((c) => (
              <li key={c.slug}>
                <Link href={`/${c.slug}/`} className="hover:text-white">
                  Imóveis em {c.nome}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="rotulo text-latao">Navegação</p>
          <ul className="mt-5 space-y-2.5 text-sm">
            <li><Link href="/imoveis/" className="hover:text-white">Todos os imóveis</Link></li>
            <li><Link href="/anunciar/" className="hover:text-white">Anunciar imóvel</Link></li>
            <li><Link href="/avaliacao/" className="hover:text-white">Avaliação gratuita</Link></li>
            <li><Link href="/avise-me/" className="hover:text-white">Avise-me de novos imóveis</Link></li>
            <li><Link href="/simulador/" className="hover:text-white">Simulador de financiamento</Link></li>
            <li><Link href="/drone/" className="hover:text-white">Fotos e vídeos com drone</Link></li>
            <li><Link href="/sobre/" className="hover:text-white">Sobre o Gustavo</Link></li>
            <li><Link href="/#atuacao" className="hover:text-white">Como trabalho</Link></li>
            <li><Link href="/contato/" className="hover:text-white">Contato</Link></li>
            <li><Link href="/creditos/" className="hover:text-white">Créditos das fotos</Link></li>
          </ul>
        </div>

        <div>
          <p className="rotulo text-latao">Atendimento</p>
          <a href={linkWhatsApp()} target="_blank" rel="noopener" className="mt-5 flex items-center gap-2 text-lg text-white hover:text-mar-claro">
            <IconeWhatsApp /> {SITE.whatsappExibicao}
          </a>
          <p className="mt-3 text-sm text-white/60">{SITE.email}</p>
          <p className="mt-1 text-sm text-white/60">{SITE.horario}</p>
          <BotaoAssistente className="mt-4 text-left text-sm text-white underline underline-offset-4 hover:text-[#ffd24d]">Tire suas dúvidas com o assistente do site</BotaoAssistente>
        </div>
      </div>
      <div className="border-t border-white/10">
        {/* pb extra no celular: o botão flutuante do WhatsApp não cobre o texto do rodapé */}
        <div className="container-site flex flex-col gap-2 pb-24 pt-6 text-xs text-white/55 sm:flex-row sm:justify-between sm:pb-6">
          <p>© {new Date().getFullYear()} {SITE.nome} · {GUSTAVO.nome} · {SITE.creci}</p>
          <p>Santos · São Vicente · Praia Grande · Guarujá · Bertioga · Mongaguá · Itanhaém</p>
        </div>
      </div>
    </footer>
  );
}
