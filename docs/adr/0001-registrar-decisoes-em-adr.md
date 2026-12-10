# 0001. Registrar decisões de arquitetura em ADR

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** compartilhado
- **Decisores:** time Burpay Gym

## Contexto

O Burpay Gym começa pelo frontend, com dados simulados, e o backend em Node + TypeScript entra numa segunda fase. Boa parte do código vai ser escrita com o Claude Code. Quem chegar depois (pessoa ou agente) precisa saber **o que foi decidido, por quê e o que não fazer**, sem depender da memória de uma conversa.

## Decisão

- Cada decisão de arquitetura vira um arquivo em `docs/adr/`, numerado em sequência: `NNNN-titulo-em-kebab-case.md`, seguindo o [modelo](0000-modelo.md).
- Um ADR por decisão. Texto curto, com nomes de pastas, pacotes e convenções que o código precisa seguir.
- Status possíveis: **Proposto** (sugerido, aguardando revisão), **Aceito** (vale como regra), **Em aberto** (decisão adiada, com critérios), **Substituído por NNNN**, **Rejeitado**.
- ADR aceito não é reescrito. Mudou de ideia? Novo ADR que substitui o anterior, e o antigo ganha o status "Substituído por".
- A visão geral, que junta todas as decisões num desenho só, fica em [`docs/frontend/ARQUITETURA.md`](../frontend/ARQUITETURA.md).
- O `CLAUDE.md` da raiz aponta para esses dois lugares e resume as regras do dia a dia.
- Pull request que contraria um ADR aceito precisa trazer o ADR novo junto.

## Alternativas consideradas

- **Um documento único de arquitetura** — fica longo, mistura decisões vivas com antigas e esconde o porquê de cada uma.
- **Decisões só em documento compartilhado fora do repositório** — o agente que escreve o código não lê, e o texto se distancia do código com o tempo.

## Consequências

- O histórico de decisões anda junto com o código, no mesmo pull request.
- O Claude Code lê os ADRs direto do repositório antes de mexer em algo estrutural.
- Exige disciplina: decisão estrutural tomada em conversa só vale depois de virar ADR.

## Como saber que está sendo seguida

- Revisão de PR: mudança de stack, de pasta raiz ou de convenção sem ADR volta para ajuste.
- O índice em [`README.md`](README.md) lista todos os ADRs e o status atual.
