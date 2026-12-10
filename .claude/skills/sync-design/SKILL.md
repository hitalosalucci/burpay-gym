---
name: sync-design
description: Atualiza a cópia local do protótipo, do Design System e do PRD (docs/design e docs/produto) a partir dos artefatos no claude.ai.
disable-model-invocation: true
---

Atualize a cópia local do design a partir do claude.ai. Precisa de sessão com login do claude.ai (`/login`), não de chave de API.

## Fontes

| Artefato | Link | Destino local |
|---|---|---|
| Canvas "Burpay Gym — Fluxos e telas" | https://claude.ai/artifact/9CKVBy4YgZdvSEzNoYAeY2 | `docs/design/prototipo/` (arquivos de `project/`, exceto `project/ds/`) |
| Design System Burpay Gym | https://claude.ai/artifact/SqkmHastpoMNWTLLyP2m4j | `docs/design/design-system/` (arquivos de `project/`) |
| PRD (Claude Docs) | https://claude.ai/artifact/T3qmSK7gehT4mxF75cnKGN | `docs/produto/PRD.md`, exportado em Markdown pelo conector "claude.ai Claude Docs" |

## Passos

1. Leia cada artefato pelo link ou anexe pelo `/artifacts`. Liste os arquivos de `project/`.
2. Compare com a cópia local e mostre o que mudou **antes** de gravar.
3. Grave só os arquivos de `project/`. Nunca grave os arquivos do próprio tipo de artefato (`app.js`, `SKILL.md`, `artifact-type/…`).
4. Se o `tokens.json` mudou:
   - copie também para `frontend/packages/tokens/tokens.json`;
   - rode `pnpm --filter @burpay/tokens gerar`;
   - rode o Storybook test.
5. No PRD, mantenha a nota de divergências com os ADRs no topo e atualize a data da cópia.
6. Se quadros foram criados, renomeados ou removidos, atualize o índice de `docs/design/README.md`.
7. Resuma:
   - o que mudou;
   - quais telas e componentes já implementados precisam de revisão por causa disso.
