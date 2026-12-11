import { describe, expect, it } from 'vitest';
import { NOITE_DA_ABERTURA, calcularAbertura, CONTRASTE_MINIMO_ABERTURA } from './abertura';

describe('calcularAbertura', () => {
  it('fundo da marca: tinta escura sobre lima, branca sobre azul', () => {
    expect(calcularAbertura({ tipo: 'marca' }, '#C8F03C').tinta).toBe('#0B0C0A');
    expect(calcularAbertura({ tipo: 'marca' }, '#3D5AFE').tinta).toBe('#FFFFFF');
  });

  it('gradiente: a tinta precisa funcionar nas duas pontas', () => {
    const a = calcularAbertura(
      { tipo: 'gradiente', de: '#0B0C0A', ate: '#1D3557', direcao: 'diagonal' },
      '#C8F03C',
    );
    expect(a.tinta).toBe('#FFFFFF');
    expect(a.fundo).toBe('linear-gradient(135deg, #0B0C0A, #1D3557)');
    expect(a.legivel).toBe(true);
  });

  it('gradiente de preto para branco não tem tinta legível', () => {
    const a = calcularAbertura(
      { tipo: 'gradiente', de: '#000000', ate: '#FFFFFF', direcao: 'vertical' },
      '#C8F03C',
    );
    expect(a.contraste).toBeLessThan(CONTRASTE_MINIMO_ABERTURA);
    expect(a.legivel).toBe(false);
  });

  it('expõe as variáveis para o style', () => {
    const a = calcularAbertura({ tipo: 'cor', cor: '#E0322F' }, '#C8F03C');
    expect(a.variaveis['--abertura-fundo']).toBe('#E0322F');
    expect(a.variaveis['--abertura-tinta']).toBe(a.tinta);
  });

  it('textura e foto ficam sob o véu escuro: tinta branca sobre a noite', () => {
    for (const fundo of [
      { tipo: 'textura', textura: 'pedra-vulcanica' },
      { tipo: 'foto', url: '/box.webp' },
    ] as const) {
      const a = calcularAbertura(fundo, '#E01B24');
      expect(a.fundo).toBe(NOITE_DA_ABERTURA);
      expect(a.tinta).toBe('#FFFFFF');
      expect(a.legivel).toBe(true);
    }
  });
});
