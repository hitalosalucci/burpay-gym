# 0021. Testes por escopo no dia a dia, suíte completa nos marcos

- **Status:** Proposto
- **Data:** 2026-12-11
- **Área:** frontend e compartilhado
- **Decisores:** dono do produto (pedido direto), a revisar pelo time Burpay Gym

## Contexto

O [0015](0015-testes.md) define **o que** testar: regras, componentes, contratos dos serviços e os fluxos E2E. Com o app inteiro montado, a suíte completa ficou lenta:

- `pnpm test` leva alguns minutos;
- `pnpm storybook:test`, outros tantos;
- `pnpm e2e` precisa de `pnpm build` antes;
- juntos, passam de 15 minutos.

Rodar tudo a cada tarefa pequena atrasa o trabalho sem achar mais problemas. Os testes servem para garantir que o app continua de acordo com os fluxos. Não precisam rodar inteiros a cada mudança.

## Decisão

**Durante uma tarefa**, rode só o que ela toca:

| Mudou | Rode |
|---|---|
| regra em `@burpay/contracts/regras` | `pnpm --filter @burpay/contracts exec vitest run <arquivo>` |
| componente de `@burpay/ui` | o teste do componente e, se mudou o visual, a história dele (`pnpm --filter @burpay/web exec vitest run --project storybook <nome>`) |
| serviço, mock ou hook em `src/data/<recurso>` | o teste de contrato do recurso |
| tela ou fluxo | o spec E2E do fluxo, num projeto só: `pnpm --filter @burpay/web exec playwright test e2e/<fluxo>.spec.ts --project desktop-chromium` (ou `android-chromium` para tela de celular) |
| vários arquivos de código | `pnpm test:changed` (Vitest `--changed`: só os testes ligados ao que mudou desde o último commit) |

**Sempre**, antes do commit:

- `pnpm typecheck`;
- `eslint` e `prettier` nos arquivos alterados, que o `lint-staged` já roda no commit.

**Suíte completa** (`pnpm test`, `pnpm storybook:test`, `pnpm build && pnpm e2e`) só nos marcos:

- fim de uma fase ou etapa do roteiro;
- antes do push que fecha a etapa;
- mudança transversal: proxy e endereço, sessão e permissões, tokens, contratos usados por várias telas, troca de versão de dependência;
- na CI, que continua rodando tudo no PR ([0015](0015-testes.md)).

Para conferir o básico depois de mudança transversal: `pnpm e2e:smoke` (spec da fundação, desktop).

Este ADR complementa o 0015: o que testar não muda, só quando rodar.

## Alternativas consideradas

- **Rodar tudo a cada tarefa** — o que vinha sendo feito; seguro, mas lento demais.
- **Só a CI roda testes** — o erro aparece tarde, longe de quem mexeu.
- **Cortar testes da suíte** — perde a garantia dos fluxos do PRD; o problema é a frequência, não a quantidade.

## Consequências

- Tarefas pequenas fecham em minutos.
- Um efeito colateral fora do escopo pode passar até o próximo marco; por isso as mudanças transversais pedem a suíte completa.
- Novos scripts: `pnpm test:changed` (raiz e pacotes) e `pnpm e2e:smoke`.
- A definição de pronto do `CLAUDE.md` passa a separar "pronto da tarefa" de "pronto da etapa".

## Como saber que está sendo seguida

- O PR diz quais testes rodaram localmente; a CI roda a suíte inteira.
- Fim de etapa sem a suíte completa verde não vai para push.
