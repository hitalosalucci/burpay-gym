# Burpay Gym

Burpay Gym é a plataforma de gestão para boxes de CrossFit e academias: check-in nas aulas, frequência semanal do aluno, avisos e mensalidades, com a marca de cada academia. Este sistema é a base de todas as telas do app do aluno, do professor, da recepção, do dono e do super-admin, no celular, no PWA e no desktop.

Slogan: **Menos planilha, mais burpee.**

## Como usar este sistema

- Use sempre os **tokens semânticos** (`--bg`, `--surface`, `--text`, `--accent`…). Os primitivos `lime-*` e `orange-*` existem só para mostrar como a cor da academia vira escala; nunca entram direto numa tela.
- Os dois temas são exemplos: **Escuro** usa a academia demo Usina Box (verde-limão) e **Claro** usa a Academia Maré (laranja). Em produção, `accent`, `accent-ink`, `on-accent` e `secondary` são gerados a partir das cores que cada academia cadastra.
- Fontes: Barlow Condensed (títulos e números) e Barlow (texto), servidas pelo Google Fonts. `components/bundle.css` já importa as duas.
- Cantos: cada academia escolhe um preset, aplicado com `data-corners` na raiz: sem atributo = Retos (0), `suaves` (8 px) e `arredondados` (cards 20 px, botões em pílula).
- Componentes: classes `bp-*` de `components/bundle.css`. Cada componente tem guia e preview na aba Componentes.

## Princípios

1. **Uma cor de ação por tela.** `accent` marca só o que se toca ou o que importa agora: check-in, pagar, confirmar, dia treinado.
2. **Números grandes.** Horário, vagas, meta e sequência em `scoreboard`/`title-1`, sempre tabulares, como placar de box.
3. **Escuro de verdade.** No tema escuro, `bg` é quase preto e as superfícies sobem em degraus pequenos. Sem gradientes.
4. **Fotos só da academia.** Sem banco de imagens. Sem foto, a tela usa tipografia e as formas do sistema.
5. **Objetos de box nos estados.** Anilha, kettlebell, cone e cadeado nos estados de vazio, erro e bloqueio.
6. **Densidade útil.** A home do aluno mostra próxima aula, semana e treino sem rolar.
7. **Movimento curto.** Check-in confirma com um carimbo de 300 ms e vibração leve. Nada em loop.

## Três camadas de token

| Camada | O que é | Quem controla |
| --- | --- | --- |
| Primitivos | Escalas 50–950 geradas em OKLCH a partir das cores da academia, mais os neutros da plataforma | Gerados |
| Semânticos | `bg`, `surface`, `surface-raised`, `border`, `border-strong`, `text`, `text-muted`, `accent`, `on-accent`, `accent-ink`, `accent-soft`, `secondary` e os de situação | Plataforma (neutros e situação) e academia (accent e secondary) |
| Componentes | Classes `bp-*` que só leem semânticos | Plataforma |

Regras automáticas ao publicar uma marca:

- `on-accent` é preto ou branco, o que der mais contraste sobre `accent`.
- `accent-ink` é o `accent` clareado (escuro) ou escurecido (claro) até 4,5:1 sobre `surface`. Ex.: na Maré, o laranja #FF6A13 vira #B84300 quando é texto.
- `success`, `warning`, `danger` e `info` nunca mudam com a marca e sempre vêm com ícone ou texto.

## Cor

- **Situação do plano:** Em dia (`success`), Vence em X dias (`warning`), Em atraso (`danger`), Check-in bloqueado (`danger` sólido).
- **Tipos de aviso:** Geral, Aula, Evento, Pagamento, Treino e Lembrete, cada um com seu `notice-*` no quadrado do ícone.
- **Conquistas:** as cores das anilhas olímpicas marcam o nível: `plate-green` (10 kg), `plate-yellow` (15), `plate-blue` (20), `plate-red` (25).
- **Marca da plataforma:** `platform-graphite`, `platform-chalk` e `platform-cobalt` aparecem só antes de o aluno identificar a academia e no super-admin.

## Tipografia

