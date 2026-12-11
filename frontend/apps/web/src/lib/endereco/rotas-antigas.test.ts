import { describe, expect, it } from 'vitest';
import { rotaAtual } from './rotas-antigas';

describe('rotas antigas (ADR 0020)', () => {
  it.each([
    [
      '/agenda',
      '?dia=2026-12-10&aula=a1&folha=quem',
      '/schedule?day=2026-12-10&class=a1&sheet=attendees',
    ],
    ['/entrar', '?volta=%2Fagenda', '/sign-in?next=%2Fagenda'],
    ['/convite/ABC123', '', '/invite/ABC123'],
    ['/cadastro/pagamento', '', '/sign-up/payment'],
    ['/recepcao/baixa', '?aluno=us-rafa', '/front-desk/payment?student=us-rafa'],
    ['/professor/aulas/a1/chamada', '', '/coach/classes/a1/attendance'],
    ['/painel/equipe', '', '/dashboard/team'],
    ['/equipe/conta', '', '/staff/account'],
    ['/painel/avisos/novo', '?publico=em-risco', '/dashboard/notices/new?audience=at-risk'],
    ['/academias/nova', '', '/gyms/new'],
  ])('%s%s → %s', (rota, busca, nova) => {
    expect(rotaAtual(rota, busca)).toBe(nova);
  });

  it('rota nova não redireciona', () => {
    expect(rotaAtual('/schedule', '?day=2026-12-10')).toBeNull();
    expect(rotaAtual('/')).toBeNull();
    expect(rotaAtual('/coach/wod')).toBeNull();
  });
});
