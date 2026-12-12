# 0023. Abertura, tela de entrada, transições e carregando com a marca de cada academia

- **Status:** Aceito
- **Data:** 2026-12-11
- **Área:** frontend e compartilhado
- **Decisores:** dono do produto e time Burpay Gym (aceito em 2026-12-11)
- **Complementa:** [0022](0022-abertura-e-tema-do-aluno.md). Veio do pacote da Box Prata, onde estava numerado como "0020"; aqui foi renumerado e ajustado aos ADRs do repositório.

## Contexto

A Box Prata (Jerônimo Monteiro, ES) é a primeira academia com identidade forte. A logo oficial mostra uma fênix de fogo. Há texturas de fogo e pedra vulcânica e um painel de referência com splash, login e início. A dona quer:

- que a fênix bata asas na abertura do app;
- fogo na abertura e na tela de login;
- trocar essas escolhas no painel, sem depender do time.

O [0022](0022-abertura-e-tema-do-aluno.md) já deu a cada academia uma abertura configurável (fundo, logo, animação de treino, nome, velocidade). Ele não previa logo animada, texturas, tela de entrada com a marca, comemoração depois de uma ação nem carregando com a marca. O [0010](0010-movimento-css-e-motion.md) diz "sem transição entre páginas na v1".

Identidade, movimento quadro a quadro e dados simulados: [`docs/marcas/box-prata/`](../marcas/box-prata/README.md). Canvas: [`docs/design/box-prata/`](../design/box-prata/README.md).

## Decisão

### Quatro momentos de marca, configurados por academia

1. **Abertura:** a mesma sobreposição do 0022, na primeira carga da aba. Dura no máximo 3 s, e um toque pula.
2. **Tela de entrada:** fundo das boas-vindas (`/welcome`) e do login (`/sign-in`).
3. **Transição:** comemoração de 1,2 s depois de entrar, depois do check-in e, se ligada, ao salvar um resultado. É uma sobreposição, não uma troca de rota; o 0010 continua valendo para as rotas.
4. **Carregando:** símbolo da academia acima do esqueleto, em esperas acima de 400 ms.

Sem os campos novos, tudo fica como no 0022: entrada lisa, transição só com texto, carregando com o esqueleto da plataforma.

### Contrato (`shared/contracts/src/academia.ts`)

Tudo opcional, para as academias atuais continuarem válidas.

```ts
const UrlArquivo = z.string().regex(/^(\/|https:\/\/)/);
const Pivo = z.object({ x: Percentual, y: Percentual }); // "43.58%"

CamadasAsas = { asaEsquerda, asaDireita, corpo: UrlArquivo, proporcao: { largura, altura }, pivoAsaEsquerda, pivoAsaDireita }
Textura     = { id, nome, url: UrlArquivo, padrao: boolean }
LogosDaMarca = { oficial, horizontal, simbolo, prata?, vermelha?, fundoClaro? }

// AberturaDaMarca (0022) ganha:
fundo:  + { tipo: 'textura', textura: id } | { tipo: 'foto', url }    // "noite" é { tipo: 'cor', cor: '#0B0B0D' }
logo:   + { tipo: 'oficial' }                                        // logos.oficial + camadasAsas
animacaoDoLogo?: 'bater-asas' | 'acender' | 'sem-movimento'          // vale com logo 'oficial'
fogo?:   'desligado' | 'baixo' | 'alto'                              // baixo: 56% sobre a textura; alto: 82%, sem textura
brasas?: boolean

// Marca ganha:
logos?, camadasAsas?, camadasSimbolo?, texturas?: Textura[],
entrada?:   { fundo: 'fogo' | 'pedra' | 'foto' | 'liso', textura?: id, fogoEmMovimento, foto: UrlArquivo | null }
transicao?: { momentos: { depoisDeEntrar, depoisDoCheckin, aoSalvarResultado }, estilo: 'simbolo-voando' | 'foto' | 'so-texto', foto }
carregando?: 'simbolo' | 'padrao'
icones?:    { favicon, favicon32, png192, png512, maskable512, apple180 }
```

- `Marca.frase` continua sendo a frase da abertura, agora com no máximo 32 caracteres.
- `animacaoDoLogo` e a `animacao` de treino do 0022 são eixos diferentes. A primeira anima a logo oficial. A segunda é o desenho de carregamento embaixo do símbolo.
- **Recusas** (`.superRefine` em `Marca`):
  - `bater-asas` sem `camadasAsas`;
  - `simbolo-voando` ou `carregando: 'simbolo'` sem `camadasSimbolo`;
  - `logo: 'oficial'` sem `logos`;
  - textura que não está em `texturas`;
  - fundo `foto` sem URL.
- A textura padrão das variantes `textura` e `pedra` é a de `id` `pedra-vulcanica`. A chama usa a de `id` `fogo`. Uma textura enviada pela dona entra em `texturas[]` e pode ser escolhida no lugar.
- Helpers com os padrões: `entradaDaMarca()`, `transicaoDaMarca()` e `carregandoDaMarca()`, como `aberturaDaMarca()`.
- A permissão para editar é `marca:editar`, a mesma do resto da marca.

Os nomes do pacote foram generalizados para servir a qualquer academia: `fenix` virou `simbolo` e `fenix-voando` virou `simbolo-voando`. "Bater asas" continua, porque as camadas são o mecanismo.

### Renderização

- **Só CSS** (ADR 0010):
  - keyframes em `@burpay/ui/src/marca/marca-movimento.css`, a partir de [`docs/marcas/box-prata/css/marca-movimento.css`](../marcas/box-prata/css/marca-movimento.css);
  - animam só `transform`, `opacity` e `filter`;
  - o Motion não entra aqui.
