# 0010. Movimento: CSS primeiro, Motion só onde precisa

- **Status:** Aceito
- **Data:** 2026-12-10
- **Área:** frontend
- **Decisores:** time Burpay Gym

## Contexto

O app tem poucas animações, mas elas importam: a folha da aula subindo, a confirmação do check-in, a troca de dia na agenda e o toast com "Desfazer". O celular de entrada precisa abrir rápido, então cada kilobyte conta.

## Decisão

- **CSS por padrão.** Transições e `@keyframes` usam tokens de duração e curva, adicionados ao `tokens.json`:
  - `--dur-rapida: 120ms`, `--dur-media: 200ms`, `--dur-lenta: 320ms`;
  - `--curva-saida: cubic-bezier(.2,.8,.2,1)`, `--curva-entrada: cubic-bezier(.4,0,1,1)`.
- Entrada e saída dos componentes do Base UI usam os atributos `data-starting-style` e `data-ending-style`, em CSS.
- O gesto de arrastar das folhas é do `Drawer` do Base UI (ADR 0008).
- A faixa de dias da agenda usa rolagem nativa com `scroll-snap`, sem biblioteca.
- **Motion** (`motion/react`) só em três lugares, com carregamento sob demanda (`LazyMotion` + `domAnimation`):
  1. confirmação do check-in (check que aparece com leve escala e o card mudando de estado);
  2. contagem do "Desfazer" no toast;
  3. tela de conquista.
- `prefers-reduced-motion: reduce` desliga deslocamentos e escalas; mantém só mudanças de opacidade.
- Sem transição entre páginas na v1. View Transitions entram depois, com ADR próprio, se fizer falta.

## Alternativas consideradas

- **Motion em tudo** — uma API só, mas o pacote vai para todas as telas.
- **Só CSS** — zero dependência, mas a confirmação do check-in e a contagem ficam trabalhosas e frágeis.

## Consequências

- O custo da biblioteca Motion só aparece nas telas que a usam.
- Quem for animar algo novo começa pelo CSS e justifica no PR se precisar do Motion.

## Como saber que está sendo seguida

- Lint restringe `motion/react` a uma lista de arquivos permitidos.
- Teste E2E roda um fluxo com `reducedMotion: 'reduce'` para garantir que nada depende da animação para funcionar.
