import { describe, expect, it } from 'vitest';
import { ABERTURA_MAXIMO_MS, fimDaAbertura, gerarBrasas } from './tempo';

describe('fimDaAbertura', () => {
  it('termina a batida em curso antes de sair', () => {
    expect(fimDaAbertura(300, 'bater-asas')).toBe(600);
    expect(fimDaAbertura(700, 'bater-asas')).toBe(1260);
    expect(fimDaAbertura(1300, 'bater-asas')).toBe(1980);
    expect(fimDaAbertura(2100, 'bater-asas')).toBe(2400);
  });

  it('nunca passa de 3 s, nem com os dados atrasados', () => {
    expect(fimDaAbertura(null, 'bater-asas')).toBe(ABERTURA_MAXIMO_MS);
    expect(fimDaAbertura(5000, 'bater-asas')).toBe(ABERTURA_MAXIMO_MS);
    expect(fimDaAbertura(5000, 'sem-movimento')).toBe(ABERTURA_MAXIMO_MS);
  });

  it('acender sai depois de acesa; sem movimento, assim que fica pronto', () => {
    expect(fimDaAbertura(100, 'acender')).toBe(600);
    expect(fimDaAbertura(900, 'acender')).toBe(900);
    expect(fimDaAbertura(50, 'sem-movimento')).toBe(200);
    expect(fimDaAbertura(800, 'sem-movimento')).toBe(800);
  });
});

describe('gerarBrasas', () => {
  it('é estável (mesmo HTML no servidor e no navegador) e fica nos limites', () => {
    expect(gerarBrasas(20)).toEqual(gerarBrasas(20));
    for (const b of gerarBrasas(20)) {
      const sobe = Number.parseInt(b.sobe, 10);
      expect(sobe).toBeGreaterThanOrEqual(340);
      expect(sobe).toBeLessThanOrEqual(580);
    }
  });
});
