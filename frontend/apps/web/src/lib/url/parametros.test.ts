import { describe, expect, it } from 'vitest';
import { chavesNaUrl, consulta, literalNaUrl, valorNaUrl } from './parametros';

describe('parâmetros em inglês (ADR 0020)', () => {
  it('traduz chaves e valores na URL', () => {
    expect(consulta({ dia: '2026-12-10', folha: 'quem', aula: 'a1' })).toBe(
      '?day=2026-12-10&sheet=attendees&class=a1',
    );
    expect(consulta({ filtro: null, aluno: '' })).toBe('');
  });

  it('o parser lê o inglês e devolve o valor do código', () => {
    const p = literalNaUrl(['todos', 'em-dia', 'atraso'] as const);
    expect(p.parse('current')).toBe('em-dia');
    expect(p.parse('em-dia')).toBeNull();
    expect(p.serialize('atraso')).toBe('overdue');
  });

  it('mantém ids e palavras sem tradução', () => {
    expect(valorNaUrl('rx')).toBe('rx');
    expect(chavesNaUrl({ dia: 1, outra: 2 })).toEqual({ dia: 'day' });
  });
});
