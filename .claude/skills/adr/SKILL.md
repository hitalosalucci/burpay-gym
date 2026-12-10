---
name: adr
description: Registra uma nova decisão de arquitetura em docs/adr, ou substitui uma existente. Use quando uma mudança contraria ou completa um ADR, ou quando pedirem para decidir algo estrutural (biblioteca, pasta, convenção, padrão de dados).
argument-hint: [título da decisão]
---

Registre a decisão: $ARGUMENTS

1. Leia `docs/adr/README.md` e os ADRs relacionados ao assunto.
2. Use o próximo número livre. Copie `docs/adr/0000-modelo.md` para `docs/adr/NNNN-titulo-em-kebab-case.md`.
3. Preencha em português, curto e específico:
   - contexto;
   - decisão, com nomes de pastas, pacotes e convenções;
   - alternativas consideradas;
   - consequências;
   - como saber que está sendo seguida.
4. Deixe com status **Proposto**. Só passa para **Aceito** quando a pessoa confirmar.
5. Se substituir um ADR: no antigo, mude só o status para "Substituído por NNNN".
6. Atualize o índice em `docs/adr/README.md`. Se a decisão mudar a visão geral, atualize também `docs/frontend/ARQUITETURA.md` e o `CLAUDE.md`.
7. Mostre o texto do ADR e pergunte se pode marcar como aceito.
