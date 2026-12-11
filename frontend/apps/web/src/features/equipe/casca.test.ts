import { describe, expect, it } from 'vitest';
import { abaDaEquipe } from './casca';

describe('abaDaEquipe', () => {
  it('destaca a aba de origem', () => {
    expect(abaDaEquipe('/coach')).toBe('hoje');
    expect(abaDaEquipe('/coach/classes/a1')).toBe('hoje');
    expect(abaDaEquipe('/front-desk')).toBe('hoje');
    expect(abaDaEquipe('/coach/schedule')).toBe('agenda');
    expect(abaDaEquipe('/coach/wod')).toBe('treinos');
    expect(abaDaEquipe('/coach/students/x/program')).toBe('alunos');
    expect(abaDaEquipe('/front-desk/payment')).toBe('cobrancas');
    expect(abaDaEquipe('/staff/account')).toBe('mais');
  });

  it('esconde a barra na chamada e no cadastro do balcão', () => {
    expect(abaDaEquipe('/coach/classes/a1/attendance')).toBeNull();
    expect(abaDaEquipe('/front-desk/sign-up')).toBeNull();
  });
});
