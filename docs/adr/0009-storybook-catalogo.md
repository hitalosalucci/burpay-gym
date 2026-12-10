# 0009. Storybook como catálogo vivo do Design System

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

Cada componente tem vários estados (o ClassCard tem 7), dois temas, dois tipos de canto e muitas marcas possíveis. Conferir isso dentro das telas, com dados simulados, é lento e deixa estados raros sem revisão.

## Decisão

- **Storybook 10** com o framework `@storybook/nextjs-vite`, configurado em `frontend/apps/web/.storybook/`. As histórias vêm de dois lugares:
  - `frontend/packages/ui/src/**/*.stories.tsx` (componentes);
  - `frontend/apps/web/src/**/*.stories.tsx` (blocos de tela, como a agenda do dia).
- **Barra de ferramentas global:**
  - **Academia:** Usina Box (escuro, lima), Academia Maré (claro, laranja, arredondado), Forja Barbell Club (escuro, vermelho, suave) e "personalizada" (cores livres);
  - **Tema** e **cantos**, para forçar combinações;
  - **Tela:** iPhone SE, iPhone 15, Pixel 7 e desktop 1440.
- Um *decorator* aplica `calcularMarca` (ADR 0006) no contêiner da história, igual ao app.
- **Estados nas histórias, não nas telas.** Estados alternativos (lotada, na fila, sem internet, erro de pagamento) ficam nas histórias e nos controles do Storybook. Nenhuma tela ganha botão de simulação.
- **Complementos:**
  - `@storybook/addon-a11y` para checar acessibilidade em cada história;
  - `@storybook/addon-vitest` para rodar as histórias como testes no CI (ADR 0015);
  - `@storybook/addon-docs` para a página de cada componente, com o texto do `README` do Design System.
- Testes visuais por imagem (Chromatic ou Playwright com capturas) ficam para depois, com ADR próprio.

## Alternativas consideradas

- **Ladle** — mais leve, mas sem a integração com Vitest e com menos complementos.
- **Sem catálogo, só o canvas do Claude Design** — o canvas é referência de design, não de código. Não testa o componente real.

## Consequências

- O Storybook vira o lugar onde design e código se encontram: o designer revisa estados sem rodar o app.
- Toda história precisa de dados. Elas usam as mesmas fixtures de `@burpay/mocks`.

## Como saber que está sendo seguida

- Todo componente de `@burpay/ui` tem um arquivo `.stories.tsx` com todos os estados listados no `README` dele.
- `pnpm storybook:test` no CI falha com erro de acessibilidade grave.
