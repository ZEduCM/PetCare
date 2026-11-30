import type { ReactNode } from 'react';

interface PetAvatarProps {
  name: string;
  photoUrl: string;
  emoji: string;
  className: string;
  slot?: string;
  /** Conteúdo por cima do avatar, como o botão de trocar a foto no perfil. */
  children?: ReactNode;
}

/** Foto do pet quando existe; senão, o emoji do tipo. */
export default function PetAvatar({
  name,
  photoUrl,
  emoji,
  className,
  slot,
  children,
}: PetAvatarProps): React.JSX.Element {
  return (
    <div className={`${className} pet-avatar`} slot={slot}>
      {photoUrl ? <img src={photoUrl} alt={`Foto de ${name}`} /> : <span aria-hidden="true">{emoji}</span>}
      {children}
    </div>
  );
}
