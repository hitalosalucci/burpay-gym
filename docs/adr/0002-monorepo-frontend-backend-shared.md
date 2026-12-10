# 0002. Monorepo com `frontend/`, `backend/` e `shared/`

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** compartilhado
- **Decisores:** time Burpay Gym

## Contexto

O frontend começa agora, com dados simulados. O backend, em Node + TypeScript, vem depois, no mesmo repositório. Os dois precisam falar a mesma língua (formatos de dados, regras de negócio) sem copiar código de um lado para o outro.

## Decisão

Um monorepo com **pnpm workspaces** e **Turborepo**, dividido em três áreas:

```
burpay-gym/
├─ frontend/
│  ├─ apps/
│  │  └─ web/                 @burpay/web        Next.js, todos os perfis (ADR 0003)
│  └─ packages/
│     ├─ tokens/              @burpay/tokens     tokens do DS → CSS e cálculo de marca (ADR 0006)
│     ├─ ui/                  @burpay/ui         componentes do Design System (ADR 0008)
│     └─ mocks/               @burpay/mocks      academias, pessoas, aulas e relógio simulados (ADR 0011)
├─ backend/                   fase 2: só um README por enquanto
├─ shared/
│  └─ contracts/              @burpay/contracts  schemas Zod, tipos, permissões e regras puras (ADR 0012)
├─ docs/
│  ├─ adr/
│  └─ frontend/ARQUITETURA.md
├─ CLAUDE.md
├─ package.json               scripts da raiz, campo "packageManager"
├─ pnpm-workspace.yaml        frontend/apps/*, frontend/packages/*, shared/*, backend/*
├─ turbo.json
├─ tsconfig.base.json
└─ .nvmrc
```

Regras de dependência (quem pode importar quem):

| Pacote | Pode importar | Não pode importar |
|---|---|---|
| `frontend/apps/web` | `frontend/packages/*`, `shared/*` | `backend/*` |
| `frontend/packages/*` | outros `frontend/packages/*`, `shared/*` | `frontend/apps/*`, `backend/*` |
| `shared/*` | só bibliotecas externas (Zod) | `frontend/*`, `backend/*` |
| `backend/*` (fase 2) | `shared/*` | `frontend/*` |

Ferramentas e versões:

- **Node 24 LTS**, fixado em `.nvmrc` e em `engines`.
- **pnpm 10**, fixado no campo `packageManager` do `package.json` da raiz.
- **TypeScript em modo `strict`**, com `noUncheckedIndexedAccess`, a partir de `tsconfig.base.json`.
- **Turborepo** com as tarefas `dev`, `build`, `lint`, `typecheck`, `test`, `e2e` e `storybook`, e cache local.
- Pacotes internos publicados só no workspace (`"private": true`, versão `0.0.0`, dependência `workspace:*`).

## Alternativas consideradas

- **Um app só, sem pacotes** — mais rápido no primeiro dia, mas contratos e componentes ficariam presos ao app e teriam de ser extraídos quando o backend chegasse.
- **Um app por público (aluno, painel, admin)** — três deploys e três configurações de PWA para um produto que separa perfis por permissão, não por app (ADR 0003).
- **Nx** — mais recursos de geração de código, mas mais configuração para um time pequeno. Turborepo cobre o que precisamos (tarefas em ordem e cache).

## Consequências

- Mudança de contrato em `shared/contracts` quebra o TypeScript do frontend e, depois, do backend no mesmo PR. Isso é o objetivo.
- O backend entra só criando `backend/<servico>/` e importando `@burpay/contracts`.
- Exige respeitar as regras de importação. Sem elas, o frontend começa a depender de código de servidor.

## Como saber que está sendo seguida

- Regra de lint de fronteiras entre pacotes (ADR 0016) falha o CI quando a tabela acima é violada.
- `pnpm -w turbo run typecheck` roda em todos os pacotes no CI.
