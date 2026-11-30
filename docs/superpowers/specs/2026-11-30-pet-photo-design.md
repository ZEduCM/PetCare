# Foto do pet (app mobile + Supabase Storage)

Data: 2026-11-30. Branch: `feat/pet-photo` (a partir de `feat/mobile-app`).

## Intenção

No app mobile (`mobile/`), a pessoa pode dar ao pet uma foto, tirada com a
câmera ou escolhida na galeria do aparelho, pelo Capacitor. A foto fica
guardada no Storage do Supabase, que é o mesmo projeto do banco que o
PetCare já usa, e aparece no lugar do emoji do pet. O Firebase foi
descartado: desde fevereiro de 2026 o Storage dele exige o plano Blaze, que
pede cartão, e as regras de acesso dele dependem do Firebase Auth, que o
PetCare não usa.

## Objetivos

- No app, a foto é opcional ao cadastrar o pet. No perfil, tocar na foto
  ou no emoji permite tirar uma foto, escolher da galeria ou remover a foto.
- No app e no site, a foto aparece onde hoje aparece o emoji do pet. Sem
  foto, o emoji continua como está.
  - App: lista da aba Pets (`mobile/src/pages/Pets.tsx`) e perfil
    (`mobile/src/pages/PetProfile.tsx`).
  - Site: `src/components/PetCard.tsx` e `src/app/pets/[petId]/page.tsx`.
- Os testes (unitários, de integração e e2e do server e do app) rodam sem
  Supabase e sem internet, como hoje.

## Fora do escopo

- Enviar foto pelo site: ele só mostra a foto.
- Mais de uma foto por pet, recorte ou edição da imagem.
- Editar os outros dados do pet ou excluir pets: a API de pets continua só
  listando e cadastrando.
- iOS: o projeto só tem `android/`.

## O que não pode acontecer

- A chave secreta do Supabase no app ou no bundle do site. Ela só existe no
  server.
- Uma falha no envio da foto impedir o cadastro do pet. O pet é salvo, e a
  pessoa é avisada de que a foto não foi.
- Imagens em base64 gravadas no Postgres do Supabase. O desenvolvimento
  local usa o mesmo banco da produção (o `DATABASE_URI` do README aponta
  para o Supabase), então isso vale também para quem roda `npm run dev`.
  Sem as chaves do Supabase, o envio de foto falha com uma mensagem clara.
  Cada foto inline teria até cerca de 2,7 MB, e a Vercel também limita as
  respostas a 4,5 MB: duas fotos assim derrubariam o `GET /api/pets`
  daquela conta.
- Um usuário trocar ou remover a foto do pet de outro usuário.

## Restrições

- A função da Vercel aceita no máximo 4,5 MB por requisição. O app reduz a
  imagem antes de enviar.
- O `adaptRoute` (`src/main/adapters/next-route-adapter.ts`) só aceita
  corpo JSON, e as rotas recebem o id pela query (`?id=`), não por segmento
  dinâmico. A rota nova segue esse padrão.
- O server tem camadas (entidades, casos de uso com portas em
  `src/usecases/ports`, controllers, repositórios Postgres e factories em
  `src/main/factories`). A foto entra seguindo as mesmas camadas.
- O banco de testes é PGlite (`scripts/test-database.mjs`), que aplica
  `src/database/schema.sql`. Ele não tem o schema `storage` do Supabase.
- O app usa `CapacitorHttp` no aparelho, com o `fetch` passando pelo HTTP
  nativo. O corpo continua sendo JSON, para evitar multipart pelo plugin.
- A vulnerabilidade apontada no Next 16.4.2 é tratada à parte, fora desta
  branch.

## Abordagens consideradas

| | Como funciona | Prós | Contras |
|---|---|---|---|
| **A. Pela API do PetCare (escolhida)** | O app envia a foto em base64 dentro de um JSON a uma rota nova. O server confere a sessão e o dono do pet, valida a imagem, manda ao Storage e grava o link no pet. | Um login só. A chave fica no server. Segue o padrão do projeto. Os testes usam um armazenamento falso. | A foto passa pela Vercel (limite de 4,5 MB), resolvido reduzindo a imagem no app. |
| B. Upload direto do app ao Supabase | O server gera um link de envio assinado, o app manda o arquivo ao Supabase e depois avisa o server. | Sem limite de tamanho e sem tráfego na Vercel. | Três chamadas, o app fala com dois servidores e sobra arquivo perdido se o último passo falhar. |
| ~~C. Imagem no Postgres~~ | Guardar os bytes no banco. | Nenhum serviço novo. | Enche o banco gratuito (500 MB) e não usa o Storage, que foi o pedido. Descartada. |

