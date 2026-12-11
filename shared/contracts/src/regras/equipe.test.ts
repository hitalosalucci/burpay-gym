import { describe, expect, it } from 'vitest';
import {
  diasEntre,
  gruposDoAluno,
  marcadorDaPessoa,
  pedeAtencao,
  podeEncaixar,
  prazoDaChamada,
  publicacaoDoWod,
  resumoDaChamada,
  situacaoDaChamada,
  situacaoNoBalcao,
  statusDoWod,
  type SinaisDaPessoa,
} from './index';

const nada: SinaisDaPessoa = {
  saude: null,
  diasDeAtraso: 0,
  primeiraAula: false,
  diasSemTreinar: 2,
  aniversarioHoje: false,
  metaBatida: false,
  encaixe: false,
};

describe('marcador da pessoa na lista', () => {
  it('o mais importante vence: saúde, atraso, primeira, volta, aniversário, meta', () => {
    const tudo = {
      ...nada,
      saude: 'Joelho: evitar saltos',
      diasDeAtraso: 6,
      primeiraAula: true,
      diasSemTreinar: 17,
      aniversarioHoje: true,
      metaBatida: true,
    };
    expect(marcadorDaPessoa(tudo).tipo).toBe('saude');
    expect(marcadorDaPessoa({ ...tudo, saude: null })).toEqual({
      tipo: 'atraso',
      texto: 'Plano em atraso · 6 dias',
    });
    expect(marcadorDaPessoa({ ...nada, diasDeAtraso: 1 }).texto).toBe('Plano em atraso · 1 dia');
    expect(marcadorDaPessoa({ ...tudo, saude: null, diasDeAtraso: 0 }).tipo).toBe('primeira');
    expect(marcadorDaPessoa({ ...nada, diasSemTreinar: 17 }).texto).toBe('Voltou após 17 dias');
    expect(marcadorDaPessoa({ ...nada, aniversarioHoje: true }).tipo).toBe('aniversario');
    expect(marcadorDaPessoa({ ...nada, metaBatida: true }).tipo).toBe('meta');
    expect(marcadorDaPessoa({ ...nada, encaixe: true }).tipo).toBe('encaixe');
    expect(marcadorDaPessoa({ ...nada, diasSemTreinar: null }).tipo).toBe('nenhum');
  });

  it('saúde, atraso e volta pedem atenção', () => {
    expect(pedeAtencao({ tipo: 'saude', texto: '' })).toBe(true);
    expect(pedeAtencao({ tipo: 'volta', texto: '' })).toBe(true);
    expect(pedeAtencao({ tipo: 'primeira', texto: '' })).toBe(false);
  });
});

describe('chamada', () => {
  const inicio = '2026-12-09T18:00:00-03:00';
  const fim = '2026-12-09T19:00:00-03:00';
  const em = (h: string) => new Date(`2026-12-09T${h}:00-03:00`);

  it('prazo de 2 horas depois do fim, por padrão', () => {
    expect(prazoDaChamada(fim).toISOString()).toBe(em('21:00').toISOString());
    expect(prazoDaChamada(fim, 1).toISOString()).toBe(em('20:00').toISOString());
  });

  it('antes, aberta, não feita e fechada', () => {
    const s = (h: string, fechadaEm: string | null = null) =>
      situacaoDaChamada({ inicio, fim, agora: em(h), fechadaEm, horasDePrazo: 3 });
    expect(s('17:59')).toBe('antes');
    expect(s('18:00')).toBe('aberta');
    expect(s('22:00')).toBe('aberta');
    expect(s('22:01')).toBe('nao-feita');
    expect(s('23:00', fim)).toBe('fechada');
  });

  it('quem não foi marcado conta como falta', () => {
    expect(resumoDaChamada([{ presente: true }, { presente: false }, { presente: true }])).toEqual({
      presentes: 2,
      faltas: 1,
    });
  });
});

