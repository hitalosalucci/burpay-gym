# Decisões de arquitetura (ADR)

Cada arquivo registra **uma** decisão: o contexto, o que foi decidido, as alternativas e as consequências. O porquê está em [0001](0001-registrar-decisoes-em-adr.md). Para escrever um novo, copie o [modelo](0000-modelo.md) com o próximo número.

A visão geral, que junta tudo num desenho só, está em [`docs/frontend/ARQUITETURA.md`](../frontend/ARQUITETURA.md).

## Status

- **Aceito:** regra do projeto. Código que contraria precisa de um ADR novo.
- **Proposto:** sugestão pronta, aguardando revisão do time. Pode ser seguida, mas pode mudar.
- **Em aberto:** decisão adiada, com requisitos e prazo.
- **Substituído por NNNN** / **Rejeitado:** histórico.

## Índice

| Nº | Decisão | Status | Área |
|---|---|---|---|
| [0001](0001-registrar-decisoes-em-adr.md) | Registrar decisões em ADR | Aceito | compartilhado |
| [0002](0002-monorepo-frontend-backend-shared.md) | Monorepo com `frontend/`, `backend/` e `shared/` (pnpm + Turborepo) | Aceito | compartilhado |
| [0003](0003-nextjs-app-unico-por-permissao.md) | Next.js App Router, um app para todos os perfis | Aceito | frontend |
| [0004](0004-endereco-e-conta-por-academia.md) | Endereço da academia (subdomínio ou caminho) e conta por academia | Aceito | frontend e compartilhado |
| [0005](0005-pwa-serwist-manifest-por-academia.md) | PWA: Serwist, manifest por academia e iPhone | Aceito | frontend |
| [0006](0006-marca-em-tempo-de-execucao.md) | Marca da academia em tempo de execução | Aceito | frontend |
| [0007](0007-estilo-tailwind-v4.md) | Estilo com Tailwind CSS v4 ligado aos tokens | Aceito | frontend |
| [0008](0008-componentes-base-ui.md) | Componentes do Design System sobre Base UI | Aceito | frontend |
| [0009](0009-storybook-catalogo.md) | Storybook como catálogo vivo | Aceito | frontend |
| [0010](0010-movimento-css-e-motion.md) | Movimento: CSS primeiro, Motion só onde precisa | Aceito | frontend |
| [0011](0011-dados-adaptador-mock-ou-http.md) | Dados: adaptador mock ou HTTP por recurso | Aceito | frontend |
| [0012](0012-contratos-zod-compartilhados.md) | Contratos da API em Zod, compartilhados | Aceito | compartilhado |
| [0013](0013-estado-tanstack-query-e-url.md) | Estado: TanStack Query e URL | Aceito | frontend |
| [0014](0014-sessao-simulada-e-permissoes.md) | Sessão simulada e permissões por perfil | Aceito | frontend e compartilhado |
| [0015](0015-testes.md) | Testes: Vitest, Testing Library e Playwright | Aceito | frontend e compartilhado |
| [0016](0016-lint-eslint-prettier.md) | Lint e formatação: ESLint e Prettier | Aceito | frontend e compartilhado |
| [0017](0017-hospedagem-e-dominios.md) | Hospedagem do frontend e domínios | Em aberto | frontend |
| [0018](0018-formularios-datas-dinheiro-pagamento.md) | Formulários, datas, dinheiro e pagamento | Proposto | frontend |
| [0019](0019-navegadores-acessibilidade-desempenho.md) | Navegadores, acessibilidade, desempenho e idioma | Proposto | frontend |
| [0020](0020-rotas-em-ingles.md) | Rotas do app em inglês | Aceito | frontend e compartilhado |
| [0021](0021-testes-por-escopo.md) | Testes por escopo no dia a dia, suíte completa nos marcos | Aceito | frontend e compartilhado |
| [0022](0022-abertura-e-tema-do-aluno.md) | Abertura configurável, boas-vindas e tema escolhido pelo aluno | Aceito | frontend e compartilhado |
| [0023](0023-abertura-entrada-transicoes-por-academia.md) | Abertura, tela de entrada, transições e carregando com a marca de cada academia | Proposto | frontend e compartilhado |

## Decisões que ficam para a fase do backend

Cada uma vai ganhar o próprio ADR quando chegar a hora:

- framework e banco do backend;
- login real por código (SMS ou WhatsApp);
- envio de notificações (Web Push);
- recebimento pelo Mercado Pago;
- domínio próprio por academia;
- testes visuais por imagem.
