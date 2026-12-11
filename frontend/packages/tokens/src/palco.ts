import { NOITE_DA_ABERTURA } from './abertura';
import { hexParaRgb, misturar, rgbParaHex, type Rgb } from './contraste';

const PRETO: Rgb = [0, 0, 0];
const BRANCO: Rgb = [255, 255, 255];
/** Laranja de fagulha (o mesmo tom da chama da plataforma no escuro). */
const LARANJA: Rgb = [255, 138, 61];
/** Texto claro das telas de marca. */
export const GIZ_DO_PALCO = '#F2F2EF';

/**
 * Cores das telas de marca (abertura, entrada, transição, carregando; ADR 0023), tiradas da cor
 * principal: a brasa é a própria cor, a profunda aquece o pé da tela, a fagulha pinta as brasas
 * e o neon dá o brilho. O palco é sempre escuro, então o texto é o giz.
 */
export function calcularPalco(corPrincipal: string): Record<string, string> {
  const brasa = hexParaRgb(corPrincipal) ?? [224, 27, 36];
  return {
    '--marca-noite': NOITE_DA_ABERTURA,
    '--marca-giz': GIZ_DO_PALCO,
    '--marca-brasa': rgbParaHex(brasa),
    '--marca-brasa-profunda': rgbParaHex(misturar(PRETO, brasa, 0.55)),
    '--marca-fagulha': rgbParaHex(misturar(brasa, LARANJA, 0.7)),
    '--marca-neon': rgbParaHex(misturar(brasa, BRANCO, 0.18)),
  };
}
