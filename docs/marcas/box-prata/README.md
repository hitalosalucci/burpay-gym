# Box Prata: marca e implementação no sistema simulado

Academia de exemplo do Burpay Gym, com identidade própria. Serve para duas coisas:

1. Colocar a Box Prata nos mocks, ao lado de Usina, Maré e Forja.
2. Servir de caso real para a decisão de [ADR 0023](../../adr/0023-abertura-entrada-transicoes-por-academia.md), que dá a cada academia uma abertura, uma tela de entrada, transições e um carregando com a sua marca. Tudo isso é configurado pelo painel do dono.

- **Canvas (fonte visual):** [Box Prata: marca e fluxo](https://claude.ai/artifact/P2DeNQykbkRmriQ4K5v7fk). Uma cópia dos arquivos está em [`docs/design/box-prata/canvas/`](../../design/box-prata/canvas/).
- **Movimento e fogo, quadro a quadro:** [MOVIMENTO.md](MOVIMENTO.md).
- **Dados simulados:** [academia.boxprata.json](academia.boxprata.json).
- **Tokens:** [marca.tokens.json](marca.tokens.json).
- **CSS de referência:** [css/marca-movimento.css](css/marca-movimento.css).
- **Demos que abrem direto no navegador:** [demo/abertura.html](demo/abertura.html) e [demo/entrada.html](demo/entrada.html).

## Quem é a academia

| Campo | Valor |
|---|---|
| Nome | Box Prata |
| Cidade | Jerônimo Monteiro, ES |
| Dona e coach | Yasmin Prata (perfis `dono` e `professor`) |
| Endereço | subdomínio `boxprata` (dev: `boxprata.localhost:3000`) |
| Código da busca | `PRATA` |
| Tema e cantos | escuro, suaves |
| Cor principal / secundária | `#E01B24` / `#C7CCD3` |
| Aluna usada nas telas | Marina Alves, plano 3x por semana, celular (28) 99912-3456 |

O telefone, os preços e as pessoas além da Yasmin são fictícios.

## Identidade

- **Logo oficial:** é o arquivo enviado pela dona (`assets/logos/logo-oficial.png`). Mostra uma fênix de fogo de asas abertas, o nome em prata itálico e uma lâmina vermelha com um V por baixo.
  - Ela manda em tudo: **todas as versões saem dela**, e nenhuma é redesenhada.
  - Foi feita para fundo escuro, porque o fundo preto virou transparência.
  - Sobre fogo, pedra ou foto, ponha um véu escuro atrás. A fênix vermelha some sobre a chama.
- **Versões:**

| Versão | Arquivo | Onde usar |
|---|---|---|
| Colorida (oficial) | `logo-oficial-transparente-800.webp` | abertura, tela de entrada, redes, camiseta, fachada |
| Prata, uma cor | `logo-oficial-prata-800.webp` | gravação, bordado, vídeo em preto e branco; sobre escuro |
| Vermelha, uma cor | `logo-oficial-vermelha-800.webp` | silk, adesivo, marca d'água; sobre escuro |
| Escura, fundo claro | `logo-oficial-escura-800.webp` | impressos, recibos, documentos |
| Horizontal | `horizontal-oficial-900.webp` | topo do app e do painel, e-mail, faixa |
| Símbolo | `simbolo-oficial-600.webp` | carregando, transição, avatar das redes |
| Nome sozinho | `nome-oficial.png` | montar novas peças com o nome em metal |

- **Tamanhos mínimos:** oficial com 160 px de largura, horizontal com 140 px e símbolo com 48 px.
- **Área de proteção:** a altura das letras de BOX PRATA em volta de tudo.
- **Cores:**

| Nome | Valor | Papel |
|---|---|---|
| Brasa | `#E01B24` | cor do app |
| Neon | `#FF3B3B` | brilho da fênix |
| Brasa profunda | `#7A0B12` | calor no pé da tela |
| Fagulha | `#FF7A3D` | brasas e bordas acesas |
| Prata | `#C7CCD3` | secundária |
| Prata escura | `#7D848E` | metal e contornos |
| Noite | `#0B0B0D` | fundo das telas de marca |
| Giz | `#F2F2EF` | texto |

- **Atenção ao vermelho:** a Brasa é parecida com o vermelho de erro da plataforma. Por isso, erro sempre vem com ícone e texto, nunca só pela cor.
- **Letras:**
  - No app, continuam Barlow e Barlow Condensed (ADR 0006: academia não troca fonte).
  - O nome da academia aparece pela imagem da logo.
  - Exo 2 Black Itálico fica só para materiais (camiseta, fachada, redes).
- **Texturas:** fogo (`texturas/fogo.webp`) e pedra vulcânica (`texturas/pedra-vulcanica.webp`). As duas são texturas padrão da marca e podem ser trocadas no painel. As faixas diagonais e o metal escovado da prancha Interface são feitos em CSS, sem imagem.
- **Ícones do app:** a fênix e o nome inteiros, com margem, sobre pedra escura e brilho vermelho. Nada fica cortado:
  - nos ícones de 192, 512 e Apple 180, a fênix ocupa 86% da largura;
  - no maskable 512, a marca cabe no círculo de 80% exigido pelo Android;
  - o favicon (`favicon.ico` com 16, 32 e 48 px, e `favicon-32.png`) usa só o símbolo, sobre um quadrado escuro arredondado.
- **Interface:** o painel de referência virou uma prancha no canvas (Interface e texturas), com botões, ícones em anel, cards de atalho, card de destaque, anel de progresso e barra de abas. Os componentes são os do Burpay Gym; a marca muda só as cores, o brilho e as texturas.

## Opções do painel: Marca › Abertura e transições

Todas ficam em `academia.marca` (contrato em ADR 0023). Os padrões abaixo são os da Box Prata. Salvar aplica na próxima vez que o aluno abrir o app.

> **No código, alguns nomes mudaram** (ADR 0023, que junta este pacote ao ADR 0022). A abertura usa o `AberturaDaMarca` do 0022: `fundo` (pedra) é `{ tipo: 'textura', textura: 'pedra-vulcanica' }`, `fundo` (noite) é `{ tipo: 'cor', cor: '#0B0B0D' }`, o fundo "fogo" é `fogo: 'alto'`, a animação do logo fica em `animacaoDoLogo` e a frase em `marca.frase`. `fenix` virou `simbolo`, e `fenix-voando` virou `simbolo-voando`. Não há `animacaoPropria` (Lottie) por enquanto.

### Logos

| Opção | Campo | O que faz |
|---|---|---|
| Logo oficial | `logos.oficial`, `logos.oficialPng` | Imagem PNG transparente, com pelo menos 1200 px de largura. Aparece na abertura, na tela de entrada e nas redes. O app usa a versão WebP de 800 px. |
| Camadas para bater asas | `camadasAsas.{asaEsquerda, asaDireita, corpo, pivoAsaEsquerda, pivoAsaDireita, proporcao}` | São três PNGs do mesmo tamanho, cortados da logo oficial, mais os pivôs dos ombros em %. Sem as camadas, a opção "Bater asas" fica desabilitada e a abertura usa "Acender". |
| Versões de uma cor | `logos.prata`, `logos.vermelha`, `logos.fundoClaro` | Geradas a partir da oficial. O painel mostra as três para a dona conferir. |
| Horizontal e símbolo | `logos.horizontal`, `logos.simbolo` | Topo do app e do painel; carregando, transição e favicon. |
| Camadas do símbolo | `camadasSimbolo` (mesmo formato de `camadasAsas`) | A fênix sem o nome, em três camadas, para o carregando e a transição. |
| Animação própria (opcional) | `animacaoPropria` (URL de um `.json` Lottie ou `null`) | Se existir, substitui a animação do logo na abertura. O fundo, o fogo e as brasas continuam. |

### Abertura do app (splash)

| Opção | Campo | Valores | Padrão | Descrição |
|---|---|---|---|---|
| Fundo | `abertura.fundo` | `pedra` · `fogo` · `noite` · `foto` | `pedra` | `pedra`: textura vulcânica a 60% com fogo baixo (56% da tela). `fogo`: chama mais alta (82%), sem pedra. `noite`: liso `#0B0B0D`. `foto`: foto do box escurecida (`abertura.foto`). |
| Animação do logo | `abertura.animacao` | `bater-asas` · `acender` · `sem-movimento` | `bater-asas` | `bater-asas` precisa das camadas. `acender`: a logo aparece, cresce de 90% para 100% e brilha. `sem-movimento`: aparece em 200 ms. |
| Fogo subindo | `abertura.fogo` | `true`/`false` | `true` | Liga as duas camadas de chama e o calor no pé da tela. |
| Brasas subindo | `abertura.brasas` | `true`/`false` | `true` | 20 fagulhas sobem do pé da tela. |
| Frase embaixo do logo | `abertura.frase` | texto, até 32 caracteres, ou vazio | `SUPERE SEUS LIMITES` | Sempre em caixa alta. Vazio não mostra nada. |
| Foto do box | `abertura.foto` | URL ou `null` | `null` | Só quando o fundo é `foto`. Foto em pé, com pelo menos 1080 px de altura. |

### Tela de entrada (boas-vindas e login)

| Opção | Campo | Valores | Padrão | Descrição |
|---|---|---|---|---|
| Fundo | `entrada.fundo` | `fogo` · `pedra` · `foto` · `liso` | `fogo` | `fogo`: pedra a 55% com uma faixa de chama (y 200 a 600) que some para cima e para baixo, atrás da logo e acima do texto. `pedra`: só a textura. `foto`: `entrada.foto`. `liso`: `#0B0B0D`. |
| Fogo em movimento | `entrada.fogoEmMovimento` | `true`/`false` | `true` | Desligado, a chama fica parada. Com "reduzir movimento" no aparelho, sempre fica parada. |
| Texturas da marca | `texturas[]` (`{ id, nome, url, padrao }`) | lista | fogo, pedra vulcânica | A dona pode enviar textura própria: JPG ou WebP, 1600 px de largura, até 400 KB. O servidor gera um WebP de até 200 KB. A textura enviada vira opção de fundo na abertura e na entrada. |
| Foto do box | `entrada.foto` | URL ou `null` | `null` | Quando o fundo é `foto`. |

A tela de **login** (celular e código) usa o mesmo fundo de forma discreta:

- pedra a 40% no topo, sumindo para baixo;
- fogo parado a 50% no pé da tela;
- logo oficial com 210 px no topo.

### Transição

| Opção | Campo | Valores | Padrão | Descrição |
|---|---|---|---|---|
| Quando aparece | `transicao.momentos` | `depoisDeEntrar`, `depoisDoCheckin`, `aoSalvarResultado` | sim, sim, não | Uma comemoração de 1,2 s por ação. Um toque pula. |
| Estilo | `transicao.estilo` | `fenix-voando` · `foto` · `so-texto` | `fenix-voando` | `fenix-voando`: o símbolo oficial (três camadas) batendo asas e subindo, com brilho. `foto`: foto do box com zoom lento. `so-texto`: só a frase. |
| Foto do box | `transicao.foto` | URL ou `null` | `null` | Para o estilo `foto`. |

### Carregando

| Opção | Campo | Valores | Padrão | Descrição |
|---|---|---|---|---|
| Ícone de carregamento | `carregando` | `fenix` · `padrao` | `fenix` | `fenix`: o símbolo oficial com 104 px de largura batendo asas (1,1 s) acima do esqueleto da tela. `padrao`: só o esqueleto da plataforma. Aparece em esperas acima de 400 ms e no "puxar para atualizar". |

## Onde cada arquivo vai no código

| Origem (este pacote) | Destino no repositório |
|---|---|
| `assets/**` (menos `referencias/` e os PNG mestres) | `frontend/apps/web/public/marcas/boxprata/**` (URLs `/marcas/boxprata/...`) |
| `assets/icones/*` | também em `frontend/packages/mocks/src/academias/box-prata/icones/` (ADR 0005) |
| `academia.boxprata.json` | vira `frontend/packages/mocks/src/academias/box-prata/` no mesmo formato das outras academias (`academia.ts`, `marca.ts`, `regras.ts`, `aulas.ts`, `pessoas.ts`, `planos.ts`, `avisos.ts`) |
| `css/marca-movimento.css` | `frontend/apps/web/src/components/marca/marca-movimento.css` (ou módulo CSS do componente) |
| `marca.tokens.json` › `app` | resultado esperado de `calcularMarca()` nos testes de `@burpay/tokens` |
| PNG mestres (`logo-oficial*.png`, `fenix-oficial-*.png`, `simbolo-*.png`, `horizontal-oficial.png`, `nome-oficial.png`) | ficam em `docs/marcas/box-prata/assets/`, para gerar versões novas |

## Componentes que nascem disso

- `<AberturaDaAcademia marca={marca} pronto={dadosProntos} />`: a splash. É uma sobreposição de tela cheia montada pelo layout da academia na primeira carga da sessão.
- `<FundoDeMarca tipo="entrada" marca={marca} />`: o fundo das boas-vindas e do login.
- `<TransicaoDeMarca momento="checkin" marca={marca} />`: a comemoração curta.
- `<CarregandoDaMarca marca={marca} />`: a fênix do carregando.
- `<LogoAnimada camadas={marca.camadasAsas | marca.camadasSimbolo} animacao="bater-asas" | "batida" | "voo" />`: as três camadas. A abertura usa as da logo; o carregando e a transição usam as do símbolo.
- No painel, a tela `/dashboard/brand` ganha a aba **Abertura e transições**, com a prévia em celular (Abertura, Entrada, Transição, Carregando) e o botão "Ver de novo".

Os detalhes de tempo, curva e camada de cada um estão em [MOVIMENTO.md](MOVIMENTO.md).
