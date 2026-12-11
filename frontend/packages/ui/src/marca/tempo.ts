/** Tempos das telas de marca (docs/marcas/box-prata/MOVIMENTO.md, ADR 0023). */
export const ABERTURA_MAXIMO_MS = 3000;
export const ABERTURA_SAIDA_MS = 300;
export const TRANSICAO_MS = 1200;
/** Depois do voo, o texto fica na tela antes de seguir sozinho. */
export const TRANSICAO_TEXTO_MS = 1100;
export const CARREGANDO_ATRASO_MS = 400;

/**
 * Pontos em que a logo está "em repouso" na abertura com bater asas: acesa (600 ms), fim de
 * cada batida (1 260 e 1 980 ms), pousada (2 400 ms) e o teto de 3 s. Sair fora deles cortaria
 * a asa no meio do movimento.
 */
const REPOUSOS_BATER_ASAS = [600, 1260, 1980, 2400, ABERTURA_MAXIMO_MS];

/**
 * Quando a abertura começa a sair, em ms desde que apareceu: no primeiro repouso depois de os
 * dados ficarem prontos, nunca depois de 3 s. `prontoEm` nulo: ainda carregando (vale o teto).
 */
export function fimDaAbertura(
  prontoEm: number | null,
  animacao: 'bater-asas' | 'acender' | 'sem-movimento',
): number {
  if (prontoEm === null) return ABERTURA_MAXIMO_MS;
  // Acender e sem movimento: depois de a logo aparecer, qualquer momento é repouso.
  if (animacao !== 'bater-asas')
    return Math.min(Math.max(prontoEm, animacao === 'acender' ? 600 : 200), ABERTURA_MAXIMO_MS);
  return REPOUSOS_BATER_ASAS.find((r) => r >= prontoEm) ?? ABERTURA_MAXIMO_MS;
}

/** Brasa: posição e ritmo. Sempre os mesmos valores (sem Math.random), para o HTML do servidor bater. */
export interface Brasa {
  x: string;
  sobe: string;
  desvio: string;
  dur: string;
  atraso: string;
  tam: string;
  cor: 'fagulha' | 'neon' | 'clara';
}

/** Pseudoaleatório estável por índice. */
const ruido = (i: number, semente: number) => {
  const v = Math.sin(i * 12.9898 + semente * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** 20 brasas (ou 10 em aparelhos com até 4 núcleos), entre 340 e 580 px de subida. */
export function gerarBrasas(quantas: number): Brasa[] {
  const cores = ['fagulha', 'clara', 'neon'] as const;
  return Array.from({ length: quantas }, (_, i) => ({
    x: `${(4 + ruido(i, 1) * 92).toFixed(1)}%`,
    sobe: `${Math.round(340 + ruido(i, 2) * 240)}px`,
    desvio: `${Math.round((ruido(i, 3) - 0.5) * 52)}px`,
    dur: `${(3.2 + ruido(i, 4) * 2.8).toFixed(2)}s`,
    atraso: `${(-ruido(i, 5) * 6).toFixed(2)}s`,
    tam: `${(1.2 + ruido(i, 6) * 1.2).toFixed(1)}px`,
    cor: cores[i % 3]!,
  }));
}
