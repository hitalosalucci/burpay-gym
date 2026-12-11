# Box Prata: movimento e fogo

Este documento é o roteiro para programar a abertura (splash), a tela de entrada, o carregando e a transição. Os tempos e as curvas são os mesmos do canvas (página **Movimento**) e de [`css/marca-movimento.css`](css/marca-movimento.css). Para ver funcionando, abra [`demo/abertura.html`](demo/abertura.html) e [`demo/entrada.html`](demo/entrada.html) no navegador.

## Princípios

- Só `transform`, `opacity` e `filter` animam. Nada de animar `top`, `height` ou `background-position`.
- CSS primeiro (ADR 0010). O fogo e as asas não precisam do Motion.
- **Um toque pula** qualquer uma destas telas. Ninguém espera a fênix para treinar.
- A abertura dura **no máximo 3 s**. Se os dados chegarem antes, ela termina a batida em curso e sai, sem cortar no meio.
- Com `prefers-reduced-motion: reduce`:
  - a logo aparece parada, com fade de 200 ms;
  - o fogo fica parado;
  - não há brasas.
- O fogo **pausa** quando o app vai para segundo plano (`visibilitychange`). Com `navigator.getBattery()` abaixo de 20%, ou com o modo economia, liga `data-pausado` no palco.
- Sem som e sem vibração.
- Texto nunca fica direto sobre a chama. Sempre há um véu escuro por trás.

## 1. Abertura (splash)

Aparece por cima do app na primeira carga da sessão, enquanto a sessão e a agenda carregam. No iPhone instalado como PWA, o sistema mostra antes a imagem estática de inicialização (ADR 0005). Ela deve ser o primeiro quadro da abertura: pedra escura sem logo. Assim a passagem para a abertura animada não pisca.

### Camadas, de trás para frente

| # | Camada | Como é | Movimento |
|---|---|---|---|
| 1 | Pedra | `pedra-vulcanica.webp` cobrindo a tela, opacidade 60% | Parada. Véu de cima para baixo: 55% de preto no topo, 10% embaixo. |
| 2 | Calor | Gradiente radial brasa (`#E01B24` 55% → `#7A0B12` 25% → transparente), ancorado no pé da tela, com 70% da altura | Opacidade de 55% a 100%, ida e volta em 2,2 s, `ease-in-out`. |
| 3 | Chama B | `fogo.webp` espelhado (`scaleX(-1)`), 124% de largura, 48% de altura, ancorado no pé, `mix-blend-mode: screen`, opacidade 70% | Anda 10 px para os lados, sobe 12 px e encolhe de 104% para 95% na vertical. Leva 3,4 s, ida e volta, começando 1,2 s adiantada. |
| 4 | Chama A | `fogo.webp` normal, 56% de altura, `screen` | Sobe 16 px e estica de 100% para 108% na vertical em 2,6 s, ida e volta. Também tremula (80% a 100% de opacidade) a cada 1,7 s. |
| 5 | Véu da logo | Radial escuro (88% → 0) atrás da logo | Parado. |
| 6 | Brasas | 20 pontos de 1,2 a 2,4 px. As cores são fagulha `#FF7A3D`, `#FFB15C` e neon `#FF3B3B`. | Cada uma sobe de 340 a 580 px em 3,2 a 6 s e desvia até 26 px para o lado. Opacidade: 0 → 100% (15%) → 70% (70%) → 0. Atrasos aleatórios. |
| 7 | Logo | Três camadas da logo oficial: asa esquerda, asa direita e corpo | Veja a sequência abaixo. |
| 8 | Frase e local | "SUPERE SEUS LIMITES" (Barlow Condensed 700, 17 px, espaçamento 6 px) e "JERÔNIMO MONTEIRO · ES" (12 px, espaçamento 4 px, com sombra) | A frase entra em 1 200 ms. |
| 9 | Barra | Trilho de 120 × 3 px, preenchimento brasa | Enche até 2 400 ms. Depois, se ainda carrega, fica cheia até a saída. |

As máscaras das chamas são `linear-gradient(to top, #000 0%, #000 28%, rgba(0,0,0,.55) 55%, transparent 100%)`. Por isso o fogo "nasce" forte no pé e some antes da logo.

