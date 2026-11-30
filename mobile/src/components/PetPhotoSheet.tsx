import { IonActionSheet } from '@ionic/react';

import type { PhotoSource } from '../services/camera';

interface PetPhotoSheetProps {
  isOpen: boolean;
  canRemove: boolean;
  onDismiss: () => void;
  onChoose: (source: PhotoSource) => void;
  onRemove: () => void;
}

/** Janela com as opções da foto: câmera, galeria e remover. */
export default function PetPhotoSheet({
  isOpen,
  canRemove,
  onDismiss,
  onChoose,
  onRemove,
}: PetPhotoSheetProps): React.JSX.Element {
  return (
    <IonActionSheet
      isOpen={isOpen}
      header="Foto do pet"
      onDidDismiss={onDismiss}
      buttons={[
        { text: 'Tirar foto', handler: () => onChoose('camera') },
        { text: 'Escolher da galeria', handler: () => onChoose('gallery') },
        ...(canRemove ? [{ text: 'Remover foto', role: 'destructive', handler: onRemove }] : []),
        { text: 'Cancelar', role: 'cancel' },
      ]}
    />
  );
}
