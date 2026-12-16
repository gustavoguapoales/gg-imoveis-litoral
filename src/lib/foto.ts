// Versão pequena (miniatura) de uma foto do R2, para cards e listas. Se não existir, o servidor entrega a original.
export const miniatura = (src: string) => (src.startsWith("/midia/") ? `${src}?m=1` : src);

// Enviado junto com cada foto: o servidor recusa fotos vindas de uma versão antiga do painel (sem marca d'água).
export const MARCA_VERSAO = "gg-1";

// Marca d'água da GG gravada DENTRO da foto (quem salvar ou tirar print leva a marca junto):
// logo pequeno no canto inferior direito + "ggimoveislitoral.com" bem clarinho no meio.
// Mesmo desenho do script usado nas fotos antigas (scripts/fotos/marca-dagua.py).
let logoMarca: Promise<HTMLImageElement> | null = null;
function carregarLogo() {
  logoMarca ??= new Promise((ok, falha) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = () => { logoMarca = null; falha(new Error("Logo da marca d'água não carregou")); };
    img.src = "/marca/logo-clara.png";
  });
  return logoMarca;
}

async function marcaDagua(ctx: CanvasRenderingContext2D, W: number, H: number) {
  const logo = await carregarLogo();
  ctx.save();
  // Texto central, quase transparente.
  const tam = Math.max(14, Math.round(W * 0.045));
  ctx.font = `600 ${tam}px Inter, "Segoe UI", Roboto, Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const d = Math.max(1, Math.round(tam / 18));
  ctx.fillStyle = "rgba(0,0,0,0.16)";
  ctx.fillText("ggimoveislitoral.com", W / 2 + d, H / 2 + d);
  ctx.fillStyle = "rgba(255,255,255,0.31)";
  ctx.fillText("ggimoveislitoral.com", W / 2, H / 2);
  // Logo no canto inferior direito.
  const lw = Math.max(60, Math.round(Math.min(W, H * 1.33) * 0.2));
  const lh = Math.round((logo.height * lw) / logo.width);
  const m = Math.round(Math.min(W, H) * 0.035);
  ctx.globalAlpha = 0.72;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = Math.max(1, Math.round(lw / 60));
  ctx.shadowOffsetX = ctx.shadowOffsetY = Math.max(1, Math.round(lw / 150));
  ctx.drawImage(logo, W - lw - m, H - lh - m, lw, lh);
  ctx.restore();
}

// Reduz a foto no próprio aparelho antes de enviar (máx. 1600 px, JPEG): ~300 KB por foto, já com a marca d'água.
// Com lado = 640 gera a miniatura (~50 KB) usada nos cards.
export async function reduzirFoto(arquivo: File, lado = 1600, qualidade = 0.82, marca = true): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(bmp.width * escala);
  tela.height = Math.round(bmp.height * escala);
  const ctx = tela.getContext("2d")!;
  ctx.drawImage(bmp, 0, 0, tela.width, tela.height);
  if (marca) await marcaDagua(ctx, tela.width, tela.height);
  return new Promise((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error("Falha ao reduzir a foto"))), "image/jpeg", qualidade));
}