| Estilo | Uso |
| --- | --- |
| `scoreboard` 96/800 | Horário da próxima aula, meta escolhida |
| `display` 56/800 | CHECK-IN FEITO, conquistas |
| `title-1` 40/800 | Título da tela |
| `title-2` 28/700 | Título de seção |
| `title-3` 22/700 | Nome da aula, título de card |
| `label` 18/700 | Botões e rótulos fortes |
| `body-lg` 17, `body` 15, `body-strong` 15/600 | Texto |
| `caption` 13 | Linha de apoio |
| `overline` 12/600 | PRÓXIMA AULA · HOJE |
| `tab` 11/600 | Só na barra inferior |

Títulos e botões em Barlow Condensed vão em **caixa alta**. Texto corrido nunca vai em caixa alta.

## Espaço, cantos e toque

- Grade de 4 px: `space-1` a `space-18`. Celular: margem lateral `space-4`; desktop: `space-8`.
- Todo controle tem pelo menos `size-touch` (44 px). Botão principal: `size-button` (56 px).
- Cards não têm sombra; só folhas e modais usam `shadow-sheet`.

## Iconografia

Traço de 2 px em grade 24 × 24, pontas retas, sem preenchimento, cor `currentColor`. Nunca emoji. Ícones-base: início, agenda, barra (treino), tendência (evolução), pessoa (conta), sino, megafone (aviso), check, cadeado, QR, busca, chama (sequência), cartão, alerta, relógio, ampulheta, halter.

## Agenda e check-in

A agenda é a tela mais usada. Cada estado tem um ícone fixo e um rótulo curto, sempre juntos.

| Estado | Ícone | Cor | Rótulo |
|---|---|---|---|
| Treinou (presença marcada ou aula passada com check-in) | chama | `streak` | Treinou |
| Check-in feito | check em círculo | `accent-ink` | Check-in feito |
| Aberta | botão | `accent` | CHECK-IN |
| Abre depois | relógio | `text-muted` | Abre 17:00 |
| Lotada / na fila | ampulheta | `warning` | Lotada · fila 3 / 4º na fila |
| Tem aula no dia | halter | `text-muted` | (só no seletor de dias) |
| Fechado | traço | `text-muted` | Fechado |

- `streak` é cor da plataforma, igual em toda academia: a chama sempre quer dizer "você treinou". Nunca use em botão ou fundo grande.
- Duas regras da academia mudam a agenda: **quando o check-in abre** (24 h antes, 2 h antes ou agenda livre de 7 dias) e **quem vai na aula** (fotos e nomes, só o número, não mostrar).
- Fluxo: escolher o dia, tocar no card, confirmar na folha. Depois do check-in, a folha mostra a confirmação e o atalho para o treino. Cancelar tem "Desfazer" por alguns segundos.

## Avisos e textos de apoio

- Diga o que acontece e o que a pessoa faz. Uma frase, duas no máximo: "Pague em até 30 min para garantir a vaga."
- Não explique a regra inteira na tela. Prazos aparecem como hora ("Cancele até 17:00"), não como política.
- Nada de botão que só existe no protótipo. Estados alternativos ficam nos controles da tela, fora dela.

## Voz e conteúdo

- Português do Brasil, falando com **você**. Frases curtas, número antes de palavra: "6 de 16 vagas", "Falta 1 treino".
- Botões dizem a ação: FAZER CHECK-IN, ENTRAR NA FILA, PAGAR COM PIX. Nunca "OK" ou "Enviar".
- Erro diz o que fazer: "Você já usou as 3 aulas da semana. Compre uma avulsa ou espere segunda."
- Tom de box, sem exagero: "Bora pro box." pode; frase motivacional genérica não.

## Componentes

Button, ClassCard, DayPicker, AvatarStack, AttendeesSheet, WeekStrip, StatusChip, StatTile, NoticeRow, Banner, TabBar, TopBar, Field, Segmented, Toggle, PresenceCheck, Steps, ListRow, EmptyState, AchievementBadge e Sheet. Cada um tem guia e preview.

## Não fazer

- Gradiente roxo-azul, vidro fosco, brilho.
- Todos os cards iguais com a mesma sombra.
- Emoji no lugar de ícone, ilustração 3D genérica, mascote.
- Modelos sem camisa em cada card.
- Mais de uma cor forte competindo na mesma tela.
- Situação indicada só por cor.
