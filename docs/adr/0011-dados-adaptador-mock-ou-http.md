# 0011. Dados: serviços com adaptador mock ou HTTP por recurso

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O backend vem numa segunda fase. Até lá, as telas precisam de dados realistas por academia (três marcas de exemplo, regras diferentes, aulas lotadas, fila). Quando o backend chegar, a troca deve acontecer **um recurso por vez**, sem reescrever telas.

## Decisão

### Estrutura

```
frontend/apps/web/src/data/
├─ servicos.ts                 escolhe a implementação de cada recurso
├─ config.ts                   fonte de cada recurso: 'mock' | 'http'
├─ chaves.ts                   chaves do TanStack Query (ADR 0013)
├─ http/cliente.ts             fetch + validação Zod + ErroApi (fase 2)
├─ academias/
│  ├─ academias.service.ts     interface usada pelas telas
│  ├─ academias.mock.ts        implementação com fixtures
│  ├─ academias.http.ts        implementação real (fase 2)
│  └─ academias.hooks.ts       useAcademia(), useRegras()…
├─ aulas/ … checkins/ … fila/ … planos/ … pagamentos/ … avisos/ … eventos/ … treinos/ … pessoas/ … sessao/
```

Exemplo de interface:

```ts
// data/aulas/aulas.service.ts
import type { AulaDoDia, AulaDetalhe, Participante } from '@burpay/contracts';

export interface AulasService {
  listarDoDia(academia: string, dia: string): Promise<AulaDoDia[]>;   // dia = "2026-12-10"
  detalhe(academia: string, aulaId: string): Promise<AulaDetalhe>;
  quemVai(academia: string, aulaId: string): Promise<Participante[]>;
  assinarVagas(academia: string, aulaId: string, aoMudar: (vagas: Vagas) => void): () => void;
}
```

Escolha da fonte por recurso:

```ts
// data/config.ts
export const fonte = {
  academias: process.env.NEXT_PUBLIC_DADOS_ACADEMIAS ?? 'mock',
  aulas:     process.env.NEXT_PUBLIC_DADOS_AULAS ?? 'mock',
  checkins:  process.env.NEXT_PUBLIC_DADOS_CHECKINS ?? 'mock',
  // …um por recurso
} as const;
```

### Regras do adaptador mock

- **Fixtures** em `@burpay/mocks`, por academia:
  - `usina-box` (escuro, endereço por subdomínio);
  - `academia-mare` (claro, academia com ficha no lugar do WOD, endereço por caminho);
  - `forja-barbell` (escuro, regras diferentes).
- Toda fixture é validada com os schemas de `@burpay/contracts` ao carregar. Fixture fora do contrato quebra o teste, não a tela.
- **Relógio simulado:** `agora()` de `@burpay/mocks/relogio`. Começa em quarta, 09/12/2026, 16:50 (America/Sao_Paulo), o mesmo "agora" do protótipo, e pode ser ajustado na barra de desenvolvimento (ADR 0014).
- **Estado que muda** (check-ins, fila, avisos lidos) fica numa store em memória por academia, persistida em `localStorage` (`burpay:mock:<slug>`), para o fluxo sobreviver a recarregar a página. A barra de desenvolvimento tem "Zerar dados".
- **Realismo:** atraso aleatório de 200 a 600 ms e falhas sob demanda pela barra de desenvolvimento (ex.: "falhar o próximo check-in", "sem internet").
- **Regras de negócio** do mock (abertura do check-in em 24 h, 2 h ou agenda livre; limite do plano; promoção da fila; prazo de cancelamento) **não** ficam no mock. São funções puras em `@burpay/contracts/regras` (ADR 0012), e o backend vai usar as mesmas.
- `assinarVagas` no mock emite mudanças por temporizador. Na fase 2, a versão HTTP usa SSE.

### Onde os dados são lidos

- **Server Components** leem só dados estáveis da academia: endereço, marca, regras, modalidades e planos.
- **Tudo que o usuário altera** (agenda, check-in, fila, pagamentos, avisos) é lido e alterado no cliente pelo TanStack Query.
- Motivo: no modo mock, o estado que muda vive no navegador. Se o servidor também lesse esses dados, haveria duas versões da verdade. Quando o backend existir, dá para pré-carregar no servidor (`HydrationBoundary`) sem mudar as telas.

### Trocar um recurso para a API (fase 2)

1. O endpoint do backend segue o schema de `@burpay/contracts`.
2. Escrever `<recurso>.http.ts` com o `cliente.ts`, que valida a resposta com Zod.
3. Rodar a **mesma suíte de testes de contrato** do recurso contra as duas implementações (`descreverContrato(AulasService)`).
4. Ligar `NEXT_PUBLIC_DADOS_<RECURSO>=http` na prévia e testar os fluxos E2E.
5. Ligar em produção. As fixtures continuam servindo ao Storybook e aos testes.

## Alternativas consideradas

- **MSW interceptando a rede** — o código de busca já seria o final, mas exige configuração extra no servidor do Next e complica a troca por recurso.
- **JSON importado direto nas telas** — mais rápido agora, mas cada tela precisaria ser reescrita quando o backend chegasse.

## Consequências

- As telas não sabem de onde vêm os dados. Só conhecem a interface do serviço e os hooks.
- Cada recurso tem três arquivos para manter durante a transição.
- As regras de negócio são escritas uma vez, testadas sem interface, e reaproveitadas pelo backend.

## Como saber que está sendo seguida

- Lint proíbe importar `@burpay/mocks` em `app/` e em componentes. Só os arquivos `*.mock.ts` e o Storybook podem.
- Lint proíbe `fetch(` fora de `data/http/`.
- Cada serviço tem uma suíte de contrato em `data/<recurso>/<recurso>.contrato.test.ts`.
