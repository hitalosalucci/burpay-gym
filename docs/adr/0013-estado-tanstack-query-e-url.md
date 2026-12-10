# 0013. Estado: TanStack Query para dados, URL para estado de tela

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

A agenda é a tela mais usada. O check-in precisa parecer instantâneo, funcionar com internet ruim e permitir desfazer. O aluno usa muito o gesto de voltar do celular, que precisa fechar a folha aberta em vez de sair da agenda.

## Decisão

### Dados do servidor: TanStack Query v5

- Todo dado vindo dos serviços (ADR 0011) passa por hooks com TanStack Query. As chaves vêm de uma fábrica única em `data/chaves.ts`:

```ts
export const chaves = {
  aulas: {
    doDia: (academia: string, dia: string) => ['aulas', academia, 'dia', dia] as const,
    detalhe: (academia: string, id: string) => ['aulas', academia, 'detalhe', id] as const,
    quemVai: (academia: string, id: string) => ['aulas', academia, 'quem-vai', id] as const,
  },
  // …
};
```

- **Tempo de validade padrão:**
  - agenda e aula: 30 s;
  - academia, regras e planos: 5 min;
  - `retry: 1`;
  - recarregar ao voltar para o app (`refetchOnWindowFocus`), que no celular é a volta do segundo plano.
- **Mutações otimistas** em check-in, cancelamento, entrar e sair da fila: o card muda na hora; se o servidor recusar, volta ao estado anterior e mostra o erro pelo `codigo` (ADR 0012).
- **Desfazer:** o cancelamento aparece na hora e só é enviado depois de 5 s. Tocar em "Desfazer" antes disso descarta o envio.
- **Offline:** cache persistido em IndexedDB (`@tanstack/query-async-storage-persister` + `idb-keyval`), com validade de 24 h e invalidado a cada versão nova do app. Mutações feitas sem internet ficam pausadas e são enviadas quando a conexão volta.

### Estado de tela: URL com `nuqs`

- O estado que o aluno espera rever ao voltar fica na URL, com tipos, via `nuqs`:
  - `?dia=2026-12-10`: dia escolhido na faixa;
  - `?modalidade=crossfit`: filtro;
  - `?aula=<id>`: folha da aula aberta;
  - `?folha=quem-vai`: segunda folha, com a lista de quem vai.
- Como a folha aberta está na URL, **o gesto de voltar fecha a folha**. Link compartilhado abre a mesma aula.
- Estado passageiro (campo digitando, menu aberto) fica em `useState`. Formulários usam React Hook Form (ADR 0018).
- **Sem store global** (Redux, Zustand) na v1. Se surgir necessidade real, entra por novo ADR.

## Alternativas consideradas

- **TanStack Query + Zustand** — uma store a mais sem caso de uso que a URL e o Query não resolvam.
- **Redux Toolkit + RTK Query** — tudo num lugar, mas com mais código para o mesmo resultado.

## Consequências

- Recarregar a página ou abrir um link mantém dia, filtro e folha.
- O estado otimista exige escrever o "desfazer" de cada mutação. Ele fica junto do hook da mutação.
- O cache persistido precisa ser limpo ao sair da conta (`queryClient.clear()` + limpar a persistência).

## Como saber que está sendo seguida

- Lint proíbe `useQuery`/`useMutation` direto nas telas: só pelos hooks de `data/<recurso>/<recurso>.hooks.ts`.
- E2E: abrir a folha da aula, usar "voltar" do navegador e conferir que a agenda continua no mesmo dia.
- E2E: fazer check-in offline (Playwright `context.setOffline(true)`), voltar a conexão e conferir o envio.
