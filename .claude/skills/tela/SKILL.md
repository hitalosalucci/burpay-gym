---
name: tela
description: Implementa ou ajusta uma tela do Burpay Gym a partir do protótipo em docs/design/prototipo, seguindo os ADRs. Use quando pedirem para construir, refazer ou corrigir uma tela, rota ou fluxo do app.
argument-hint: [quadro ou rota, ex.: aluno/Agenda ou /agenda]
---

Implemente a tela: $ARGUMENTS

## 1. Localizar

- Ache o quadro no índice de `docs/design/README.md` e a rota em `docs/frontend/ARQUITETURA.md`, seção 6.
- Leia o `.dc.html` inteiro:
  - a marcação: layout, espaçamentos, tamanhos e textos;
  - o script: estados, interações, regras simuladas e `data-props`.
- Leia as notas do canvas para essa página (citadas no índice) e a seção do PRD (`docs/produto/PRD.md`) que trata do assunto. Se o PRD divergir de um ADR, vale o ADR.

## 2. Planejar antes de codar

Mostre o plano e espere a confirmação:

- **Estados da tela:** os do protótipo, mais carregando, vazio, erro, sem internet e sem acesso.
- **Componentes de `@burpay/ui`** que a tela usa, e os que faltam. Componente novo vai para o pacote, com história e teste.
- **Dados:**
  - schema em `@burpay/contracts`;
  - regra pura em `@burpay/contracts/regras`;
  - fixture em `@burpay/mocks`;
  - serviço mock e hook em `src/data/<recurso>/`.
- **Rota:** grupo de rota, permissão de entrada (`pode()`) e estado na URL (`nuqs`).
- **Divergências** entre protótipo, PRD e ADRs: pergunte antes de decidir.

## 3. Implementar nesta ordem

1. Contrato.
2. Regra pura com testes.
3. Fixture.
4. Serviço mock e hook.
5. Componentes, com histórias.
6. Página.
7. Teste E2E do fluxo principal.

Regras do `CLAUDE.md` valem o tempo todo: nada de cor fixa, links com `<LinkAcademia>`, dados só pelos hooks, textos no guia de voz e nenhum botão de simulação na tela.

## 4. Conferir

- Rode `pnpm typecheck`, `pnpm lint` e `pnpm test`; para fluxo, também `pnpm e2e`.
- Com o MCP do Playwright, abra a tela em 390×844 (e em 1440×900 se for painel ou admin) em duas academias:
  - `usinabox.localhost:3000` (escuro, subdomínio);
  - `localhost:3000/mare` (claro, caminho).
- Compare com o quadro: hierarquia, espaçamentos, textos e cada estado.
- Use o MCP `next-devtools` para checar erros de build e de execução da rota.

## 5. Resumir

- O que foi feito.
- Quais estados ficaram cobertos.
- O que ficou diferente do protótipo e por quê.
- O que ficou pendente.
