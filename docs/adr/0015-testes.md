# 0015. Testes: Vitest, Testing Library e Playwright

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend e compartilhado
- **Decisores:** time Burpay Gym

## Contexto

As regras de negócio (abertura do check-in, limite do plano, fila) e o cálculo de marca são pequenos e críticos. Os fluxos principais (agendar, check-in, fila, pagamento) precisam funcionar no Safari do iPhone, que é o celular mais difícil de acertar.

## Decisão

| Camada | Ferramenta | O que cobre | Onde |
|---|---|---|---|
| Unidade | **Vitest 4** | regras puras, `calcularMarca`, `pode()`, formatadores, `proxy.ts`, adaptadores mock | junto do código, `*.test.ts` |
| Contrato | Vitest | mesma suíte rodando contra a implementação mock e a HTTP de cada serviço | `data/<recurso>/*.contrato.test.ts` |
| Componente | **Testing Library** + Vitest (happy-dom) | comportamento: teclado, foco, estados | `packages/ui/src/**/*.test.tsx` |
| Histórias | Storybook + `addon-vitest` + `addon-a11y` | cada história renderiza sem erro e sem violação grave de acessibilidade | `*.stories.tsx` |
| Ponta a ponta | **Playwright** + `@axe-core/playwright` | fluxos completos em navegadores reais | `frontend/apps/web/e2e/` |

### Playwright

- Projetos:
  - `iphone-webkit`: motor do Safari, com o perfil de aparelho "iPhone 15";
  - `android-chromium`: perfil "Pixel 7";
  - `desktop-chromium`: 1440 × 900, para o painel e o admin.
- Roda contra `pnpm build && pnpm start`, com dados mock e relógio fixo.
- Fluxos obrigatórios:
  1. entrar por código numa academia em modo subdomínio e em outra em modo caminho;
  2. agenda: escolher dia, abrir aula, fazer check-in, cancelar e desfazer;
  3. aula lotada: entrar na fila e sair;
  4. dia que ainda não abriu: "Me avise quando abrir";
  5. plano no limite: aula avulsa com Pix (pagamento simulado);
  6. dono muda "Quem vai na aula" e "Quando o check-in abre"; o aluno vê a mudança;
  7. professor marca presença (modo chamada);
  8. perfil sem permissão tenta abrir o financeiro e vê "Sem acesso";
  9. check-in sem internet enviado ao voltar a conexão;
  10. `manifest.webmanifest` diferente para duas academias.
- Matriz de academias: Usina (escuro, subdomínio) e Maré (claro, caminho).

### Metas

- `shared/contracts/src/regras`: cobertura ≥ 90%.
- `frontend/packages/ui`: todo componente com história e teste de comportamento.
- Não há meta de cobertura global. Mede-se o que importa.

### Fora do automático

- Antes de cada release, checklist num iPhone e num Android reais (ADR 0005).

## Alternativas consideradas

- **Só Playwright** — pega quebra de fluxo, mas é lento para testar regras com muitas combinações.
- **Só Vitest por enquanto** — deixa o Safari sem cobertura até tarde demais.

## Consequências

- O CI fica mais longo. O Playwright roda em paralelo por projeto e só nos PRs que tocam `frontend/` ou `shared/`.
- Os testes E2E dependem do relógio simulado e das fixtures. Mudança nelas pede atualizar os testes.

## Como saber que está sendo seguida

- CI com as etapas `typecheck`, `lint`, `test`, `storybook:test` e `e2e`, todas obrigatórias para o merge.
