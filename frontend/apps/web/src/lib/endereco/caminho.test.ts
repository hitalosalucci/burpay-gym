import { describe, expect, it } from 'vitest';
import { caminhoNaAcademia } from './caminho';

describe('caminhoNaAcademia', () => {
  it('tira o prefixo do modo caminho', () => {
    expect(caminhoNaAcademia('/mare', 'mare')).toBe('/');
    expect(caminhoNaAcademia('/mare/schedule', 'mare')).toBe('/schedule');
  });

  it('mantém o caminho no modo subdomínio', () => {
    expect(caminhoNaAcademia('/schedule', 'usinabox')).toBe('/schedule');
    expect(caminhoNaAcademia('/', 'usinabox')).toBe('/');
  });

  it('não confunde slug com começo de outra rota', () => {
    expect(caminhoNaAcademia('/marena/x', 'mare')).toBe('/marena/x');
  });
});
