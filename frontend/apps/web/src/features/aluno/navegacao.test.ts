import { describe, expect, it } from 'vitest';
import { abaDoAluno } from './navegacao';

describe('abaDoAluno', () => {
  it('destaca a aba de origem nas telas internas', () => {
    expect(abaDoAluno('/')).toBe('inicio');
    expect(abaDoAluno('/notices/a1')).toBe('inicio');
    expect(abaDoAluno('/schedule')).toBe('agenda');
    expect(abaDoAluno('/classes/x')).toBe('agenda');
    expect(abaDoAluno('/workout')).toBe('treino');
    expect(abaDoAluno('/progress/records')).toBe('evolucao');
    expect(abaDoAluno('/account/details')).toBe('conta');
    expect(abaDoAluno('/plan')).toBe('conta');
    expect(abaDoAluno('/events/e1')).toBe('conta');
  });

  it('esconde a barra nos fluxos focados', () => {
    for (const c of [
      '/classes/x/confirm',
      '/classes/x/limit',
      '/workout/program',
      '/workout/result/x',
      '/progress/achievements/c1',
      '/plan/change',
      '/plan/cancel',
    ]) {
      expect(abaDoAluno(c), c).toBeNull();
    }
  });
});
