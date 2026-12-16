// Funções comuns dos formulários públicos (avise-me e anunciar).
export const texto = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
export const soDigitos = (t: string) => t.replace(/\D/g, "");

// WhatsApp guardado só com DDD + número (sem o 55 do Brasil).
export function normalizarWhats(t: string) {
  let d = soDigitos(t);
  if (d.length >= 12 && d.startsWith("55")) d = d.slice(2);
  return d.length === 10 || d.length === 11 ? d : "";
}
export const linkWhatsDe = (numero: string, mensagem?: string) =>
  `https://wa.me/55${numero}${mensagem ? `?text=${encodeURIComponent(mensagem)}` : ""}`;

export const emailValido = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);

// Limite por IP: até "max" envios por hora para cada tipo de formulário. Devolve true se pode seguir.
export async function dentroDoLimite(DB: D1Database, ip: string, tipo: string, max: number) {
  const r = await DB.prepare("SELECT count(*) AS n FROM envios_site WHERE ip = ? AND tipo = ? AND em > datetime('now', '-1 hour')").bind(ip, tipo).first<{ n: number }>();
  if ((r?.n ?? 0) >= max) return false;
  await DB.prepare("INSERT INTO envios_site (ip, tipo) VALUES (?, ?)").bind(ip, tipo).run();
  return true;
}
