import { hexParaRgb, razaoContraste, type Rgb } from './contraste';

/** Fundo da abertura (espelha `FundoDaAbertura` de @burpay/contracts). */
export type EntradaFundo =
  | { tipo: 'marca' }
  | { tipo: 'cor'; cor: string }
  | { tipo: 'gradiente'; de: string; ate: string; direcao: 'vertical' | 'diagonal' }
  | { tipo: 'textura'; textura: string }
  | { tipo: 'foto'; url: string };

/**
 * Cor sob a textura ou a foto (ADR 0023). As imagens ficam sempre sob um véu escuro, então a
 * tinta é calculada sobre ela.
 */
export const NOITE_DA_ABERTURA = '#0B0B0D';

export interface Abertura {
  /** Valor de `background` (cor ou linear-gradient). */
  fundo: string;
  /** Tinta do símbolo, do nome e da animação: branco ou quase preto. */
  tinta: string;
  /** Pior contraste da tinta sobre as cores do fundo. */
  contraste: number;
  /** ≥ 3:1: símbolo, nome em letra grande e animação continuam legíveis. */
  legivel: boolean;
  variaveis: Record<string, string>;
}

/** Texto grande e gráficos (WCAG AA): o nome na abertura é display de 40 px ou mais. */
export const CONTRASTE_MINIMO_ABERTURA = 3;

const BRANCO: Rgb = [255, 255, 255];
const PRETO: Rgb = [11, 12, 10];
const TINTAS: readonly [string, Rgb][] = [
  ['#FFFFFF', BRANCO],
  ['#0B0C0A', PRETO],
];

/**
 * Cores da tela de abertura. A tinta é a que tem o melhor "pior caso" sobre as cores
 * do fundo: no gradiente, tem de funcionar nas duas pontas.
 */
export function calcularAbertura(fundo: EntradaFundo, corPrincipal: string): Abertura {
  const paradas =
    fundo.tipo === 'marca'
      ? [corPrincipal]
      : fundo.tipo === 'cor'
        ? [fundo.cor]
        : fundo.tipo === 'gradiente'
          ? [fundo.de, fundo.ate]
          : [NOITE_DA_ABERTURA];
  const rgbs = paradas.map((h) => hexParaRgb(h) ?? PRETO);
  let melhor = TINTAS[0]!;
  let melhorContraste = 0;
  for (const t of TINTAS) {
    const pior = Math.min(...rgbs.map((c) => razaoContraste(t[1], c)));
    if (pior > melhorContraste) {
      melhor = t;
      melhorContraste = pior;
    }
  }
  const css =
    fundo.tipo === 'gradiente'
      ? `linear-gradient(${fundo.direcao === 'vertical' ? '180deg' : '135deg'}, ${fundo.de}, ${fundo.ate})`
      : paradas[0]!;
  return {
    fundo: css,
    tinta: melhor[0],
    contraste: melhorContraste,
    legivel: melhorContraste >= CONTRASTE_MINIMO_ABERTURA,
    variaveis: { '--abertura-fundo': css, '--abertura-tinta': melhor[0] },
  };
}
