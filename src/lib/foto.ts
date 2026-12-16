// Reduz a foto no próprio aparelho antes de enviar (máx. 1600 px, JPEG): ~300 KB por foto.
export async function reduzirFoto(arquivo: File): Promise<Blob> {
  const bmp = await createImageBitmap(arquivo);
  const escala = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
  const tela = document.createElement("canvas");
  tela.width = Math.round(bmp.width * escala);
  tela.height = Math.round(bmp.height * escala);
  tela.getContext("2d")!.drawImage(bmp, 0, 0, tela.width, tela.height);
  return new Promise((ok, falha) => tela.toBlob((b) => (b ? ok(b) : falha(new Error("Falha ao reduzir a foto"))), "image/jpeg", 0.82));
}
