# Burpay Gym · guia para o Claude Code

SaaS white-label para boxes de CrossFit e academias. Cada academia tem endereço, marca e contas próprias. Slogan: *Menos planilha, mais burpee.*

**Fase atual:** frontend com dados simulados. O backend (Node + TypeScript, em `backend/`) vem na fase 2 e substitui os mocks um recurso por vez.

## Antes de mexer em algo estrutural, leia

1. [`docs/frontend/ARQUITETURA.md`](docs/frontend/ARQUITETURA.md): pastas, caminho da requisição e dos dados, mapa de rotas por perfil e fases.
2. [`docs/adr/README.md`](docs/adr/README.md): índice das decisões. **ADR aceito é regra.** Para mudar uma, use `/adr` em vez de contornar.
3. [`docs/design/README.md`](docs/design/README.md): índice das 72 telas do protótipo, com a rota de cada uma, e como ler os arquivos `.dc.html`.
4. [`docs/produto/PRD.md`](docs/produto/PRD.md): regras de negócio. Se divergir de um ADR, vale o ADR.
5. [`docs/COMECAR.md`](docs/COMECAR.md): roteiro de sessões por fase.

## Stack

- Monorepo pnpm + Turborepo, com `frontend/`, `shared/` e `backend/`.
- Next.js 16 (App Router), React 19 e TypeScript estrito.
- Tailwind CSS v4, ligado aos tokens do Design System por variáveis CSS.
- Base UI como base dos componentes em `@burpay/ui`, e Storybook 10 como catálogo.
- TanStack Query para os dados e `nuqs` para o estado na URL.
- Zod 4 para os contratos em `@burpay/contracts`.
- Serwist para o PWA.
- Vitest, Testing Library e Playwright para testes.
- ESLint 9 e Prettier.

## Comandos

```bash
pnpm i                 # instalar
pnpm dev               # app em localhost:3000 (sem service worker)
pnpm storybook         # catálogo em localhost:6006
pnpm test              # Vitest (suíte completa)
pnpm test:changed      # só os testes ligados ao que mudou (dia a dia)
pnpm storybook:test    # histórias como testes + acessibilidade
pnpm e2e               # Playwright (precisa de build: pnpm build)
pnpm e2e:smoke         # só o spec da fundação, desktop
pnpm lint && pnpm format:check && pnpm typecheck
pnpm --filter @burpay/tokens gerar   # depois de atualizar tokens.json
```

Academias locais:

- `usinabox.localhost:3000`: Usina Box, modo subdomínio;
- `localhost:3000/mare`: Academia Maré, modo caminho;
- `forja.localhost:3000`: Forja Barbell Club;
- `boxprata.localhost:3000`: Box Prata, com abertura, entrada e transições da marca (ADR 0023);
- `admin.localhost:3000`: super-admin;
- `localhost:3000`: Box Prata, a academia padrão do domínio principal (como o subdomínio dela). A busca do box volta com `NEXT_PUBLIC_ACADEMIA_PADRAO=` vazia no `.env.local`.

Código de login simulado: `123456`. Use a barra de desenvolvimento (canto da tela) para trocar pessoa, academia, relógio e falhas.

## Regras do dia a dia

**Visual e marca**
- Nunca use cor fixa (hex, `rgb()`, `hsl()`) em componente. Só as classes ligadas aos tokens: `bg-surface`, `text-accent-ink`, `rounded-card` (ADR 0006, 0007).
- A chama (`streak`), os status e os avatares são cores da plataforma. Não mudam por academia.
- Telas montam componentes de `@burpay/ui`. Não importe `@base-ui/react` fora desse pacote (ADR 0008).
- Estado nunca só por cor: ícone e rótulo juntos. Área de toque mínima de 44px, foco visível.

**Endereço e acesso**
- Links internos de academia sempre com `<LinkAcademia>` ou `rotaDaAcademia()`, nunca `href="/..."` à mão. A mesma tela roda em subdomínio e em caminho (ADR 0004).
- Rotas e parâmetros de busca em inglês (`/schedule?day=`), textos e código em português. Parâmetro novo entra em `lib/url/parametros.ts` (ADR 0020).
- A conta é **da academia**. Não existe troca de box dentro do app; existe troca de perfil quando a conta tem mais de um.
- Permissão sempre por `pode(sessao, 'recurso:acao')`. Nunca compare o nome do perfil (ADR 0014).

