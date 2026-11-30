import { useIonActionSheet } from '@ionic/react';

import type { PhotoSource } from '../services/camera';

export interface PhotoSheetOptions {
  canRemove: boolean;
  onChoose: (source: PhotoSource) => void;
  onRemove: () => void;
}

type SheetChoice = PhotoSource | 'remove';

/**
 * Abre a janela "Foto do pet" (câmera, galeria, remover). A escolha só é
 * tratada depois que a janela termina de fechar: abrir a câmera ou a galeria
 * durante a animação de saída fazia o Ionic deixar o app com aria-hidden
 * quando o modal de cadastro fechava logo depois.
 */
export function usePetPhotoSheet(): (options: PhotoSheetOptions) => void {
  const [present] = useIonActionSheet();

  return ({ canRemove, onChoose, onRemove }) => {
    void present({
      header: 'Foto do pet',
      buttons: [
        { text: 'Tirar foto', data: 'camera' },
        { text: 'Escolher da galeria', data: 'gallery' },
        ...(canRemove ? [{ text: 'Remover foto', role: 'destructive', data: 'remove' }] : []),
        { text: 'Cancelar', role: 'cancel' },
      ],
      onDidDismiss: ({ detail }) => {
        const choice = detail.data as SheetChoice | undefined;
        if (choice === 'remove') onRemove();
        else if (choice) onChoose(choice);
      },
    });
  };
}
