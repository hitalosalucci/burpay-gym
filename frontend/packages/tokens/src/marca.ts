import { hexParaRgb, misturar, razaoContraste, rgbParaHex, type Rgb } from './contraste';

export type Tema = 'escuro' | 'claro';
export type Cantos = 'retos' | 'suaves' | 'arredondados';

export interface EntradaMarca {
  corPrincipal: string;
  corSecundaria?: string | undefined;
  tema: Tema;
  cantos: Cantos;
}

export interface Marca {
  tema: Tema;
  cantos: Cantos;
  /** Valor para `data-corners` no <html>; `undefined` = Retos (sem atributo). */
  atributoCantos: 'suaves' | 'arredondados' | undefined;
  cores: {
    accent: string;
    onAccent: string;
    accentInk: string;
    accentSoft: string;
    secondary: string;
  };
  /** Variáveis CSS prontas para o atributo style do <html> ou do contêiner de prévia. */
  variaveis: Record<string, string>;
  contraste: {
    /** Texto em --on-accent sobre --accent. Abaixo de 4,5:1 o painel impede salvar. */
    onAccent: number;
    /** --accent-ink sobre --surface e sobre --bg (o pior dos dois). Sempre ≥ 4,5:1. */
    accentInk: number;
  };
}

export const CONTRASTE_MINIMO = 4.5;

/** Superfícies e tintas de cada tema (espelham tokens.json). */
const SUPERFICIE: Record<Tema, Rgb> = { escuro: [21, 23, 20], claro: [255, 255, 255] };
const FUNDO: Record<Tema, Rgb> = { escuro: [11, 12, 10], claro: [246, 244, 240] };
const PRETO: Record<Tema, Rgb> = { escuro: [11, 12, 10], claro: [22, 19, 15] };
const BRANCO: Rgb = [255, 255, 255];
const SECUNDARIA_PADRAO: Record<Tema, string> = { escuro: '#3DD6C4', claro: '#1D3557' };
const PRINCIPAL_PADRAO = '#C8F03C';

/**
 * Calcula as cores derivadas da marca da academia (ADR 0006).
 * Porta do burpayBrand() do protótipo:
 * - on-accent: preto ou branco, o que der mais contraste sobre a cor principal;
 * - accent-ink: cor principal misturada com branco (escuro) ou preto (claro) até 4,5:1 sobre a
 *   superfície, o fundo (bg) e o accent-soft: os três lugares onde o texto na cor da academia
 *   aparece (o protótipo só conferia a superfície);
 * - accent-soft: cor principal a 14% (escuro) ou 10% (claro) sobre a superfície.
 */
export function calcularMarca(entrada: EntradaMarca): Marca {
  const tema: Tema = entrada.tema === 'claro' ? 'claro' : 'escuro';
  const cantos: Cantos = ['suaves', 'arredondados'].includes(entrada.cantos)
    ? entrada.cantos
    : 'retos';
  const accent = hexParaRgb(entrada.corPrincipal) ?? hexParaRgb(PRINCIPAL_PADRAO)!;
  const secondary = hexParaRgb(entrada.corSecundaria ?? '')
    ? rgbParaHex(hexParaRgb(entrada.corSecundaria!)!)
    : SECUNDARIA_PADRAO[tema];
  const superficie = SUPERFICIE[tema];
  const fundo = FUNDO[tema];
  const escuro = tema === 'escuro';
  // O fundo suave é a cor principal misturada na superfície (card com check-in feito).
  const soft = misturar(superficie, accent, escuro ? 0.14 : 0.1);
  // A tinta da marca é texto sobre a superfície, o fundo da tela e o fundo suave.
  const contrasteDoInk = (c: Rgb) =>
    Math.min(razaoContraste(c, superficie), razaoContraste(c, fundo), razaoContraste(c, soft));

  let ink: Rgb = accent;
  for (let passo = 0; contrasteDoInk(ink) < CONTRASTE_MINIMO && passo < 20;) {
    passo += 1;
    ink = misturar(accent, escuro ? BRANCO : [0, 0, 0], passo * 0.05);
  }

  const preto = PRETO[tema];
  const contrastePreto = razaoContraste(accent, preto);
  const contrasteBranco = razaoContraste(accent, BRANCO);
  const onAccent = contrastePreto >= contrasteBranco ? preto : BRANCO;

  const cores = {
    accent: rgbParaHex(accent),
    onAccent: rgbParaHex(onAccent),
    accentInk: rgbParaHex(ink),
    accentSoft: rgbParaHex(soft),
    secondary,
  };

  return {
    tema,
    cantos,
    atributoCantos: cantos === 'retos' ? undefined : cantos,
    cores,
    variaveis: {
      '--accent': cores.accent,
      '--on-accent': cores.onAccent,
      '--accent-ink': cores.accentInk,
      '--accent-soft': cores.accentSoft,
      '--secondary': cores.secondary,
      '--notice-class': cores.accent,
    },
    contraste: {
      onAccent: Math.max(contrastePreto, contrasteBranco),
      accentInk: contrasteDoInk(ink),
    },
  };
}

/** Marca neutra da plataforma Burpay Gym: grafite, giz e cobalto (antes da academia e no super-admin). */
export const MARCA_PLATAFORMA: EntradaMarca = {
  corPrincipal: '#3D5AFE',
  corSecundaria: '#F3F1EA',
  tema: 'escuro',
  cantos: 'suaves',
};

/** Cores sugeridas no editor de marca do painel (o dono pode digitar qualquer outra). */
export const CORES_SUGERIDAS = ['#C8F03C', '#FF6A13', '#3D5AFE', '#E0322F', '#18B6A4'] as const;
