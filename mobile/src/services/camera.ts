import { Camera, MediaTypeSelection } from '@capacitor/camera';

import { resizeToJpeg } from '../lib/photo';

export type PhotoSource = 'camera' | 'gallery';

// Códigos de erro do @capacitor/camera 8 (README do plugin, seção Errors).
// 0006: a câmera foi fechada; 0020: a galeria foi fechada sem escolher.
const CANCELED = new Set(['OS-PLUG-CAMR-0006', 'OS-PLUG-CAMR-0020']);
const deniedMessages: Record<string, string> = {
  'OS-PLUG-CAMR-0003': 'Permita o acesso à câmera nas configurações do aparelho.',
  'OS-PLUG-CAMR-0005': 'Permita o acesso às fotos nas configurações do aparelho.',
};

function errorCode(error: unknown): string | undefined {
  return typeof error === 'object' && error !== null && 'code' in error ? String(error.code) : undefined;
}

function wasCanceled(error: unknown): boolean {
  return CANCELED.has(errorCode(error) ?? '') || (error instanceof Error && /cancel/i.test(error.message));
}

async function webPathFrom(source: PhotoSource): Promise<string | undefined> {
  if (source === 'camera') {
    return (await Camera.takePhoto({ quality: 90, webUseInput: true })).webPath;
  }
  const { results } = await Camera.chooseFromGallery({ mediaType: MediaTypeSelection.Photo, webUseInput: true });
  return results[0]?.webPath;
}

/**
 * Abre a câmera ou a galeria e devolve a foto reduzida (data URL JPEG), ou
 * null se a pessoa cancelar.
 */
export async function pickPhoto(source: PhotoSource): Promise<string | null> {
  let webPath: string | undefined;
  try {
    webPath = await webPathFrom(source);
  } catch (error) {
    if (wasCanceled(error)) return null;
    throw new Error(deniedMessages[errorCode(error) ?? ''] ?? 'Não foi possível abrir a câmera ou a galeria.', {
      cause: error,
    });
  }
  return webPath ? resizeToJpeg(webPath) : null;
}
