import { describe, expect, it } from 'vitest';
import { CONTRASTE_MINIMO, calcularMarca } from './marca';
import { hexParaRgb, razaoContraste } from './contraste';

const ACADEMIAS = [
  {
    nome: 'Usina Box',
    corPrincipal: '#C8F03C',
    corSecundaria: '#3DD6C4',
    tema: 'escuro',
    cantos: 'retos',
  },
  {
    nome: 'Academia Maré',
    corPrincipal: '#FF6A13',
    corSecundaria: '#1D3557',
    tema: 'claro',
    cantos: 'arredondados',
  },
  {
    nome: 'Forja Barbell Club',
    corPrincipal: '#DF312E',
    corSecundaria: '#F2C230',
    tema: 'escuro',
    cantos: 'suaves',
  },
] as const;

/** Gerador pseudoaleatório com semente, para o teste ser repetível. */
function aleatorio(semente: number) {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

describe('calcularMarca', () => {
  it.each(ACADEMIAS)('$nome: textos com contraste mínimo de 4,5:1', (a) => {
    const m = calcularMarca(a);
    expect(m.contraste.accentInk).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
    expect(m.contraste.onAccent).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
    expect(m.tema).toBe(a.tema);
    expect(m.cantos).toBe(a.cantos);
  });

  it('reproduz os valores do Design System', () => {
    const usina = calcularMarca(ACADEMIAS[0]);
    expect(usina.cores.accentInk).toBe('#C8F03C');
    expect(usina.cores.onAccent).toBe('#0B0C0A');
    const mare = calcularMarca(ACADEMIAS[1]);
    expect(mare.cores.onAccent).toBe('#16130F');
    expect(mare.cores.accent).toBe('#FF6A13');
    expect(mare.atributoCantos).toBe('arredondados');
    expect(usina.atributoCantos).toBeUndefined();
  });

  it('accent-ink sempre chega a 4,5:1 com cores aleatórias, nos dois temas', () => {
    const r = aleatorio(42);
    for (let i = 0; i < 500; i++) {
      const hex =
        '#' +
        Math.floor(r() * 0xffffff)
          .toString(16)
          .padStart(6, '0');
      for (const tema of ['escuro', 'claro'] as const) {
        const m = calcularMarca({ corPrincipal: hex, tema, cantos: 'retos' });
        expect(m.contraste.accentInk, `${hex} ${tema}`).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
        const inkSobreSoft = razaoContraste(
          hexParaRgb(m.cores.accentInk)!,
          hexParaRgb(m.cores.accentSoft)!,
        );
        expect(inkSobreSoft, `${hex} ${tema} sobre soft`).toBeGreaterThanOrEqual(CONTRASTE_MINIMO);
      }
    }
  });

  it('on-accent escolhe o lado de maior contraste e informa a razão real', () => {
    const r = aleatorio(7);
    for (let i = 0; i < 300; i++) {
      const hex =
        '#' +
        Math.floor(r() * 0xffffff)
          .toString(16)
          .padStart(6, '0');
      const m = calcularMarca({ corPrincipal: hex, tema: 'escuro', cantos: 'retos' });
      const real = razaoContraste(hexParaRgb(m.cores.accent)!, hexParaRgb(m.cores.onAccent)!);
      expect(m.contraste.onAccent).toBeCloseTo(real, 5);
      const outro = m.cores.onAccent === '#FFFFFF' ? '#0B0C0A' : '#FFFFFF';
      expect(real).toBeGreaterThanOrEqual(
        razaoContraste(hexParaRgb(m.cores.accent)!, hexParaRgb(outro)!),
      );
    }
  });

  it('usa padrões quando a cor é inválida', () => {
    const m = calcularMarca({ corPrincipal: 'azul', tema: 'claro', cantos: 'x' as never });
    expect(m.cores.accent).toBe('#C8F03C');
    expect(m.cores.secondary).toBe('#1D3557');
    expect(m.cantos).toBe('retos');
    expect(m.variaveis['--notice-class']).toBe(m.cores.accent);
  });
});
