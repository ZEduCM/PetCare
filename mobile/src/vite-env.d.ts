/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço do PetCare publicado (ex.: https://petcare.vercel.app). Vazio usa o proxy do Vite. */
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