- **Cores:** as cores fixas do CSS de referência viram variáveis (`--marca-*`), alimentadas por `--accent` e pelos tons da identidade passados por estilo inline (dado dinâmico da academia). Isso segue o ADR 0016.
- **Bater asas:** a logo oficial é cortada em três camadas do mesmo tamanho (asa esquerda, asa direita, corpo). As asas giram a partir do pivô do ombro, e o corpo fica por cima. O símbolo tem as mesmas três camadas, usadas no carregando e na transição. Sem camadas, a abertura cai em "Acender", e o carregando usa o esqueleto padrão.
- **Uma só fonte visual:** todas as versões da marca saem da logo oficial. O app não usa desenho paralelo.
- **Fogo:** a mesma textura em duas camadas (uma espelhada), em `mix-blend-mode: screen`, com máscara em gradiente e tremulação de opacidade. Sem vídeo e sem canvas.
- **Componentes** em `@burpay/ui/src/marca/` (ADR 0008; o pacote sugeria `apps/web/src/components/marca/`):
  - `LogoAnimada`, `FundoDeMarca`, `AberturaDaAcademia`, `TransicaoDeMarca` e `CarregandoDaMarca`;
  - cada um com história no Storybook e o seletor de academia (ADR 0009).
- **Quando a abertura aparece:** é a mesma regra do 0022 (uma vez por aba, script anti-pisca).
  - Sai quando a sessão e a primeira consulta ficam prontas, terminando a batida em curso.
  - Nunca passa de 3 s, e um toque fecha na hora.
- **Acessibilidade:**
  - com `prefers-reduced-motion`, tudo fica parado e a logo aparece com fade de 200 ms;
  - a sobreposição tem `aria-label` e não prende o foco;
  - texto nunca fica direto sobre a chama.
- **Bateria:** o fogo pausa com `document.hidden` e com a bateria abaixo de 20% (atributo `data-pausado`). Com `hardwareConcurrency <= 4`, são 10 brasas em vez de 20.
- **Peso:** texturas em WebP de até 200 KB e camadas de até 100 KB cada. A abertura fica perto de 400 KB, cache-first por 7 dias (ADR 0005). O layout faz preload das imagens só quando a academia usa a logo oficial.
- **Ícones:** com `marca.icones`, o app serve os arquivos da academia sem recortar nem redimensionar. Sem eles, continua o ícone gerado com a sigla.

### Cores do app

`calcularMarca` (ADR 0006) não muda. Para a Box Prata:

- `accent #E01B24`, `on-accent #FFFFFF` e `secondary #C7CCD3` batem com `marca.tokens.json › app`;
- `accent-ink` sai `#E8545B` e `accent-soft` sai `#311816`. O pacote esperava `#E6444B` e `#290E0E`.

A diferença vem do cálculo: o app garante 4,5:1 do ink sobre `--surface` e sobre `--bg` (o pior dos dois), e mistura o soft sobre `--surface`. O pacote calculou só sobre o fundo noite. Vale o ADR 0006.

### Mocks

- `@burpay/mocks` ganha a academia `box-prata`:
  - subdomínio `boxprata`, código `PRATA`;
  - tema escuro, cantos suaves, `#E01B24`;
  - dados de [`academia.boxprata.json`](../marcas/box-prata/academia.boxprata.json).
- Os arquivos ficam em `frontend/apps/web/public/marcas/boxprata/`, e os ícones também em `frontend/packages/mocks/src/academias/box-prata/icones/`.
- As outras academias não mudam. É a Box Prata que usa logo oficial, fogo e bater asas.

## Alternativas consideradas

- **Trocar o formato do 0022 pelo do pacote** — apagaria as animações de treino e o gradiente, recém-aceitos, sem ganho para quem não tem logo oficial.
- **Animação própria em Lottie** (`animacaoPropria` no pacote) — exigiria um player e um animador por academia. Fica para depois: por enquanto, só as animações configuráveis do projeto.
- **Vídeo para o fogo** — de 1 a 3 MB, autoplay instável no iPhone e não se adapta às opções do painel.
- **Canvas ou WebGL com partículas** — mais controle, mas custa bateria e código para uma tela de 3 s.
- **Redesenhar a fênix em vetor** — ficou diferente da logo oficial e foi retirado.

## Consequências

- Cada academia pode ter abertura, login e comemorações com a cara dela, sem deploy.
- O painel de marca ganha a seção "Abertura e transições", com prévia em celular para Abertura, Entrada, Transição e Carregando.
- Trocar a logo oficial exige refazer as camadas das asas. Na fase 1 isso é à mão. Na fase 2, o backend gera as camadas ou a abertura cai em "Acender".
- Mais imagens por academia no cache do service worker.

## Como saber que está sendo seguida

- Testes do contrato: padrões, as recusas acima e a Box Prata válida.
- Teste de `calcularMarca` para a Box Prata contra `marca.tokens.json`: igualdade em accent, on-accent e secondary; regras do 0006 em ink e soft.
- Teste de unidade: com relógio falso, a abertura termina em até 3 000 ms, e um clique fecha na hora. O carregando não aparece antes de 400 ms.
- E2E com `reducedMotion: 'reduce'`: o fluxo de entrar funciona, e nenhuma animação roda no palco (`document.getAnimations().length === 0`).
- E2E: Box Prata (subdomínio) e Maré (caminho) abrem cada uma com a sua marca, sem piscar a cor da outra.
- Revisão: `marca-movimento.css` não anima propriedades de layout.
