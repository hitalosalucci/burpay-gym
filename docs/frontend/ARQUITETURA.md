# Arquitetura do frontend · Burpay Gym

> *Menos planilha, mais burpee.*

Este documento junta as decisões dos [ADRs](../adr/README.md) num desenho só: pastas, caminho de uma requisição, caminho dos dados, rotas por perfil e as fases de desenvolvimento. Quando algo aqui divergir de um ADR aceito, vale o ADR.

**Fase atual:** frontend com dados simulados (mocks) por academia. O backend em Node + TypeScript entra na fase 2, trocando os mocks recurso por recurso.

---

## 1. Stack em uma tabela

| Camada | Escolha | ADR |
|---|---|---|
| Repositório | Monorepo pnpm + Turborepo: `frontend/`, `backend/`, `shared/` | [0002](../adr/0002-monorepo-frontend-backend-shared.md) |
| Framework | Next.js 16 (App Router) + React 19 + TypeScript estrito | [0003](../adr/0003-nextjs-app-unico-por-permissao.md) |
| Multi-academia | Subdomínio ou caminho por academia, resolvido no `proxy.ts`; conta por academia | [0004](../adr/0004-endereco-e-conta-por-academia.md) |
| PWA | Serwist (`@serwist/turbopack`), manifest e ícones por academia | [0005](../adr/0005-pwa-serwist-manifest-por-academia.md) |
| Marca | `@burpay/tokens`: tokens do DS → CSS + `calcularMarca()` no servidor | [0006](../adr/0006-marca-em-tempo-de-execucao.md) |
| Estilo | Tailwind CSS v4 com `@theme inline` ligado às variáveis | [0007](../adr/0007-estilo-tailwind-v4.md) |
| Componentes | `@burpay/ui` sobre Base UI (inclui Drawer e OTPField) | [0008](../adr/0008-componentes-base-ui.md) |
| Catálogo | Storybook 10 (`@storybook/nextjs-vite`) com seletor de academia | [0009](../adr/0009-storybook-catalogo.md) |
| Movimento | CSS; `motion/react` só em 3 lugares | [0010](../adr/0010-movimento-css-e-motion.md) |
| Marca em movimento | Abertura, entrada, transição e carregando por academia em `@burpay/ui` (`src/marca/`) | [0023](../adr/0023-abertura-entrada-transicoes-por-academia.md) |
| Dados | Serviços por recurso com adaptador `mock` ou `http` | [0011](../adr/0011-dados-adaptador-mock-ou-http.md) |
| Contratos | `@burpay/contracts` em Zod 4 + regras de negócio puras | [0012](../adr/0012-contratos-zod-compartilhados.md) |
| Estado | TanStack Query v5 (dados) + `nuqs` (estado na URL) | [0013](../adr/0013-estado-tanstack-query-e-url.md) |
| Acesso | Sessão simulada, `pode(sessao, permissao)`, barra de desenvolvimento | [0014](../adr/0014-sessao-simulada-e-permissoes.md) |
| Testes | Vitest 4, Testing Library, Storybook test, Playwright (iPhone/WebKit) | [0015](../adr/0015-testes.md) |
| Qualidade | ESLint 9 (config plana) + Prettier + husky/lint-staged | [0016](../adr/0016-lint-eslint-prettier.md) |
| Hospedagem | **Em aberto** | [0017](../adr/0017-hospedagem-e-dominios.md) |
| Formulários, datas, pagamento | RHF + Zod, date-fns 4 + fuso SP, Bricks do Mercado Pago na fase 2 | [0018](../adr/0018-formularios-datas-dinheiro-pagamento.md) (proposto) |
| Navegadores e metas | iOS 16.4+, WCAG 2.2 AA, LCP < 2,5 s, pt-BR | [0019](../adr/0019-navegadores-acessibilidade-desempenho.md) (proposto) |

---

## 2. Pastas

