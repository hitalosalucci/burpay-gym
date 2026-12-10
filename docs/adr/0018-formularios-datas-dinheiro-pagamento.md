# 0018. Formulários, datas, dinheiro e pagamento

- **Status:** Proposto
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** a revisar pelo time Burpay Gym

## Contexto

O app tem formulários de cadastro (conta, dados, saúde), pagamento (cartão e Pix pelo Mercado Pago), configurações do dono (regras, marca, planos) e do super-admin. Tudo usa horário de São Paulo e reais. O backend que processa pagamentos vem na fase 2.

## Decisão proposta

### Formulários

- **React Hook Form** com `@hookform/resolvers/zod`, usando os schemas de `@burpay/contracts` (ADR 0012). Mensagens de erro em português escritas no frontend.
- Campos sempre pelo `Field` de `@burpay/ui` (rótulo, ajuda e erro ligados). Máscaras de celular e CEP com uma função própria pequena, sem biblioteca de máscara.
- Teclado certo no celular: `inputmode="tel"` para celular, `inputmode="numeric"` com `autocomplete="one-time-code"` para o código, e `type="email"`.

### Datas

- **date-fns 4** com `@date-fns/tz`, fuso fixo `America/Sao_Paulo` e locale `pt-BR`.
- Helpers em `@burpay/ui/formatos`:
  - `formatarHora('2026-12-09T18:00:00-03:00')` → `18:00`;
  - `formatarDiaCurto(...)` → `qua 09/12`;
  - `rotuloDoDia(...)` → `HOJE` / `QUI`.
- Nenhuma tela usa `new Date()` direto. O "agora" vem de `agora()` (relógio simulado no mock, relógio real em produção).

### Dinheiro

- Valores em centavos inteiros (ADR 0012). Exibição com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })` via `formatarReais(22900)` → `R$ 229,00`.

### Pagamento

- Interface `PagamentosService` com `pagarComCartao`, `gerarPix`, `acompanhar(pagamentoId)` e `status`.
- **Fase de mocks:** o Pix gera um código fictício e confirma sozinho depois de alguns segundos, como no protótipo ("Esperando o pagamento"). O cartão usa um formulário simulado com o mesmo visual. Recusa sob demanda pela barra de desenvolvimento.
- **Fase 2:** Checkout Bricks do Mercado Pago pelo SDK oficial `@mercadopago/sdk-react`:
  - Card Payment Brick para cartão;
  - Payment Brick para Pix;
  - Status Screen Brick no retorno.
  
  A preferência e o pagamento são criados pelo backend. O frontend só recebe a chave pública da academia.
- O visual dos Bricks é ajustado pelas opções de personalização do próprio SDK, com as cores da academia.

## Alternativas consideradas

- **Formik** — mais antigo e menos ligado ao Zod.
- **Day.js / Luxon** — funcionam, mas o date-fns 4 já resolve fuso horário com funções soltas e importações enxutas.
- **Formulário de cartão próprio na fase 2** — traria o peso da certificação PCI para o produto. Os Bricks evitam isso.

## Consequências

- Mesma validação no formulário, no mock e, depois, no backend.
- Os Bricks do Mercado Pago limitam o visual do campo de cartão ao que o SDK permite personalizar.

## Pontos para revisar

- Confirmar se a academia pode ter conta própria no Mercado Pago (recebimento direto) ou se a plataforma recebe e repassa.
