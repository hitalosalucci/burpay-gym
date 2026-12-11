# Como trabalhar com o Claude Code neste repositório

Roteiro de sessões para construir o frontend do Burpay Gym, fase por fase (seção 11 da [arquitetura](frontend/ARQUITETURA.md#11-fases-de-desenvolvimento)). Cada bloco abaixo é um pedido pronto para colar no Claude Code.

## Antes de cada sessão

- Comece em **modo de plano**: tecle `Shift+Tab` até aparecer "plan mode". O Claude lê, propõe o plano e só escreve código depois que você aprovar.
- Uma fase ou uma tela por sessão. Ao terminar, faça o commit e use `/clear` antes do próximo assunto.
- Mudou o design no Claude? Rode `/sync-design` antes de implementar.
- Decidiu algo estrutural no meio do caminho? Peça `/adr <título>`.

## Fase 1 · Fundação

```text
Leia CLAUDE.md, docs/frontend/ARQUITETURA.md e todos os ADRs aceitos em docs/adr.
Execute a Fase 1 (Fundação) da seção 11 da arquitetura:
- monorepo pnpm + Turborepo com frontend/, shared/ e backend/ (só README), Node 24 e pnpm 10 fixados;
- Next.js 16 em frontend/apps/web, sem app/layout.tsx global, com os grupos de rota do ADR 0003;
- @burpay/tokens: copie docs/design/design-system/tokens.json, gere tokens.css e escreva calcularMarca com testes de contraste;
- @burpay/contracts, @burpay/mocks e @burpay/ui configurados, com as três academias de exemplo nas fixtures;
- Tailwind v4 ligado aos tokens (ADR 0007), fontes Barlow e Barlow Condensed;
- proxy.ts resolvendo academia por subdomínio e por caminho, com testes da tabela do ADR 0004;
- root layout da academia aplicando a marca no <html>;
- barra de desenvolvimento e sessão simulada (ADR 0014);
- Storybook 10, Vitest, Playwright, ESLint 9 + Prettier com as regras do ADR 0016;
- CI no GitHub Actions com typecheck, lint, test e e2e.
Não crie telas do produto ainda: só uma página de teste por grupo de rota mostrando academia, tema e perfil.
Mostre o plano em etapas, com os arquivos de cada uma, antes de escrever código.
```

Ao final: `pnpm dev` abre `usinabox.localhost:3000` escura e lima, e `localhost:3000/mare` clara e laranja.

## Fase 2 · Design System em código

```text
Implemente os componentes de @burpay/ui listados no ADR 0008, um grupo por vez.
Para cada um, use como referência docs/design/design-system/components/<Nome>/ (README e preview)
e os usos nas telas de docs/design/prototipo.
Cada componente com histórias de todos os estados, teste de comportamento e acessibilidade sem erro grave.
Ordem:
(1) Button, Field, OTP, Segmented, Toggle, Sheet, Toast;
(2) TopBar, TabBar, ListRow, NoticeRow, Banner, EmptyState, StatusChip, Steps;
(3) DayPicker, ClassCard, AvatarStack, AttendeesSheet, WeekStrip, StatTile, AchievementBadge;
(4) ícones e formatos.
Mostre o plano do grupo 1 primeiro.
```

## Fase 3 · Aluno: acesso e agenda

Uma tela por sessão, com a skill `/tela`, nesta ordem:

```text
/tela aluno/Encontre
/tela aluno/acesso/Abertura
/tela aluno/acesso/Entrar
/tela aluno/acesso/Convite
/tela aluno/acesso/Conta
/tela aluno/acesso/Dados
/tela aluno/Meta
/tela aluno/acesso/Saude
/tela aluno/acesso/Planos
/tela aluno/acesso/Pagamento
/tela aluno/acesso/Notificacoes
/tela aluno/acesso/Instalar
/tela aluno/Home
/tela aluno/Agenda (inclui a folha da aula, quem vai, fila, avisar e desfazer)
/tela aluno/aula/Limite
/tela aluno/aula/Lembrete
```

Depois da Agenda, peça o PWA instalável (ADR 0005) e teste num iPhone real.

## Fase 4 · Aluno: treino, evolução, plano, avisos e conta

```text
/tela aluno/Treino
/tela aluno/treino/Ficha
/tela aluno/treino/Resultado
/tela aluno/Evolucao
/tela aluno/treino/Recordes
/tela aluno/treino/Conquista
/tela aluno/Plano
/tela aluno/conta/Upgrade
/tela aluno/conta/Cancelar
/tela aluno/avisos/Central
/tela aluno/avisos/Modal
/tela aluno/avisos/Eventos
/tela aluno/avisos/Evento
/tela aluno/conta/Conta
/tela aluno/conta/Preferencias
/tela aluno/conta/Trocar
```

## Fase 5 · Equipe

```text
/tela professor/Hoje
/tela professor/Extra
/tela professor/Lista
/tela professor/Chamada
/tela professor/Wod
/tela professor/Alunos
/tela professor/Aluno
/tela professor/Ficha
/tela recepcao/Hoje
/tela recepcao/Cadastro
/tela recepcao/Baixa
```

## Fase 6 · Gestão do dono (celular e desktop)

```text
/tela dono/Painel e desktop/Painel (mesma rota, responsiva)
/tela desktop/Regras
/tela desktop/Marca
/tela desktop/Agenda
/tela desktop/Alunos
/tela desktop/Avisos e dono/Aviso
/tela desktop/Eventos
/tela desktop/Financeiro
/tela desktop/Planos
/tela desktop/Formulario
/tela desktop/Equipe
/tela desktop/Unidades
```

## Fase 7 · Super-admin

```text
/tela admin/Academias
/tela admin/Nova (inclui modo de endereço: subdomínio ou caminho, e o código do box)
/tela admin/Cobranca
/tela admin/Saude
```

## Fase 8 · Backend

Fica para depois, com ADRs próprios. A troca de mock para API segue o checklist da [arquitetura](frontend/ARQUITETURA.md#checklist-para-trocar-um-recurso-de-mock-para-api).

## Antes do lançamento

O que existe só para o protótipo com dados simulados e sai quando o backend assumir. Procure por `@remover-antes-do-lancamento` no código.

- [ ] **Barra de desenvolvimento** (`frontend/apps/web/src/dev/` e o `<BarraDev />` em `app/documento-base.tsx`). Hoje é uma alça fina na borda esquerda: arraste para dentro para abrir.
- [ ] Rotas `app/api/dev/` (sessão, ajustes, arquivos) e os cookies `burpay_ajustes` e `burpay_contas`.
- [ ] Adaptadores `*.mock.ts` de cada recurso, depois de trocados por HTTP.
