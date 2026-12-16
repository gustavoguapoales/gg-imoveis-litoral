// Versão pequena (miniatura) de uma foto do R2, para cards e listas. Se não existir, o servidor entrega a original.
export const miniatura = (src: string) => (src.startsWith("/midia/") ? `${src}?m=1` : src);

// Reduz a foto no próprio aparelho antes de enviar (máx. 1600 px, JPEG): ~300 KB por foto.
// Com lado = 640 gera a miniatura (~50 KB) usada nos cards.
export async function reduzirFoto(arquivo: File, lado = 1600, qualidade = 0.82): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, lado / Math.max(bmp.width, bmp.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(bmp.width * escala);
  tela.height = Math.round(bmp.height * escala);
  tela.getContext("2d")!.drawImage(bmp, 0, 0, tela.width, tela.height);
  return new Promise((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error("Falha ao reduzir a foto"))), "image/jpeg", qualidade));
}
