# 0012. Contratos da API em Zod, compartilhados entre frontend e backend

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** compartilhado
- **Decisores:** time Burpay Gym

## Contexto

O frontend começa com dados simulados e o backend em Node + TypeScript vem depois. Precisamos fixar agora o formato dos dados (academia, aula, check-in, plano…) para que mock, telas e backend concordem, sem gerar código nem escrever o mesmo tipo duas vezes.

## Decisão

- Pacote `@burpay/contracts` em `shared/contracts/`, com **Zod 4**. Cada schema exporta o tipo inferido (`z.infer`).

```
shared/contracts/src/
├─ comum.ts         Id, DataHoraISO, DataISO, Centavos, Paginado<T>, Slug
├─ erros.ts         ErroApi e códigos
├─ academia.ts      Academia, EnderecoAcademia, Marca, RegrasAgenda, Modalidade, SLUGS_RESERVADOS
├─ pessoa.ts        Usuario (sempre de uma academia), Perfil, Participante
├─ permissoes.ts    Permissao, PERMISSOES_POR_PERFIL, pode()
├─ aula.ts          Aula, AulaDoDia, AulaDetalhe, Vagas, EstadoAulaParaAluno
├─ checkin.ts       Checkin, PedidoCheckin, Cancelamento
├─ fila.ts          PosicaoNaFila
├─ plano.ts         Plano, Assinatura, TrocaDePlano
├─ pagamento.ts     Pagamento, MetodoPagamento ('cartao' | 'pix'), StatusPagamento
├─ aviso.ts         Aviso, Evento, Inscricao
├─ treino.ts        Wod, Ficha, Resultado, Recorde, Conquista
└─ regras/          funções puras de negócio (sem I/O)
   ├─ abertura.ts   janelaDeCheckin(aula, regras, agora)
   ├─ limite.ts     podeFazerCheckin(assinatura, checkinsDaSemana)
   ├─ fila.ts       promoverFila(aula, fila)
   └─ cancelamento.ts prazoSemFalta(aula, regras)
```

Exemplo:

```ts
// shared/contracts/src/academia.ts
export const RegrasAgenda = z.object({
  abertura: z.enum(['24h', '2h', 'livre']),         // quando o check-in abre
  quemVai: z.enum(['fotos', 'numero', 'oculto']),   // o que o aluno vê de quem vai
  fechaAntesMin: z.number().int().min(0),           // check-in fecha X min antes
  cancelarSemFaltaMin: z.number().int().min(0),
  presenca: z.enum(['checkin', 'chamada']),         // modo A ou B
  fila: z.boolean(),
});
export type RegrasAgenda = z.infer<typeof RegrasAgenda>;
```

### Convenções

- **Nomes do domínio em português**, sem acento, em camelCase (`aulaId`, `quemVai`, `corPrincipal`). Termos técnicos em inglês (`service`, `hook`, `adapter`).
- **Enums** em minúsculas (`'checkin_feito'`, `'na_fila'`).
- **Datas e horas** em ISO 8601 com fuso: `2026-12-09T18:00:00-03:00`. Datas sem hora: `2026-12-09`.
- **Dinheiro** em centavos inteiros (`22900` = R$ 229,00). Nunca número com vírgula.
- **Ids** são strings opacas. O frontend não interpreta o formato.
- **Erros:** `{ codigo, mensagem, detalhes? }`. Os códigos são estáveis, por exemplo:
  - `CHECKIN_FORA_DA_JANELA`
  - `PLANO_LIMITE_SEMANAL`
  - `AULA_LOTADA`
  - `JA_NA_FILA`
  - `PAGAMENTO_RECUSADO`
  - `SESSAO_EXPIRADA`
  - `SEM_PERMISSAO`
  
  A `mensagem` é para log. O texto da tela é escrito no frontend a partir do `codigo`.
- **Tudo que pertence a uma academia** carrega `academiaId`. Não há entidade de aluno compartilhada entre academias (ADR 0004).
- **Mudança que quebra contrato** atualiza, no mesmo PR, o schema, as fixtures, o adaptador mock, o adaptador HTTP (se existir) e os testes.
- Se o backend precisar de outra linguagem no futuro, os schemas viram JSON Schema com `z.toJSONSchema()`. A porta fica aberta para OpenAPI sem reescrever nada.

## Alternativas consideradas

- **OpenAPI primeiro** — serve a qualquer linguagem, mas exige geração de código e um arquivo YAML que ninguém testa no dia a dia da fase de mocks.
- **tRPC** — tipos de ponta a ponta sem gerar nada, mas prende o backend a TypeScript e a tRPC, e o backend ainda não está definido.

## Consequências

- O mesmo schema valida fixtures, respostas da API e formulários (com `@hookform/resolvers/zod`).
- As regras de negócio puras têm um lugar só e testes próprios.
- O pacote não pode depender de nada do frontend nem do backend (ADR 0002).

## Como saber que está sendo seguida

- Cobertura de testes de `regras/` ≥ 90%.
- Fixtures de `@burpay/mocks` passam por `Schema.parse` num teste.
- Lint proíbe declarar tipo de entidade da API fora de `@burpay/contracts`.