```
burpay-gym/
├─ CLAUDE.md                              guia para o Claude Code
├─ package.json  pnpm-workspace.yaml  turbo.json  tsconfig.base.json  .nvmrc
├─ eslint.config.mjs  .prettierrc  .editorconfig
├─ .claude/  settings.json · skills/ (tela, adr, sync-design)
├─ .mcp.json                              next-devtools e playwright
├─ docs/
│  ├─ COMECAR.md                          roteiro de sessões por fase
│  ├─ adr/                                decisões (uma por arquivo)
│  ├─ design/                             cópia do protótipo e do Design System
│  ├─ produto/PRD.md                      cópia do PRD
│  └─ frontend/ARQUITETURA.md             este arquivo
├─ shared/
│  └─ contracts/                          @burpay/contracts
│     └─ src/  comum · erros · academia · pessoa · permissoes · aula · checkin
│              fila · plano · pagamento · aviso · treino · regras/
├─ backend/                               fase 2 (README apenas)
└─ frontend/
   ├─ packages/
   │  ├─ tokens/                          @burpay/tokens
   │  │  ├─ tokens.json                   cópia do Design System
   │  │  ├─ scripts/gerar.ts              → dist/tokens.css, dist/tokens.ts
   │  │  └─ src/  marca.ts · contraste.ts
   │  ├─ ui/                              @burpay/ui
   │  │  └─ src/
   │  │     ├─ button/ class-card/ day-picker/ week-strip/ avatar-stack/
   │  │     ├─ attendees-sheet/ sheet/ segmented/ toggle/ field/ otp/ …
   │  │     ├─ icones/                    SVGs do protótipo como componentes
   │  │     ├─ formatos/                  formatarHora, formatarReais, rotuloDoDia…
   │  │     └─ cn.ts
   │  └─ mocks/                           @burpay/mocks
   │     └─ src/
   │        ├─ academias/ usina-box/ academia-mare/ forja-barbell/
   │        │     (endereço, marca, regras, aulas, pessoas, planos, avisos, ícones)
   │        ├─ plataforma/                super-admin, cobrança SaaS
   │        └─ relogio.ts                 agora() simulado: qua 09/12/2026 16:50
   └─ apps/
      └─ web/                             @burpay/web
         ├─ .storybook/
         ├─ e2e/                          Playwright
         └─ src/
            ├─ proxy.ts                   resolve academia, sessão e redirecionamentos
            ├─ app/
            │  ├─ (plataforma)/           burpay.app: busca do box
            │  ├─ [academia]/
            │  │  ├─ layout.tsx           <html> com marca, tema e cantos
            │  │  ├─ manifest.webmanifest/route.ts
            │  │  ├─ (publico)/  (aluno)/  (equipe)/  (gestao)/
            │  ├─ admin/                  super-admin
            │  └─ api/dev/sessao/         só com sessão mock
            ├─ data/                      serviços, adaptadores, hooks, chaves
            ├─ features/                  blocos de tela por domínio (agenda/, checkin/, painel/…)
            ├─ dev/                       barra de desenvolvimento
            ├─ sw/                        service worker (Serwist)
            └─ styles/global.css          Tailwind + tokens
```

**Quem importa quem:** `apps → packages → shared`. Nunca o contrário. `shared` não conhece `frontend` nem `backend`.

---

## 3. Endereços

| O aluno abre | Acontece |
|---|---|
| `usinabox.burpay.app` | Usina Box (modo subdomínio) |
| `burpay.app/mare` | Academia Maré (modo caminho) |
| `burpay.app/c/USINA` | redireciona para o endereço da Usina |
| `burpay.app` | busca do box por código ou nome (sem QR code) |
| `admin.burpay.app` | super-admin |

- O modo de cada academia é escolhido no super-admin. Endereço no modo "errado" redireciona (308) para o certo.
- **Conta por academia:** o mesmo e-mail pode ter contas separadas em boxes diferentes. Não há troca de box dentro do app.
- Em desenvolvimento: `usinabox.localhost:3000`, `localhost:3000/mare`, `admin.localhost:3000`.

---

## 4. Caminho de uma requisição

