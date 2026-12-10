# 0008. Componentes do Design System sobre Base UI

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O Design System tem cerca de 23 componentes (Button, ClassCard, DayPicker, AvatarStack, AttendeesSheet, WeekStrip, Sheet e outros). Vários precisam de comportamento acessível difícil de fazer bem do zero: folhas de baixo com gesto de arrastar, diálogos, campos de código, abas, toasts. O visual é todo próprio, e "sem cara de kit pronto" é requisito do produto.

## Decisão

- **Base UI** (`@base-ui/react`, linha 1.x) é a base de comportamento e acessibilidade. Não traz estilo nenhum; todo o visual vem dos nossos tokens e do Tailwind.
- Os componentes moram em `frontend/packages/ui/src/`, um diretório por componente, com `index.ts`, o componente, as histórias do Storybook e os testes.
- Correspondência com o Design System:

| Componente do DS | Base UI usado | Observação |
|---|---|---|
| Sheet, AttendeesSheet, folha da aula | `Drawer` | arrastar para fechar e pontos de parada (snap points) |
| Modal (aviso com confirmação de leitura) | `AlertDialog` | |
| Segmented | `ToggleGroup` | |
| Toggle | `Switch` | |
| Field | `Field` + `Input` | rótulo, ajuda e erro ligados por acessibilidade |
| Campo de código do login | `OTPField` | 6 dígitos, colar inteiro, autocompletar do SMS |
| Abas internas | `Tabs` | |
| Toast ("Desfazer") | `Toast` | |
| PresenceCheck | `Checkbox` | |
| Barra de vagas | `Meter` | |
| Avatar (AvatarStack) | `Avatar` | iniciais quando não há foto |
| Menus e seleção no desktop | `Menu`, `Select` | |
| Button, ClassCard, DayPicker, WeekStrip, StatTile, NoticeRow, Banner, TabBar, TopBar, Steps, ListRow, EmptyState, AchievementBadge | elementos nativos | composição própria |

- **Sem Vaul.** O `Drawer` do Base UI já cobre o gesto de arrastar e os pontos de parada das folhas.
- Pode-se usar o registro do shadcn com Base UI só como **ponto de partida de código**. O visual padrão do shadcn não fica: todo componente é reescrito com os tokens.
- **Ícones:** os SVGs desenhados no protótipo viram componentes React em `@burpay/ui/icones` (grade 24, traço 2, `currentColor`): chama, check-in, relógio, ampulheta, halter, traço, sino, megafone e os outros do guia. Para o que faltar, `lucide-react` com `strokeWidth={2}`. Nunca emoji.
- **Acessibilidade mínima de todo componente:**
  - área de toque de 44px;
  - foco visível com o anel do token;
  - rótulo acessível em ícones sozinhos;
  - estado nunca indicado só por cor (ícone e texto junto);
  - respeito a `prefers-reduced-motion`.

## Alternativas consideradas

- **Radix Primitives** — mais antigo e com mais exemplos, mas com lançamentos mais lentos. O Base UI vem dos mesmos criadores, é estável desde dezembro de 2025 e já inclui Drawer e OTPField.
- **React Aria Components** — acessibilidade mais rigorosa, porém com API mais extensa e mais código por componente.
- **Kit com visual pronto (MUI, Ionic, shadcn como está)** — contraria o requisito de identidade própria.

## Consequências

- Uma biblioteca de comportamento só, inclusive para as folhas.
- Toda tela é montada com `@burpay/ui`. Componente que nasce dentro de uma tela e é usado duas vezes sobe para o pacote.
- Atualizações do Base UI pedem uma passada no Storybook antes de subir de versão.

## Como saber que está sendo seguida

- Lint impede importar `@base-ui/react` fora de `frontend/packages/ui`. As telas usam só `@burpay/ui`.
- Cada componente tem história no Storybook com todos os estados e teste de acessibilidade (ADR 0009).
