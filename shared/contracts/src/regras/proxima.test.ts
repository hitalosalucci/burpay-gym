import { describe, expect, it } from 'vitest';
import type { AulaParaAluno, DiaDaAgenda } from '../aula';
import { proximaAula } from './proxima';

const aula = (
  id: string,
  inicio: string,
  estado: AulaParaAluno['estado'],
  cancelada = false,
  dia = '2026-12-09',
) =>
  ({
    id,
    inicio: `${dia}T${inicio}:00-03:00`,
    fim: `${dia}T${String(Number(inicio.slice(0, 2)) + 1).padStart(2, '0')}${inicio.slice(2)}:00-03:00`,
    estado,
    cancelada,
  }) as AulaParaAluno;
const dia = (aulas: AulaParaAluno[], fechado = false): DiaDaAgenda => ({
  data: '2026-12-09',
  fechado,
  abreEm: null,
  motivo: null,
  aulas,
});
const agora = new Date('2026-12-09T16:50:00-03:00');

describe('proximaAula', () => {
  it('prefere a aula com check-in do aluno, mesmo depois de outra aberta', () => {
    const d = dia([aula('a', '17:00', 'aberta'), aula('b', '19:00', 'checkin_feito')]);
    expect(proximaAula([d], agora)?.id).toBe('b');
  });

  it('sem aula sua, pega a primeira disponível que ainda não acabou', () => {
    const d = dia([
      aula('velha', '07:00', 'encerrada'),
      aula('cancelada', '17:00', 'aberta', true),
      aula('lotada', '18:00', 'lotada'),
      aula('aberta', '19:00', 'aberta'),
    ]);
    expect(proximaAula([d], agora)?.id).toBe('lotada');
  });

  it('mantém a aula em andamento com check-in até ela acabar', () => {
    const d = dia([aula('agora', '16:30', 'checkin_feito')]);
    expect(proximaAula([d], agora)?.id).toBe('agora');
  });

  it('aula aberta hoje vem antes da sua de amanhã', () => {
    const hoje = dia([aula('hoje', '18:00', 'aberta')]);
    const amanha = dia([aula('minha', '07:00', 'checkin_feito', false, '2026-12-10')]);
    expect(proximaAula([hoje, amanha], agora)?.id).toBe('hoje');
    expect(proximaAula([dia([]), amanha], agora)?.id).toBe('minha');
  });

  it('ignora dia fechado e devolve null sem opção', () => {
    expect(proximaAula([dia([aula('x', '18:00', 'aberta')], true)], agora)).toBeNull();
    expect(proximaAula([dia([aula('y', '18:00', 'fechada')])], agora)).toBeNull();
  });
});
