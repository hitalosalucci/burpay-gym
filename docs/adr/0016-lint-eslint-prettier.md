# 0016. Lint e formatação: ESLint e Prettier

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend e compartilhado
- **Decisores:** time Burpay Gym

## Contexto

Várias decisões deste repositório só se sustentam com checagem automática: fronteiras entre pacotes, nada de cor fixa, links sempre pela academia, dados só pelos serviços. No Next.js 16, o comando `next lint` foi removido e `next build` não roda mais lint. Por isso o lint precisa estar no CI por conta própria.

## Decisão

### ESLint 9 com configuração plana

Um `eslint.config.mjs` na raiz, com:

- `eslint-config-next` (regras `core-web-vitals` e `typescript`), apontando o `rootDir` para `frontend/apps/web`;
- `typescript-eslint` com regras que usam tipos nos pacotes;
- `eslint-plugin-jsx-a11y` no modo `recommended`;
- `eslint-plugin-boundaries` com a tabela de dependências do ADR 0002;
- regras do projeto (`no-restricted-imports` e `no-restricted-syntax`):

| Regra | Vem do ADR |
|---|---|
| Sem hex, `rgb()` ou `hsl()` em `className`/`style` fora de `@burpay/tokens` | 0006 |
| `@base-ui/react` só dentro de `frontend/packages/ui` | 0008 |
| `motion/react` só nos arquivos permitidos | 0010 |
| `@burpay/mocks` só em `*.mock.ts`, histórias e testes | 0011 |
| `fetch(` só em `data/http/` | 0011 |
| `useQuery`/`useMutation` só em `*.hooks.ts` | 0013 |
| Sem `href="/…"` literal dentro de `app/[academia]` | 0004 |
| Sem comparar `perfil ===` fora de `permissoes` | 0014 |

### Prettier

- Prettier com `prettier-plugin-tailwindcss`, que ordena as classes.
- Aspas simples, ponto e vírgula, largura de linha 100.
- `.editorconfig` com 2 espaços e LF.

### Quando roda

- No editor, com as extensões oficiais.
- **Antes do commit:** `husky` + `lint-staged` rodam ESLint e Prettier só nos arquivos alterados.
- **No CI:** `pnpm lint` e `pnpm format:check` são obrigatórios para o merge.

### Mensagens de commit

- Conventional Commits, com tipo em inglês e descrição em português: `feat(agenda): faixa de 14 dias com ícones de estado`.

## Alternativas consideradas

- **Biome** — mais rápido e uma ferramenta só, mas sem os plugins de Next, de acessibilidade e de fronteiras que sustentam as regras acima.

## Consequências

- As regras de arquitetura viram erro no editor, não comentário em revisão.
- Duas ferramentas para configurar e manter versões alinhadas.

## Como saber que está sendo seguida

- CI falha com qualquer erro de lint ou arquivo fora do formato.