```mermaid
flowchart TD
  A[Navegador / PWA instalado] --> B[proxy.ts]
  B -->|host ou 1º trecho do caminho| C{Academia existe?}
  C -- não --> N[Busca do box / Box não encontrado]
  C -- modo errado --> R[308 para o endereço canônico]
  C -- sim --> S{Área privada e sem sessão?}
  S -- sim --> E[/entrar da mesma academia/]
  S -- não --> L["app/[academia]/layout.tsx<br/>calcularMarca → &lt;html data-theme data-corners style&gt;<br/>manifest, ícones, fontes"]
  L --> G["Layout do grupo<br/>(aluno) (equipe) (gestao)<br/>pode(sessao, permissão de entrada)?"]
  G -- não --> X[Sem acesso]
  G -- sim --> P["Página (Server Component)<br/>dados estáveis: regras, planos, modalidades"]
  P --> CC["Blocos interativos (Client Components)<br/>agenda, check-in, fila, formulários"]
```

---

## 5. Caminho dos dados

```mermaid
flowchart LR
  T[Tela / bloco] --> H["Hook<br/>useAulasDoDia()"]
  H --> Q[TanStack Query<br/>cache · otimista · offline]
  Q --> SV[AulasService]
  SV -->|config: mock| M["aulas.mock.ts<br/>fixtures + store local<br/>+ relógio + regras puras"]
  SV -->|config: http · fase 2| HT["aulas.http.ts<br/>cliente.ts → API"]
  M --> Z[[@burpay/contracts<br/>schemas Zod + regras]]
  HT --> Z
  API[(Backend Node · fase 2)] --> Z
  HT --> API
```

- Estado de tela (dia, filtro, folha aberta) fica na URL via `nuqs`, com o nome do parâmetro em inglês (`lib/url/parametros.ts`, ADR 0020). O gesto de voltar fecha a folha.
- Mutações (check-in, cancelar, fila) são otimistas e voltam atrás se o servidor recusar.
- Offline: cache persistido em IndexedDB; mutações pausadas são enviadas quando a conexão volta.

---

## 6. Mapa de rotas

Rotas internas de `app/[academia]`, em inglês ([ADR 0020](../adr/0020-rotas-em-ingles.md)); os endereços antigos, em português, redirecionam com 308. O endereço visível ganha o prefixo `/<slug>` no modo caminho. A coluna "Protótipo" aponta a tela do canvas do Claude Design.

**Barra de abas.** No celular, a barra das áreas do aluno e da equipe fica no layout do grupo (`NavegacaoDoAluno`, `NavegacaoDaEquipe`), não dentro da tela. Ela continua parada entre as telas e, nas telas internas, destaca a aba de origem. Some só em fluxos focados (confirmar e limite da aula, ficha em execução, resultado, conquista, trocar e cancelar plano, chamada, cadastro no balcão) e, no toque, enquanto o teclado está aberto. Rota nova entra no mapa de `features/aluno/navegacao.ts` ou de `features/equipe/casca.tsx`, com teste. A gestão usa a própria casca (barra no celular, lateral a partir de `lg`).

**Gestos.** Na agenda, deslizar o dedo para o lado troca de dia (`useDeslizeHorizontal` em `lib/gestos.ts`). A folha da aula fecha arrastando para baixo. No app instalado no iPhone, arrastar da borda esquerda volta (`GestoDeVoltar`), usando o botão marcado com `data-voltar`.

### Público (sem sessão)

| Rota | Tela | Protótipo |
|---|---|---|
| `/welcome` | Abertura do box (sem sessão, `/` redireciona para cá) | `aluno/acesso/Abertura` |
| `/sign-in` | Entrar com código | `aluno/acesso/Entrar` |
| `/invite/[code]` | Convite com dados preenchidos | `aluno/acesso/Convite` |
| `/sign-up/account` | Criar conta e confirmar celular | `aluno/acesso/Conta` |
| `/sign-up/details` | Dados e perguntas da academia | `aluno/acesso/Dados` |
| `/sign-up/health` | Saúde e termos | `aluno/acesso/Saude` |
| `/sign-up/goal` | Meta semanal | `aluno/Meta` |
| `/sign-up/plan` | Escolher plano | `aluno/acesso/Planos` |
| `/sign-up/payment` | Pagamento do plano | `aluno/acesso/Pagamento` |
| `/sign-up/notifications` | Pedir permissão de notificações | `aluno/acesso/Notificacoes` |
| `/install` | Instalar na tela de início | `aluno/acesso/Instalar` |

