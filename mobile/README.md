# 🐾 PetCare Mobile

Versão mobile do [PetCare](../README.md), feita com Ionic React e Capacitor
(Android). Usa a **mesma API** do PetCare web: mesmo login, mesmos pets e
mesmos compromissos.

## Telas

| PetCare web | PetCare Mobile |
|---|---|
| `/login`, `/cadastro` | Login e Criar conta |
| `/dashboard`: resumo, pets e compromissos | Três abas: **Início** (resumo e próximos compromissos), **Pets** e **Agenda** |
| Modal "Cadastrar novo pet" | Botão `+` na aba Pets |
| `/pets/[petId]` | Perfil do pet (toque no pet) |
| Filtros, ver, concluir, editar e excluir | Filtros no topo da Agenda; toque abre os detalhes, deslizar mostra as ações |
| `/compromissos/novo`, `/compromissos/[id]/editar` | Botão `+` na Agenda e "Editar" |
| Botão "Sair" | Ícone de sair no cabeçalho, igual em todas as telas |
| Foto do pet (só exibe) | "Adicionar foto" no cadastro; no perfil, tocar na foto para tirar, escolher da galeria ou remover |

A foto é tirada com a câmera ou escolhida na galeria (`@capacitor/camera`),
reduzida no app para no máximo 1024 px (JPEG) e enviada a
`PUT /api/pets/photo`. O server guarda no Supabase Storage (veja
[Fotos dos pets](#fotos-dos-pets-supabase-storage)).

## Executar no navegador

O app precisa do PetCare web rodando, porque é ele que serve a API.

```bash
# 1. Na raiz do repositório (veja o README de lá para o .env)
npm run dev                 # API em http://localhost:3000

# 2. Aqui, em mobile/
npm install
npm run dev                 # app em http://localhost:5173
```

O Vite encaminha `/api` para o PetCare, então o cookie de sessão fica na mesma
origem do app. Para usar outro servidor:
`PETCARE_API_URL=https://seu-petcare.vercel.app npm run dev`.

Conta de demonstração: `demo@petcare.com` / `petcare123`.

## Gerar o app Android

No aparelho não existe o proxy do Vite: o endereço do PetCare vai em
`VITE_API_URL`, no `.env.production.local`. Ele fica gravado na build, então,
ao trocar, gere o app de novo (passo 2).

| Onde o app roda | `VITE_API_URL` |
|---|---|
| Emulador | `http://10.0.2.2:3001` (`10.0.2.2` é o computador visto de dentro do emulador) |
| Celular na mesma Wi-Fi do computador | `http://<IP-do-computador>:3001` (o IP aparece em `ip -4 addr`) |
| Celular pelo cabo, se a Wi-Fi isolar os aparelhos (não testado) | `http://localhost:3001`, depois de `adb reverse tcp:3001 tcp:3001` |
| Qualquer lugar | `https://seu-petcare.vercel.app` (PetCare publicado) |

O app aceita `http://`: o `server.cleartext` do `capacitor.config.ts` faz o
`cap sync` liberar esse tráfego no Android. No app, o `fetch` passa pelo HTTP
nativo do Capacitor (`CapacitorHttp` e `CapacitorCookies`): não há CORS e o
cookie de sessão fica guardado no Android. Sem `VITE_API_URL`, o app avisa que
falta o endereço.

### 1. Subir a API (PetCare) em modo desenvolvimento

```bash
cd ..                          # raiz do repositório
npm run dev -- -p 3001
```

Por `http://`, use sempre `npm run dev`. Em produção (`npm start`) o cookie de
sessão vem com `Secure`, o Android não o envia por `http://` e o app volta
para o login logo depois de entrar. O `npm run dev` usa o banco do `.env` da
raiz.

### 2. Gerar o app

```bash
npm run build
npx cap sync android
cd android && ./gradlew assembleDebug && cd ..
```

O APK fica em `android/app/build/outputs/apk/debug/app-debug.apk`.

### 3a. Rodar no emulador

```bash
emulator -list-avds              # nomes dos emuladores (ex.: petcare)
emulator -avd petcare &
adb wait-for-device shell 'while [ "$(getprop sys.boot_completed)" != "1" ]; do sleep 2; done'
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n com.educm.petcare/.MainActivity
```

- A galeria do emulador começa vazia. Para pôr uma foto:
  `adb push foto.jpg /sdcard/Pictures/` e
  `adb shell content call --uri content://media --method scan_volume --arg external_primary`.
- A câmera do emulador mostra uma cena virtual: toque no obturador e no ✓.

### 3b. Rodar no celular

1. No celular (uma vez só): em Configurações > Sobre o telefone, toque 7 vezes
   em "Número da versão". Em Opções do desenvolvedor, ligue "Depuração USB".
2. Ligue o cabo e aceite "Permitir depuração USB". `adb devices` deve mostrar
   o celular como `device` (se aparecer `unauthorized`, aceite na tela dele).
3. Ajuste o `VITE_API_URL` (tabela acima) e refaça o passo 2.
4. Instale e abra. Com o emulador também ligado, indique o aparelho com `-s`:

   ```bash
   adb -s <código-do-celular> install -r android/app/build/outputs/apk/debug/app-debug.apk
   adb -s <código-do-celular> shell am start -n com.educm.petcare/.MainActivity
   ```

Sem cabo, dá para copiar o `app-debug.apk` para o celular e abrir lá
(permitindo instalar de fontes desconhecidas). O app precisa de Android 7.0 ou
mais novo.

Atalhos: `npx cap run android` escolhe o aparelho e faz os passos 2 e 3;
`npx cap open android` abre no Android Studio (botão ▶).

### Modo desenvolvimento (live reload)

Para não gerar e instalar o app a cada mudança: com o live reload, o app no
aparelho carrega as telas do servidor do Vite no computador, e cada arquivo
salvo em `src/` aparece na hora, sem build.

1. API, na raiz do repositório: `npm run dev -- -p 3001`.
2. Vite, aqui em `mobile/` (deixe rodando):

   ```bash
   PETCARE_API_URL=http://localhost:3001 npm run dev
   ```

   O Vite encaminha `/api` para o PetCare (sem a variável, para a porta 3000).
   Não precisa de `VITE_API_URL`.
3. Em outro terminal, também em `mobile/`:

   ```bash
   npm run android:live
   ```

   Escolha o emulador ou o celular (no cabo ou com depuração sem fio). Ele
   gera e instala o app uma vez, liga o `adb reverse` da porta 5173 (por isso
   não depende de IP nem da Wi-Fi) e fica rodando: Ctrl+C para sair.

Mudanças nativas (pasta `android/`, `capacitor.config.ts`, plugin novo)
pedem `npm run android:live` de novo. O app instalado assim só funciona com o
Vite rodando: para voltar ao app que funciona sozinho, refaça o passo 2
(`npm run build` e `npx cap sync android`) e instale de novo.

### Fotos dos pets (Supabase Storage)

O server precisa de `SUPABASE_URL` e `SUPABASE_SECRET_KEY` no `.env` da raiz.
Sem elas, o app mostra "O envio de fotos não está configurado." e o resto
continua funcionando.

1. `SUPABASE_URL`: `https://<project-ref>.supabase.co`. O `<project-ref>` é o
   que vem depois de `postgres.` no usuário do `DATABASE_URI`.
2. `SUPABASE_SECRET_KEY`: painel do Supabase > Project Settings > API Keys >
   Secret keys (`sb_secret_...`; a `service_role` também serve). Cole direto no
   `.env` e nunca no app.
3. Na raiz, rode `npm run db:setup`. Ele cria o bucket público `pet-photos` e a
   coluna `photo_url`, e pode ser repetido sem apagar dados.
4. Reinicie o `npm run dev -- -p 3001`. O app não precisa ser gerado de novo.

Na Vercel, cadastre as mesmas duas variáveis.

### Problemas comuns

| Sintoma | O que fazer |
|---|---|
| Entra e volta para o login | O server está em produção: use `npm run dev` |
| "Não foi possível conectar" | Confira o server na porta 3001, o `VITE_API_URL` e se celular e computador estão na mesma Wi-Fi |
| "O envio de fotos não está configurado." | Veja [Fotos dos pets](#fotos-dos-pets-supabase-storage) |
| A lista de pets dá erro depois de atualizar o código | Rode `npm run db:setup` na raiz (coluna `photo_url`) |
| Ver o console e a rede do app | Com o aparelho no `adb`, abra `chrome://inspect` no Chrome do computador |

## Testes

```bash
npm run lint                # ESLint, tipos dos testes e2e e Prettier
npm run test:unit           # Vitest: formatação, validação, cliente da API
npm run test:e2e            # Playwright (Pixel 7) contra a API real
```

`e2e/api-feedback.spec.ts` demonstra o tratamento das operações com a API:
carregamento no item e no botão, aviso de sucesso, erro por cima da janela com
"Tentar de novo" e a queda de conexão com "Tentar novamente". As requisições
desistem depois de 15 s sem resposta.

Os testes e2e sobem o servidor de teste do PetCare (Next.js com banco PGlite
em memória e dados de demonstração), sem tocar no Supabase. Antes, gere o
build do projeto web, na raiz do repositório: `cd .. && npm run build`. Para
usar outra cópia do PetCare, use `PETCARE_DIR=/caminho/do/PetCare npm run test:e2e`.

## Estrutura

```text
src/
  App.tsx                  # Rotas e redirecionamento quando a sessão acaba
  pages/
    Login.tsx, Register.tsx
    Tabs.tsx               # Abas Início, Pets e Agenda
    Home.tsx               # Resumo e próximos compromissos
    Pets.tsx, PetProfile.tsx
    Agenda.tsx             # Lista com filtros e ações
    AppointmentForm.tsx    # Novo e editar compromisso
    NotFound.tsx
  components/              # Itens de lista, janelas, avisos de erro e carregamento
  hooks/                   # Concluir e excluir compromissos
  services/
    api.ts                 # Cliente da API do PetCare
    store.ts               # Pets e compromissos em memória (como no web)
    session.ts             # Login, logout e sessão expirada
    translate.ts           # Mensagens da API em português
  lib/                     # Formatação e validação dos formulários
  theme/                   # Cores e estilos do PetCare
e2e/                       # Testes Playwright
```
