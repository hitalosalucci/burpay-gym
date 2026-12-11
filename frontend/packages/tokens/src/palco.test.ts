import { describe, expect, it } from 'vitest';
import { calcularPalco } from './palco';
import { hexParaRgb, razaoContraste } from './contraste';

describe('calcularPalco', () => {
  it('a brasa é a cor principal e a profunda fica perto da do pacote da Box Prata', () => {
    const p = calcularPalco('#E01B24');
    expect(p['--marca-brasa']).toBe('#E01B24');
    // docs/marcas/box-prata/marca.tokens.json: brasa profunda #7A0B12.
    expect(p['--marca-brasa-profunda']).toBe('#7B0F14');
  });

  it('o giz tem contraste alto sobre a noite', () => {
    const p = calcularPalco('#C8F03C');
    expect(
      razaoContraste(hexParaRgb(p['--marca-giz']!)!, hexParaRgb(p['--marca-noite']!)!),
    ).toBeGreaterThan(15);
  });
});