No domínio principal, `(plataforma)/page.tsx` é a busca do box (`aluno/Encontre`).

### Aluno · `(aluno)` · permissão `agenda:ver`

| Rota | Tela | Protótipo |
|---|---|---|
| `/` | Início (WOD ou ficha, conforme o tipo de academia) | `aluno/Home`, `aluno/HomeMare` |
| `/schedule?day&modality&class&sheet` | Agenda com faixa de dias, cards, folha da aula e quem vai | `aluno/Agenda` |
| `/classes/[id]` | Detalhe da aula (link direto; mesmo conteúdo da folha) | `aluno/aula/Aula` |
| `/classes/[id]/confirm` | Confirmação obrigatória na véspera | `aluno/aula/Lembrete` |
| `/classes/[id]/limit` | Limite do plano e aula avulsa | `aluno/aula/Limite` |
| `/workout` | Treino do dia | `aluno/Treino` |
| `/workout/program` | Ficha em execução | `aluno/treino/Ficha` |
| `/workout/result/[classId]` | Registrar resultado | `aluno/treino/Resultado` |
| `/progress` | Evolução | `aluno/Evolucao` |
| `/progress/records` | Recordes pessoais | `aluno/treino/Recordes` |
| `/progress/achievements/[id]` | Conquista | `aluno/treino/Conquista` |
| `/plan` | Meu plano e pagamentos | `aluno/Plano` |
| `/plan/change` | Subir de plano | `aluno/conta/Upgrade` |
| `/plan/cancel` | Cancelar recorrência | `aluno/conta/Cancelar` |
| `/notices` | Central de avisos | `aluno/avisos/Central` |
| `/notices/[id]` | Aviso obrigatório | `aluno/avisos/Modal` |
| `/events` · `/events/[id]` | Eventos e inscrição | `aluno/avisos/Eventos`, `Evento` |
| `/account` | Conta | `aluno/conta/Conta` |
| `/account/preferences` | Notificações | `aluno/conta/Preferencias` |
| `/account/profile` | Trocar de perfil (só com mais de um perfil) | `aluno/conta/Trocar` (a revisar) |

O antigo `aluno/Checkin` ("Check-in feito") passa a ser o estado de sucesso da folha da aula. Os estados de sistema (`aluno/conta/Estados`: sem internet, dia vazio, sem acesso) são componentes, não rotas.

### Equipe · `(equipe)`

| Rota | Permissão | Tela | Protótipo |
|---|---|---|---|
| `/coach` | `chamada:marcar` | Hoje do professor | `professor/Hoje` |
| `/coach/schedule` | `chamada:marcar` | Agenda do professor e aula extra | `professor/Extra` |
| `/coach/classes/[id]` | `chamada:marcar` | Lista da aula com encaixe | `professor/Lista` |
| `/coach/classes/[id]/attendance` | `chamada:marcar` | Chamada (modo presença por chamada) | `professor/Chamada` |
| `/coach/wod` | `wod:editar` | Montar WOD | `professor/Wod` |
| `/coach/students` · `/[id]` | `alunos:ver` | Alunos e perfil do aluno | `professor/Alunos`, `Aluno` |
| `/coach/students/[id]/program` | `wod:editar` | Editor de ficha | `professor/Ficha` |
| `/front-desk` | `checkin:encaixar` | Hoje no balcão | `recepcao/Hoje` |
| `/front-desk/sign-up` | `alunos:editar` | Cadastro rápido e convite | `recepcao/Cadastro` |
| `/front-desk/payment` | `pagamentos:baixar` | Baixa manual de pagamento | `recepcao/Baixa` |

