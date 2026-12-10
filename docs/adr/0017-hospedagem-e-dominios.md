# 0017. Hospedagem do frontend e domínios

- **Status:** Em aberto
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

Por enquanto o frontend roda só localmente. Antes da primeira academia piloto, precisamos de um lugar com prévias por pull request, subdomínios coringa e o domínio principal com caminhos por academia (ADR 0004).

## Decisão

**Adiada.** Até lá, o desenvolvimento é local, com `*.localhost` para o modo subdomínio e `localhost:3000/<slug>` para o modo caminho.

### Requisitos que a escolha precisa cumprir

1. Next.js 16 completo, incluindo `proxy.ts` em Node e Server Components.
2. Subdomínio coringa `*.burpay.app` com certificado automático.
3. Prévia por pull request com dados mock e barra de desenvolvimento ligada.
4. Região próxima de São Paulo para o servidor que monta as páginas.
5. Variáveis de ambiente separadas para prévia e produção.
6. Custo previsível com 50 academias e 5 mil alunos ativos.
7. Espaço para, no futuro, domínio próprio por academia via API (fora da v1).

### Candidatos

- **Vercel:** suporte mais completo ao Next.js, prévias por PR e domínios coringa nativos.
- **Cloudflare com OpenNext:** mais barato em escala, com mais ajustes.
- **Contêiner próprio** (Docker em Fly.io, Render ou AWS): mais controle e mais operação.

### Quando decidir

Antes de começar a fase de testes com a primeira academia piloto, ou quando o time precisar de prévias para revisar PRs, o que vier primeiro.

## Consequências enquanto estiver em aberto

- Nada no código pode depender de recurso exclusivo de uma hospedagem (ex.: APIs proprietárias de borda). Só Next.js padrão.
- Revisão de design acontece rodando local ou pelo Storybook estático (ADR 0009).
