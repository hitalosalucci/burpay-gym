# backend/

Reservado para a fase 2: backend em Node + TypeScript. Framework, banco e hospedagem serão definidos em ADRs próprios.

O que já está combinado:

- O backend importa `@burpay/contracts` (`shared/contracts`) e segue os mesmos schemas e regras de negócio que o frontend usa hoje com dados simulados ([ADR 0012](../docs/adr/0012-contratos-zod-compartilhados.md)).
- As contas pertencem a uma academia; e-mail e celular são únicos por academia ([ADR 0004](../docs/adr/0004-endereco-e-conta-por-academia.md)).
- Permissões são checadas em cada endpoint, com a mesma tabela de `@burpay/contracts/permissoes` ([ADR 0014](../docs/adr/0014-sessao-simulada-e-permissoes.md)).
- A troca de mock para API acontece por recurso, seguindo o checklist em [`docs/frontend/ARQUITETURA.md`](../docs/frontend/ARQUITETURA.md#checklist-para-trocar-um-recurso-de-mock-para-api).
