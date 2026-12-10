# 0005. PWA: Serwist, manifest por academia e particularidades do iPhone

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O app do aluno é um PWA instalado na tela de início, que precisa funcionar bem no iPhone, no Android e no desktop. Cada academia tem nome e ícone próprios na tela de início (ADR 0004). No iPhone:

- a instalação é manual (Compartilhar → Adicionar à Tela de Início);
- notificações só chegam para quem instalou;
- o app instalado guarda dados separados do Safari.

## Decisão

### Service worker

- **Serwist** gera e registra o service worker. Como o Next.js 16 usa Turbopack por padrão, usamos o modo `@serwist/turbopack`, em que o service worker é gerado por uma rota do próprio app. Se esse modo der problema, o plano B é `@serwist/next` com `next build --webpack`, registrado em novo ADR.
- O service worker fica **desligado em `next dev`** e ligado em builds de produção e de prévia.
- Um service worker por origem, em `/sw.js`, com escopo `/`. No modo caminho ele atende todas as academias do domínio e separa os caches por slug.

### Estratégias de cache

| Recurso | Estratégia |
|---|---|
| JS, CSS e fontes do build | pré-cache (precache) com revisão |
| Ícones e logos da academia | cache-first, expira em 7 dias |
| Dados estáveis da academia (marca, regras, planos), quando houver API | stale-while-revalidate |
| Agenda e aulas, quando houver API | network-first com 3 s de espera, depois cache |
| Check-in, pagamento e qualquer `POST`/`PATCH`/`DELETE` | nunca em cache |

- Offline "de verdade" fica no TanStack Query: cache persistido em IndexedDB e mutações pausadas que voltam a rodar quando a conexão volta (ADR 0013). A tela mostra "Sem internet. Seu check-in é enviado quando a conexão voltar." e "Agenda salva às HH:MM".

### Manifest e metadados por academia

- Rota `app/[academia]/manifest.webmanifest/route.ts` responde com `Content-Type: application/manifest+json`:
  - `id` e `start_url`: `/` (subdomínio) ou `/<slug>/` (caminho);
  - `scope`: o mesmo do `start_url`;
  - `name`: nome do box; `short_name`: nome curto (até 12 caracteres);
  - `display: standalone`; `theme_color` e `background_color` do tema da academia;
  - `icons`: 192, 512 e 512 *maskable*, gerados a partir do logo da academia.
- `generateMetadata` do layout da academia publica: `<link rel="manifest">`, `apple-touch-icon` 180×180, `appleWebApp` (título curto e `statusBarStyle`), e `themeColor` pelo `viewport`.
- Mocks: ícones estáticos em `@burpay/mocks/academias/<slug>/icones/`. Na fase 2, o backend gera os ícones quando o dono envia o logo.

### Instalação

- **Android e desktop:** guardar o evento `beforeinstallprompt` e mostrar um botão próprio "Instalar app" no início e na conta.
- **iPhone:** mostrar a tela "Instalar" com os passos, só quando o app abre no Safari (fora do modo `standalone`). Depois de instalado, essa tela some.
- Nunca pedir instalação na primeira tela. O convite aparece depois do primeiro check-in.

### Notificações (fase do backend)

- Web Push padrão com chaves VAPID. A inscrição fica guardada por academia e por conta.
- A permissão só é pedida depois de uma ação com sentido (ex.: "Me avise quando abrir"). No iPhone, só dentro do app instalado.
- Na fase de mocks, a tela de preferências e o fluxo de pedir permissão existem, mas o envio é simulado.

### Atualização do app

- Service worker novo → toast "Nova versão disponível · ATUALIZAR". Ao tocar, `skipWaiting` e recarrega.

### Tela e teclado

- `viewport-fit=cover`, margens seguras com `env(safe-area-inset-*)` na barra de abas e nas folhas, altura com `100dvh`.
- Campos com `font-size` ≥ 16px, para o iPhone não dar zoom ao focar.

## Alternativas consideradas

- **next-pwa** — sem manutenção. O Serwist é o sucessor direto.
- **Service worker escrito à mão** — mais controle, mas reimplementa pré-cache e versões que o Serwist já resolve.
- **Manifest estático único** — quebra o white-label: todo box apareceria como "Burpay Gym" na tela de início.

## Consequências

- Cada academia aparece como app próprio na tela de início, com nome e ícone do box.
- Testar PWA exige build de produção (`pnpm build && pnpm start`), não `pnpm dev`.
- Mudanças de modo de endereço (ADR 0004) exigem reinstalação. O texto de aviso no super-admin vem desta decisão.

## Como saber que está sendo seguida

- E2E verifica que `/manifest.webmanifest` de duas academias devolve nomes, cores e escopos diferentes.
- Checklist manual antes de cada release, num iPhone real: instalar, abrir offline, banner sem internet, barra de abas acima do indicador de início, teclado sobre a folha.