describe('encaixe', () => {
  const base = {
    capacidade: 16,
    ocupadas: 10,
    bloqueado: false,
    jaNaAula: false,
    confirmaLotacao: false,
  };
  it('encaixa com vaga; lotada só com confirmação', () => {
    expect(podeEncaixar(base)).toEqual({ ok: true, motivo: null });
    expect(podeEncaixar({ ...base, ocupadas: 16 })).toEqual({ ok: false, motivo: 'lotada' });
    expect(podeEncaixar({ ...base, ocupadas: 16, confirmaLotacao: true }).ok).toBe(true);
    expect(podeEncaixar({ ...base, capacidade: null, ocupadas: 99 }).ok).toBe(true);
  });
  it('bloqueado por atraso ou já na aula não entra', () => {
    expect(podeEncaixar({ ...base, bloqueado: true }).motivo).toBe('bloqueado');
    expect(podeEncaixar({ ...base, jaNaAula: true, bloqueado: true }).motivo).toBe('ja-na-aula');
  });
});

describe('grupos de alunos', () => {
  const g = (
    semanas: number[],
    diasSemTreinar: number | null,
    diasDeCasa = 200,
    treinaHoje = false,
  ) => gruposDoAluno({ semanas, diasSemTreinar, diasDeCasa, treinaHoje });
  it('em risco: 10 dias sem presença ou última semana 50% abaixo da média', () => {
    expect(g([3, 2, 2, 2], 10)).toEqual(['risco']);
    expect(g([3, 2, 2, 2], 9)).toEqual([]);
    expect(g([4, 4, 2, 1], 3)).toEqual(['risco']);
    expect(g([3, 3, 3, 2], 1)).toEqual([]);
    expect(g([1, 1, 1, 0], 5)).toEqual([]);
    expect(g([0, 0, 0, 0], null)).toEqual([]);
  });
  it('novos no primeiro mês; hoje quando tem check-in no dia', () => {
    expect(g([0, 0, 0, 2], 1, 6, true)).toEqual(['hoje', 'novos']);
  });
});

describe('balcão', () => {
  const b = (diasDeAtraso: number, termoPendente = false, venceEmDias: number | null = 20) =>
    situacaoNoBalcao({ diasDeAtraso, bloqueioAtrasoDias: 5, termoPendente, venceEmDias });
  it('bloqueado, termo, vence e em dia', () => {
    expect(b(6)).toBe('bloqueado');
    expect(b(0, true)).toBe('termo');
    expect(b(2)).toBe('vence');
    expect(b(0, false, 3)).toBe('vence');
    expect(b(0, false, null)).toBe('em-dia');
    expect(b(0)).toBe('em-dia');
  });
});

describe('publicação do WOD', () => {
  it('véspera às 20:00, ou no horário da academia', () => {
    expect(publicacaoDoWod('2026-12-10').toISOString()).toBe(
      new Date('2026-12-09T20:00:00-03:00').toISOString(),
    );
    expect(publicacaoDoWod('2026-12-01', '18:30').toISOString()).toBe(
      new Date('2026-11-30T18:30:00-03:00').toISOString(),
    );
  });
  it('vazio, rascunho, agendado e publicado', () => {
    const publicaEm = new Date('2026-12-09T20:00:00-03:00');
    const antes = new Date('2026-12-09T16:50:00-03:00');
    const depois = new Date('2026-12-09T20:00:00-03:00');
    expect(statusDoWod({ existe: false, publicar: true, publicaEm, agora: antes })).toBe('vazio');
    expect(statusDoWod({ existe: true, publicar: false, publicaEm, agora: depois })).toBe(
      'rascunho',
    );
    expect(statusDoWod({ existe: true, publicar: true, publicaEm, agora: antes })).toBe('agendado');
    expect(statusDoWod({ existe: true, publicar: true, publicaEm, agora: depois })).toBe(
      'publicado',
    );
  });
  it('dias entre datas', () => {
    expect(diasEntre('2026-11-22T12:00:00-03:00', '2026-12-09T12:00:00-03:00')).toBe(17);
  });
});