### Sequência da logo (`animacao: "bater-asas"`)

| Tempo | O que acontece | Valores |
|---|---|---|
| 0 → 600 ms | A fênix acende | opacidade 0 → 1; escala .9 → 1; sobe 12 px; brilho 30% → 100%. Curva `cubic-bezier(.2,.7,.2,1)`. |
| 600 ms | Brilho no máximo | `brightness(1.35)`, que cai para 1 até 1 980 ms |
| 900 ms | 1ª batida, descida | asas giram 10° para baixo a partir dos ombros; o corpo sobe 5 px |
| 1 260 ms | Subida | asas 6° para cima; o corpo desce 2 px |
| 1 620 ms | 2ª batida, descida | asas 9° para baixo; o corpo sobe 4 px |
| 1 980 ms | Subida | asas 4° para cima |
| 2 400 ms | Pousa | asas em 0°; começa a respiração |
| 2 400 ms → fim | Respiração | asas ±2° em 3 s, em laço, até os dados chegarem |
| Saída | Some | opacidade 1 → 0 em 300 ms, `cubic-bezier(.4,0,1,1)`; o app aparece por baixo |

As curvas das asas usam `cubic-bezier(.45,0,.25,1)` entre cada ponto.

A asa esquerda desce com rotação negativa e a direita com positiva:

| Camada | Pivô (`transform-origin`) |
|---|---|
| Asa esquerda | `43.58% 44.98%` |
| Asa direita | `55.95% 44.98%` |

Os pivôs são os ombros na imagem de 1487 × 996 px. As três camadas têm o mesmo tamanho e ficam empilhadas na ordem asa esquerda, asa direita, corpo. O corpo fica por cima e esconde a raiz das asas e o nome.

### Variações

- `acender`: só o primeiro passo (0 a 600 ms), sem batidas. Depois o brilho respira (`brightness` 1 → 1.15 → 1, em 2,6 s).
- `sem-movimento`: a logo aparece em 200 ms. O fogo e as brasas continuam, se estiverem ligados.
- `fundo: "fogo"`: a chama A passa para 82% da altura e a B para 74%. Não há pedra.
- `fundo: "noite"`: sem pedra. O fogo segue a opção "Fogo subindo".
- `fundo: "foto"`: a foto do box entra no lugar da pedra, com véu de 70% no topo e 55% no meio.
- `animacaoPropria` (Lottie): substitui a camada 7. Toca uma vez e congela no último quadro.

### Como as camadas das asas foram feitas

As camadas saíram de `logo-oficial-transparente.png`, no tamanho original de 1487 × 996 px:

- **Asa esquerda:** polígono do topo até a linha de cima do nome (y ≈ 551), com borda suavizada de 9 px.
- **Asa direita:** o mesmo polígono espelhado no eixo x = 740.
- **Corpo:** todo o resto. Nome, lâmina, cauda, cabeça e peito ficam parados.
- **Letras:** ficaram opacas para a asa não aparecer através do metal quando desce.

Se a dona trocar a logo, as camadas precisam ser refeitas, primeiro à mão e na fase 2 por um script no backend. Até lá, a abertura usa "Acender".

## 2. Tela de entrada (boas-vindas e login)

Mesma linguagem, só que mais calma, porque a pessoa vai ler e tocar.

- **Fundo `fogo`:**
  - pedra a 55% nos primeiros 560 px;
  - calor radial atrás de y 300 a 600;
  - as duas chamas em uma **faixa** de 400 px a partir de y 200, com máscara que some para cima e para baixo (`transparent 0%, #000 18%, #000 38%, rgba(0,0,0,.5) 62%, transparent 100%`);
  - véu que leva tudo a `#0B0B0D` antes do texto.
- **Tempos mais lentos:** chama A com 3,2 s e tremulação de 2,1 s; chama B com 4,2 s, começando 1,6 s adiantada. Os deslocamentos são de 8 a 12 px.
- **Logo oficial:** 320 px no topo (y 92), parada, com véu escuro atrás.
- **Botões:**
  - ENTRAR é sólido em brasa, com sombra vermelha suave (`0 8px 28px rgba(224,27,36,.35)`);
  - "Tenho um convite" tem contorno e fundo `rgba(11,11,13,.6)`.