Escolhida: **A**, pela pessoa dona do projeto.

## Decisões tomadas com a pessoa dona do projeto

- Armazenamento no Supabase Storage, não no Firebase.
- Abordagem A: a foto passa pela API do PetCare.
- Foto opcional no cadastro. No perfil, dá para trocar e remover.
- O site só mostra a foto.
- Bucket público com nomes de arquivo aleatórios. Quem tiver o link vê a
  foto. Foto de pet não é sensível, e isso evita gerar links temporários a
  cada listagem.
- Duas variáveis novas no `.env` e na Vercel: a URL do projeto e a chave
  secreta do Supabase.

## Design

### API

`src/app/api/pets/photo/route.ts`, com as duas rotas autenticadas por
`withAuthentication`:

| Método | Endpoint | Corpo | Resposta |
|---|---|---|---|
| PUT | `/api/pets/photo?id=ID` | `{ "photo": "data:image/jpeg;base64,..." }` | `200` com o pet atualizado |
| DELETE | `/api/pets/photo?id=ID` | (vazio) | `200` com o pet atualizado (sem foto) |

- Um pet que não existe, ou que é de outro usuário, devolve `404` com
  `messages.petNotFound`, como em `findById`.
- A imagem é aceita se for um data URL `image/jpeg`, `image/png` ou
  `image/webp` com até 2 MB depois de decodificado. Fora disso, devolve
  `400` com mensagens novas em `src/messages.ts`, traduzidas no app
  (`mobile/src/services/translate.ts`).
- O README do server ganha as duas linhas na tabela da API.

### Dados

- `schema.sql`:
  `alter table pets add column if not exists photo_url text not null default '';`
  O `npm run db:setup` aplica a mudança no Supabase, e o PGlite também
  aceita a instrução.
- A entidade `Pet` ganha `photoUrl` (texto, `''` quando não há foto). Ela
  entra no `PetJSON` e no `petColumns` e chega ao app (`mobile/src/types.ts`)
  e ao site (`src/types.ts` deriva da entidade).
- O cadastro (`POST /api/pets`) ignora `photoUrl` no corpo. A foto só
  entra pela rota nova.

### Server

- Porta nova `PetPhotoStorage` em `src/usecases/ports`, com
  `save(petId, image) → url` e `remove(url)`.
- Caso de uso novo para trocar ou remover a foto. Ele busca o pet do
  usuário (`404` se não achar), valida a imagem, salva a nova, grava a URL
  no repositório e só então remove a antiga. A remoção da antiga é feita
  "na melhor tentativa": se falhar, registra no log e não derruba a
  requisição.
- `PetRepository` ganha uma operação para gravar a URL da foto, restrita
  ao `user_id`.
- Dois adaptadores da porta:
  - **Supabase:** envia para o bucket `pet-photos` (público), no caminho
    `<petId>/<uuid>.<ext>`, e devolve a URL pública.
  - **Inline:** devolve o próprio data URL, que vai para o banco. Serve
    para os testes e para quem usa um banco local (Postgres no Docker,
    por exemplo).
- Escolha do adaptador, numa factory em `src/main/factories`:
  - Supabase, quando `SUPABASE_URL` e `SUPABASE_SECRET_KEY` existem.
  - Inline, só quando faltam as chaves e `PET_PHOTOS_INLINE=true`. É uma
    escolha explícita: o `scripts/test-server.mjs` e o setup dos testes de
    integração definem essa variável, e o README explica que ela só deve
    ser usada com banco local. O `NODE_ENV` não entra na escolha, porque o
    banco de desenvolvimento é o mesmo da produção.
  - Nos demais casos, inclusive `npm run dev` sem as chaves, a rota
    responde `503` com uma mensagem dizendo que o armazenamento de fotos
    não está configurado. O resto do app continua funcionando.
