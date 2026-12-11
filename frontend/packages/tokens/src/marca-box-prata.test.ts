import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { CONTRASTE_MINIMO, calcularMarca } from './marca';

/** Resultado esperado que veio no pacote da marca (docs/marcas/box-prata/marca.tokens.json). */
const esperado = JSON.parse(
  readFileSync(join(__dirname, '../../../../docs/marcas/box-prata/marca.tokens.json'), 'utf8'),
).app as Record<string, string>;

describe('calcularMarca · Box Prata (ADR 0023)', () => {
  const m = calcularMarca({
    corPrincipal: '#E01B24',
    corSecundaria: '#C7CCD3',
    tema: 'escuro',
    cantos: 'suaves',
  });

  it('accent, on-accent e secondary batem com os tokens da marca', () => {
    expect(m.cores.accent).toBe(esperado.accent);
    expect(m.cores.onAccent).toBe(esperado['on-accent']);
    expect(m.cores.secondary).toBe(esperado.secondary);
  });

  it('ink e soft seguem o ADR 0006 (calculados sobre --surface), não o valor do pacote', () => {
    // O pacote calculou sobre o fundo noite; o app garante 4,5:1 também sobre --surface.
    expect(m.contraste.accentInk).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
    expect(m.cores.accentInk).toBe('#E8545B');
    expect(m.cores.accentSoft).toBe('#311816');
  });
});
