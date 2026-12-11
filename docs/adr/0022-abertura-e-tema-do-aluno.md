# 0022. Abertura configurável, boas-vindas e tema escolhido pelo aluno

- **Status:** Aceito
- **Data:** 2026-12-11
- **Área:** frontend e compartilhado
- **Decisores:** dono do produto (aceito em 2026-12-11)
- **Complementado por:** [0023](0023-abertura-entrada-transicoes-por-academia.md) (logo animada, texturas, tela de entrada, transição e carregando da marca)

## Contexto

O PRD prevê uma "tela de abertura" opcional por academia (cor de fundo, imagem, frase), mas o app só tinha uma abertura fixa na cor da marca em `/boas-vindas`. O produto pediu:

- abertura minimalista com o símbolo ou a logo da academia e uma animação de carregamento ligada ao treino, configurável no painel Marca: fundo (cor da marca, outra cor ou gradiente simples), logo, animação e opções curtas;
- na primeira entrada, a abertura vira a primeira tela do onboarding: o aluno escolhe como quer ser chamado (nome ou apelido) e o tema (claro ou escuro);
- o tema começa no da academia, e o aluno pode trocar.

O [0006](0006-marca-em-tempo-de-execucao.md) diz que o tema vem da marca da academia. Esta decisão mantém isso como padrão e abre uma escolha por aparelho.

## Decisão

1. **Contrato.** `Marca.abertura?: AberturaDaMarca` em `@burpay/contracts`, com:
   - `fundo`: `marca`, `cor` ou `gradiente` de duas cores, vertical ou diagonal;
   - `logo`: `simbolo` ou `imagem` com URL (`/` ou `https://`);
   - `animacao`: `chama`, `anilhas`, `pulso`, `cronometro`, `kettlebell` ou `nenhuma`;
   - `mostrarNome`;
   - `velocidade`: `rapida` (1 s) ou `normal` (1,8 s).

   Sem o campo, vale `ABERTURA_PADRAO`.
2. **Cores.** `calcularAbertura(fundo, corPrincipal)` em `@burpay/tokens` escolhe a tinta (branco ou quase preto) pelo melhor contraste no pior ponto do fundo. O painel e o serviço recusam um fundo abaixo de 3:1, a regra de texto grande e gráfico.
3. **Componentes.** `TelaDeAbertura` e `AnimacaoFitness` ficam em `@burpay/ui`:
   - animações só em CSS e SVG, com keyframes em `global.css` (ADR [0010](0010-movimento-css-e-motion.md));
   - o desenho final é o estado parado, que é o que aparece com "reduzir movimento".
4. **Quando aparece.**
   - **Sem sessão:** `/welcome` mostra a abertura e segue para entrar.
   - **Com sessão:** `<AberturaDoApp />` nos layouts das áreas `(aluno)`, `(equipe)` e `(gestao)` mostra a abertura uma vez por aba, controlada por `sessionStorage`. Um script antes da pintura evita que ela pisque numa recarga.
   - **Depois de entrar:** a abertura toca de novo, como transição para dentro do app.
   - **Nunca no cadastro:** as rotas públicas ficam de fora, para as boas-vindas não interromperem o fluxo.
5. **Boas-vindas.**
   - `Sessao.boasVindasPendente` marca a primeira entrada.
   - O aluno grava o apelido por `servicos.sessao.concluirBoasVindas(academia, apelido)`, que o contrato `Apelido` valida: de 2 a 16 letras.
   - Na fase de mocks, o apelido e a marca de boas-vindas ficam no cookie de desenvolvimento `burpay_contas`. Uma conta criada no cadastro começa pendente.
6. **Tema do aluno.**
   - Cookie `burpay_tema` (`claro` ou `escuro`), no escopo da academia (host ou `/<slug>`). O servidor lê o cookie e o HTML já sai no tema certo.
   - Sem cookie, vale o tema da academia.
   - Escolher o mesmo tema da academia apaga o cookie, para uma troca futura da academia valer.
   - O aluno escolhe no onboarding e muda depois em Conta.
7. **Logo enviada.** `servicos.gestao.enviarLogo(ctx, arquivo)` aceita PNG, JPG, WebP ou SVG de até 1 MB.
   - Na fase de mocks, a rota `app/api/dev/arquivos` guarda o arquivo numa pasta temporária e o devolve com `nosniff` e CSP `sandbox`.
   - Na fase 2, um storage devolve a URL.
8. **Rotas de desenvolvimento no modo caminho.** Os cookies da academia valem só em `/<slug>`, então o cliente chama `/<slug>/api/dev/...` e o proxy reescreve para `/api/dev/...`.

## Alternativas consideradas

- **Splash nativo do PWA (manifest)** — só cor e ícone, sem animação nem configuração, e não roda no navegador comum.
- **Animações em Lottie ou vídeo** — mais pesadas, com dependência nova. O PRD pede abertura leve, e o traço em SVG basta para o estilo minimalista.
- **Tema do aluno no backend** — o tema é do aparelho (PRD: "tema, logo e tela de abertura ficam guardados no aparelho"). Um cookie resolve sem esperar a fase 2.
- **Onboarding como rota própria** — perderia a continuidade com a abertura, que o produto pediu.

## Consequências

- Cada academia tem uma abertura própria sem deploy, com prévia ao vivo no painel.
- O onboarding pede uma coisa por tela e não repete o que o cadastro já perguntou.
- O E2E roda com `reducedMotion: 'reduce'`, e a abertura dura meio segundo.
- O PRD pede "sem gradientes decorativos" no tema escuro. O gradiente fica restrito à abertura e é escolha da academia, nunca padrão.
- Na fase 2: storage para a logo, apelido e boas-vindas na conta pelo backend, e saída de `burpay_contas` e `app/api/dev/arquivos`.

## Como saber que está sendo seguida

- Testes:
  - regras: `sugestoesDeApelido`, contrato `Apelido` e `AberturaDaMarca`;
  - `calcularAbertura`;
  - componente `TelaDeAbertura`;
  - `e2e/abertura.spec.ts`: onboarding, tema e editor da abertura.
- Histórias de `TelaDeAbertura` com todas as animações, gradiente, logo e "assentada".
- Animação nova da abertura entra em `ANIMACOES_DA_ABERTURA` e em `AnimacaoFitness`, com estado final parado.