- O `npm run db:setup` cria o bucket `pet-photos` (público) quando as
  chaves existem e ignora o caso de ele já existir. O `.env.example` e o
  README explicam onde pegar a URL e a chave secreta no painel do Supabase
  e lembram de cadastrá-las na Vercel.

### App (`mobile/`)

- Dependência `@capacitor/camera` 8.x (8.2.7 na data deste documento).
  Depois, `npx cap sync android`. Desde a 8.1, `getPhoto` está obsoleta:
  usar `Camera.takePhoto` e `Camera.chooseFromGallery`. Pelo README do
  plugin, o Android não precisa de permissão nova (só `saveToGallery`, que
  não é usado), e a galeria abre o Photo Picker do sistema.
- A API nova não devolve data URL, e as opções de tamanho e qualidade do
  plugin só valem no aparelho. Por isso o app redimensiona a imagem ele
  mesmo, igual no aparelho e no navegador: carrega o `webPath` do resultado
  num `<img>`, desenha num `<canvas>` com o lado maior de até 1024 px e
  exporta `image/jpeg` com qualidade 0,7. O corpo fica bem abaixo do
  limite. No navegador (`npm run dev` e testes e2e), `webUseInput: true`
  abre o seletor de arquivo comum.
- A escolha entre "Tirar foto", "Escolher da galeria", "Remover foto"
  (só quando há foto) e "Cancelar" usa `IonActionSheet`, igual no cadastro
  e no perfil.
- **Cadastro (`PetFormModal`):** no topo do formulário fica a prévia
  (emoji ou foto) com um botão "Adicionar foto". Ao salvar, o app primeiro
  cria o pet e depois envia a foto. Se o envio da foto falhar, o pet fica
  cadastrado, a janela fecha como hoje e aparece o aviso "Pet cadastrado,
  mas a foto não foi enviada. Tente de novo no perfil."
- **Perfil:** o avatar vira um botão acessível ("Alterar foto de {nome}").
  Enquanto a foto é enviada, ele mostra o estado de carregamento. Erros
  aparecem no `ErrorBanner`, como nas outras telas.
- `api.ts` ganha `setPetPhoto(id, photo)` e `removePetPhoto(id)`. O
  `store.ts` troca o pet atualizado na lista.
- A foto aparece com `alt` "Foto de {nome}". O emoji continua com
  `aria-hidden`.
- Se a câmera ou a galeria for negada ou cancelada, nada acontece.
  Cancelar não é erro. Permissão negada mostra um aviso curto.

### Site

- `PetCard` e a página do pet mostram a foto no mesmo quadrado do emoji
  (cortada com `object-cover`) quando `photoUrl` existe.

## Testes

- **Server, unitários:** entidade (`photoUrl` padrão `''`), validação da
  imagem, caso de uso com armazenamento falso (troca, remoção, `404`,
  remoção da antiga só depois de gravar), controller e escolha do
  adaptador.
- **Server, integração:** repositório com PGlite e HTTP (`PUT` e `DELETE`
  com o adaptador inline, pet de outro usuário dá `404`, imagem inválida
  dá `400`).
- **App, unitários:** métodos novos de `api.ts` e atualização no
  `store.ts`.
- **App, e2e:** no perfil, escolher uma imagem pelo seletor de arquivo e
  ver a foto. Depois, remover e ver o emoji de volta.
- O adaptador Supabase não é testado contra o serviço real nos testes
  automáticos. A verificação manual, com chaves reais, fica registrada na
  entrega.

## Fica a critério de quem implementar

- Usar `@supabase/supabase-js` ou chamadas REST diretas no adaptador
  Supabase. Preferência: o cliente oficial, isolado no adaptador.
- Como o adaptador acha o caminho do arquivo a partir da URL para remover.
- `<img>` ou `next/image` no site. Com `next/image`, é preciso configurar
  `remotePatterns` para o domínio do Supabase.
- Estilos exatos da prévia e do avatar, seguindo `mobile/src/theme` e as
  classes de `src/components/ui.ts`.
- A ordem dos commits, em fatias pequenas e verificadas (AGENTS.md).
