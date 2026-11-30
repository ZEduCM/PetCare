// Fotos dos pets: o app reduz a imagem antes de enviar, igual no aparelho e no
// navegador. O plugin de câmera só redimensiona no aparelho e não devolve
// data URL, então o canvas faz esse trabalho.

export const MAX_PHOTO_SIDE = 1024;
export const PHOTO_QUALITY = 0.7;

/** Tamanho com o lado maior limitado a maxSide, mantendo a proporção. */
export function scaledSize(width: number, height: number, maxSide = MAX_PHOTO_SIDE): { width: number; height: number } {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Não foi possível abrir a imagem.'));
    image.src = src;
  });
}

/** Desenha a imagem num canvas reduzido e devolve um data URL JPEG. */
export async function resizeToJpeg(src: string, maxSide = MAX_PHOTO_SIDE, quality = PHOTO_QUALITY): Promise<string> {
  const image = await loadImage(src);
  const { width, height } = scaledSize(image.naturalWidth, image.naturalHeight, maxSide);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Não foi possível abrir a imagem.');

  // JPEG não tem transparência: sem o fundo branco, um PNG transparente
  // ficaria com fundo preto.
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, width, height);
  context.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', quality);
}