**Dados**
- Telas e blocos usam só hooks de `src/data/<recurso>/<recurso>.hooks.ts`. Nada de `fetch`, `useQuery` direto ou import de `@burpay/mocks` em telas (ADR 0011, 0013).
- Tipos de entidade vêm de `@burpay/contracts`. Mudou um schema? Atualize, no mesmo PR, fixtures, mock, testes e (se existir) o adaptador HTTP (ADR 0012).
- Regras de negócio (abertura do check-in, limite do plano, fila, prazo de cancelamento) são funções puras em `@burpay/contracts/regras`, com testes. Não duplique em componente.
- Data e hora: use `agora()` e os helpers de formato. Nunca `new Date()` direto em tela. Dinheiro em centavos.
- Estado de tela que o aluno espera rever (dia, filtro, folha aberta) vai na URL com `nuqs`.

**Textos (pt-BR)**
- Falar com **você**, frases curtas. Botões dizem a ação (FAZER CHECK-IN, ENTRAR NA FILA).
- Avisos dizem o que acontece e o que fazer, sem explicar a regra inteira: "Pague em até 30 min para garantir a vaga."
- "Marca" é palavra do painel do dono e do super-admin, nunca do aluno.
- **Nada de botão de protótipo nas telas** ("simular pagamento", "simular vaga"). Estados alternativos vão para o Storybook ou para a barra de desenvolvimento.

**Toda tela tem**
- carregando (esqueleto, não spinner solto);
- vazio, com ação;
- erro, com o que fazer;
- sem internet, quando a tela usa rede;
- sem acesso, quando falta permissão.

## Definição de pronto

- [ ] Segue os ADRs aceitos; se precisou fugir de algum, há um ADR novo no PR.
- [ ] Componentes novos com história no Storybook, cobrindo todos os estados, e teste de comportamento.
- [ ] Regras novas em `@burpay/contracts/regras` com testes.
- [ ] Funciona nas três academias de exemplo, nos temas claro e escuro, em 360px e (quando for painel/admin) em 1440px.
- [ ] **Na tarefa:** `pnpm typecheck` e os testes do que ela toca (o teste da regra ou do componente, o spec E2E do fluxo num projeto só, ou `pnpm test:changed`). Não rode a suíte inteira a cada tarefa (ADR 0021).
- [ ] **No fim da etapa ou fase, antes do push, e em mudança transversal** (proxy, sessão, permissões, tokens, contratos compartilhados, dependências): `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm storybook:test` e `pnpm build && pnpm e2e` verdes.
- [ ] Textos revisados contra o guia de voz do Design System.

## Ferramentas deste repositório

- **Skills:**
  - `/tela <quadro ou rota>` implementa uma tela a partir do protótipo;
  - `/adr <título>` registra uma decisão;
  - `/sync-design` atualiza a cópia do design a partir do claude.ai.
- **MCP do projeto** (`.mcp.json`):
  - `next-devtools` lê erros, rotas e logs do `pnpm dev` em execução;
  - `playwright` abre a tela no navegador para comparar com o protótipo.

## Referências de design

- Cópia local, que vale para o código: `docs/design/prototipo` (telas), `docs/design/design-system` (tokens, guia, componentes) e `docs/produto/PRD.md`.
- Marcas de exemplo: `docs/marcas/<academia>/` (Box Prata: identidade, movimento e dados simulados) e as telas de referência em `docs/design/box-prata/`.
- Originais no claude.ai, legíveis por esta sessão quando ela está logada com a conta do claude.ai (`/login`). Abra pelo `/artifacts` ou cole o link:
  - canvas: https://claude.ai/artifact/9CKVBy4YgZdvSEzNoYAeY2
  - Design System: https://claude.ai/artifact/SqkmHastpoMNWTLLyP2m4j
  - PRD: https://claude.ai/artifact/T3qmSK7gehT4mxF75cnKGN
- Os tokens do código saem de `frontend/packages/tokens/tokens.json`, copiado de `docs/design/design-system/tokens.json`.
- Se a tela pedida não estiver clara no protótipo, pergunte antes de inventar layout.