### Gestão · `(gestao)` · dono, responsivo

| Rota | Permissão | Tela | Protótipo |
|---|---|---|---|
| `/dashboard` | `financeiro:ver` | Painel (celular e desktop) | `dono/Painel`, `desktop/Painel` |
| `/dashboard/schedule` | `regras:editar` | Agenda e exceções | `desktop/Agenda` |
| `/dashboard/students` | `alunos:ver` | Alunos | `desktop/Alunos` |
| `/dashboard/notices` · `/novo` | `avisos:publicar` | Avisos e métricas; novo aviso | `desktop/Avisos`, `dono/Aviso` |
| `/dashboard/events` | `eventos:gerenciar` | Eventos | `desktop/Eventos` |
| `/dashboard/finance` | `financeiro:ver` | Financeiro | `desktop/Financeiro` |
| `/dashboard/plans` | `regras:editar` | Planos | `desktop/Planos` |
| `/dashboard/rules` | `regras:editar` | Regras (check-in abre, quem vai, fila…) | `desktop/Regras` |
| `/dashboard/sign-up-form` | `regras:editar` | Formulário de cadastro | `desktop/Formulario` |
| `/dashboard/team` | `equipe:gerenciar` | Equipe e permissões | `desktop/Equipe` |
| `/dashboard/brand` | `marca:editar` | Editor de marca com prévia | `desktop/Marca` |
| `/dashboard/locations` | `equipe:gerenciar` | Unidades | `desktop/Unidades` |

### Super-admin · `app/admin` · `academias:gerenciar`

| Rota | Tela | Protótipo |
|---|---|---|
| `/admin` | Academias | `admin/Academias` |
| `/admin/gyms/new` | Nova academia (inclui modo de endereço e código) | `admin/Nova` |
| `/admin/billing` | Cobrança SaaS | `admin/Cobranca` |
| `/admin/health` | Suporte e saúde | `admin/Saude` |

---

## 7. Academias e pessoas de exemplo

| Academia | Endereço | Tema | Particularidade |
|---|---|---|---|
| **Usina Box** (`usinabox`, código `USINA`) | subdomínio | escuro, lima `#C8F03C` | box de CrossFit; check-in abre 24 h antes; fotos de quem vai |
| **Academia Maré** (`mare`, código `MARE`) | caminho | claro, laranja `#FF6A13`, cantos arredondados | academia; ficha no lugar do WOD; só o número de quem vai |
| **Forja Barbell Club** (`forja`, código `FORJA`) | subdomínio | escuro, vermelho `#DF312E` (o `#E0322F` do protótipo dá 4,49:1 com texto branco), cantos suaves | agenda livre de 7 dias; presença por chamada |
| **Box Prata** (`boxprata`, código `PRATA`) | subdomínio | escuro, vermelho `#E01B24` e prata `#C7CCD3`, cantos suaves | logo oficial da fênix batendo asas na abertura, entrada com fogo, comemoração do check-in e carregando com o símbolo (ADR 0023); identidade em `docs/marcas/box-prata/` |

Cada academia tem, nas fixtures:

- um aluno com sequência e check-ins;
- um aluno na 1ª aula;
- um professor;
- uma recepção;
- um dono.

A plataforma tem um super-admin. "Agora" começa em **quarta, 09/12/2026, 16:50** (America/Sao_Paulo).

---

## 8. Barra de desenvolvimento

Só com `NEXT_PUBLIC_BARRA_DEV=1`. Botão flutuante no canto, fora do fluxo das telas.

- **Pessoa:** troca a conta logada e, com ela, o perfil.
- **Academia:** vai para outra academia de exemplo (outro endereço).
- **Relógio:** avança horas e dias; volta para o "agora" padrão.
- **Falhas:** próximo check-in falha, sem internet, pagamento recusado, servidor lento.
- **Zerar dados simulados.**

