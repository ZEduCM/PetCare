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
| Botão "Sair" | Ícone de sair no topo da aba Início |
| Foto do pet (só exibe) | "Adicionar foto" no cadastro; no perfil, tocar na foto para tirar, escolher da galeria ou remover |

A foto é tirada com a câmera ou escolhida na galeria (`@capacitor/camera`),
reduzida no app para no máximo 1024 px (JPEG) e enviada a
`PUT /api/pets/photo`. O server guarda no Supabase Storage: sem
`SUPABASE_URL` e `SUPABASE_SECRET_KEY` no `.env` dele, o app mostra "O envio
de fotos não está configurado." e o resto continua funcionando.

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

No aparelho não existe o proxy do Vite: informe o endereço do PetCare
publicado (HTTPS) em `VITE_API_URL`, por exemplo num `.env.production.local`:

```bash
VITE_API_URL=https://seu-petcare.vercel.app
```

```bash
npm run build
npx cap sync android
npx cap open android        # abre no Android Studio (ou: npx cap run android)
```

No app, o `fetch` passa pelo HTTP nativo do Capacitor (`CapacitorHttp` e
`CapacitorCookies` em `capacitor.config.ts`): não há CORS e o cookie de sessão
fica guardado no Android. Sem `VITE_API_URL`, o app avisa que falta o
endereço. Um servidor `http://` (sem TLS) é bloqueado pelo Android por padrão.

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