- **Login (celular e código):**
  - pedra a 40% no topo, sumindo;
  - fogo parado a 50% no pé da tela;
  - logo oficial com 210 px.
  - Nada se move enquanto a pessoa digita.
- **Fogo em movimento desligado:** as chamas ficam no primeiro quadro.

## 3. Carregando (dentro do app)

Usa o **símbolo oficial em três camadas** (`camadasSimbolo`): a fênix sem o nome, recortada da logo.

| Camada | Pivô (`transform-origin`) |
|---|---|
| Asa esquerda | `43.43% 74.67%` |
| Asa direita | `56.57% 74.67%` |

- **Quando aparece:** em esperas acima de 400 ms e no "puxar para atualizar". Fica acima do esqueleto da tela.
- **Tamanho:** 104 px de largura (cerca de 45 px de altura).
- **Batida em laço de 1,1 s**, curva `cubic-bezier(.45,0,.25,1)`:
  - 0%: asas a 0° e corpo parado;
  - 40%: asas a −14° (esquerda) e +14° (direita), e o corpo sobe 6% da altura;
  - 80%: asas a +8° e −8°, e o corpo desce 3%;
  - 100%: volta a 0.
- **Texto:** "Atualizando a agenda" (ou o nome do recurso), 14 px, cor `--text-muted`.
- **Esqueleto:** o brilho passa da esquerda para a direita em 1,4 s.
- **Com "reduzir movimento":** símbolo parado, esqueleto parado e só o texto.

## 4. Transição (comemoração curta)

Toca depois de entrar, depois do check-in e, se a dona ligar, ao salvar um resultado. Dura 1,2 s. É uma sobreposição, não uma troca de página: o ADR 0010 continua sem transição entre rotas.

O **estilo `fenix-voando`** usa o símbolo oficial com 310 px de largura e as asas batendo rápido (o mesmo ciclo do carregando, em 0,55 s):

| Tempo | O que acontece |
|---|---|
| 0 ms | símbolo a 55%, 90 px abaixo do lugar, transparente |
| 150 ms | aparece |
| 600 ms | escala 100%, 6 px acima do lugar |
| 900 ms | brilho vermelho no máximo atrás dela (radial `#E01B24` 55%); a fênix sobe até 34 px acima, a 112% |
| 1 200 ms | texto entra, por exemplo "CHECK-IN FEITO" e "Hoje, 18:00 · Coach Yasmin". Um toque segue para a próxima tela. |

- **Estilo `foto`:** a foto do box tem zoom de 108% para 100% em 3 s, com véu escuro. O símbolo bate asas com 220 px de largura, e o texto sobe 14 px.
- **Com "reduzir movimento":** só o texto, com fade.

## Orçamento de peso

| Arquivo | Tamanho |
|---|---|
| `fogo.webp` (1600 px) | 57 KB |
| `pedra-vulcanica.webp` (1200 px) | 168 KB |
| Camadas das asas da logo (800 px, WebP) | 43 + 43 + 65 KB |
| Camadas do símbolo (600 px, WebP) | 30 + 30 + 15 KB |
| Horizontal (900 px, WebP) | 42 KB |
| Logo oficial (800 px, WebP) | 144 KB |

- **Total da abertura:** cerca de 380 KB, em cache-first por 7 dias (ADR 0005). Na primeira visita, o app pré-carrega esses arquivos com `<link rel="preload" as="image">` no layout da academia.
- **Brasas:** 20 elementos. Em aparelhos com `navigator.hardwareConcurrency <= 4`, use 10.

## Checklist de aceite

- [ ] A abertura nunca passa de 3 s, e um toque fecha na hora.
- [ ] Com `reducedMotion: 'reduce'` (Playwright), nada se move e o fluxo de entrar funciona igual.
- [ ] As asas não mostram corte nem "fantasma" sobre o nome em nenhum quadro.
- [ ] O fogo para com a aba escondida (`document.hidden`).
- [ ] A Box Prata em subdomínio e a Usina em caminho abrem cada uma com a sua marca, sem piscar a cor da outra.
- [ ] O painel salva cada opção, e a prévia "Ver de novo" toca a sequência do início.