Estados alternativos de tela **não** ganham botão na tela. Ficam aqui ou no Storybook.

---

## 9. Variáveis de ambiente

| Variável | Padrão em dev | Para quê |
|---|---|---|
| `NEXT_PUBLIC_DOMINIO_RAIZ` | `localhost:3000` | domínio principal (`burpay.app` em produção) |
| `NEXT_PUBLIC_DADOS_<RECURSO>` | `mock` | fonte de cada recurso: `mock` ou `http` |
| `NEXT_PUBLIC_API_URL` | vazio | base da API na fase 2 |
| `NEXT_PUBLIC_BARRA_DEV` | `1` | liga a barra de desenvolvimento |
| `SESSAO_SEGREDO_DEV` | qualquer texto | assina o cookie da sessão simulada |
| `PERMITIR_MOCK_EM_PRODUCAO` | ausente | só para prévias com mocks em build de produção |

---

## 10. Comandos

| Comando | O que faz |
|---|---|
| `pnpm i` | instala tudo |
| `pnpm dev` | app em `localhost:3000` (sem service worker) |
| `pnpm storybook` | catálogo em `localhost:6006` |
| `pnpm build && pnpm start` | build de produção (com PWA) |
| `pnpm test` | Vitest em todos os pacotes |
| `pnpm storybook:test` | histórias como testes, com acessibilidade |
| `pnpm e2e` | Playwright (iPhone/WebKit, Android, desktop) |
| `pnpm lint` · `pnpm format:check` · `pnpm typecheck` | qualidade |
| `pnpm --filter @burpay/tokens gerar` | regenera CSS e tipos a partir do `tokens.json` |

---

## 11. Fases de desenvolvimento

1. **Fundação**
   - monorepo, Next.js, Tailwind e tokens;
   - Storybook, ESLint, Prettier, Vitest e Playwright;
   - `proxy.ts` com as três academias;
   - root layout com marca;
   - barra de desenvolvimento;
   - CI.
2. **Design System em código**
   - os 23 componentes de `@burpay/ui` com histórias e testes;
   - ícones;
   - formatos.
3. **Aluno: acesso e agenda**
   - busca do box, abertura, entrar e cadastro;
   - início e agenda completa: dias, cards, folha, quem vai, fila, avisar, desfazer;
   - limite do plano e Pix simulado;
   - PWA instalável.
4. **Aluno: treino, evolução, plano, avisos e conta.**
5. **Equipe:** professor e recepção.
6. **Gestão:** painel do dono (celular e desktop), incluindo regras e marca com prévia ao vivo.
7. **Super-admin:** academias, nova academia com modo de endereço, cobrança e saúde.
8. **Backend (fase 2):** um recurso por vez, de mock para HTTP, seguindo o checklist abaixo.

### Checklist para trocar um recurso de mock para API

- [ ] Endpoint do backend segue o schema de `@burpay/contracts`.
- [ ] `<recurso>.http.ts` escrito com `data/http/cliente.ts`.
- [ ] Suíte de contrato passa nas duas implementações.
- [ ] `NEXT_PUBLIC_DADOS_<RECURSO>=http` ligado na prévia; E2E verde.
- [ ] Ligado em produção. Fixtures mantidas para Storybook e testes.

---

## 12. Referências de design

Cópias no repositório, que valem para o código:

- [`docs/design/README.md`](../design/README.md): índice das telas, com a rota de cada uma, e como ler os `.dc.html`;
- `docs/design/prototipo/`: canvas de fluxos e telas;
- `docs/design/design-system/`: tokens, guia e componentes;
- [`docs/produto/PRD.md`](../produto/PRD.md): PRD.

Originais no claude.ai (atualize a cópia com `/sync-design`):

- Canvas de fluxos e telas: https://claude.ai/artifact/9CKVBy4YgZdvSEzNoYAeY2
- Design System Burpay Gym: https://claude.ai/artifact/SqkmHastpoMNWTLLyP2m4j
- PRD: https://claude.ai/artifact/T3qmSK7gehT4mxF75cnKGN
