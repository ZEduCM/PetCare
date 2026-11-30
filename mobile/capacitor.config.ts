import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.educm.petcare',
  appName: 'PetCare',
  webDir: 'dist',
  server: { cleartext: true },
  plugins: {
    // No aparelho, o fetch passa pelo HTTP nativo: sem CORS, e o cookie de
    // sessão do PetCare fica guardado no gerenciador de cookies do Android.
    CapacitorHttp: { enabled: true },
    CapacitorCookies: { enabled: true },
  },
};

export default config;
