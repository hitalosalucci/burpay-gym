import { describe, expect, it } from 'vitest';
import type { RegrasAgenda } from '../academia';
import {
  avisoDeConfirmacao,
  cpfValido,
  diaISO,
  diasDaSemana,
  emDiaEHora,
  estadoDaAulaParaAluno,
  exigeConfirmacao,
  horaMinuto,
  inicioDaSemana,
  inicioDoDia,
  janelaDeCheckin,
  metaPermitida,
  podeCancelar,
  podeConfirmar,
  podeFazerCheckin,
  posicaoNaFila,
  prazoDeConfirmacao,
  prazoSemFalta,
  promoverFila,
  resumoDaSemana,
  sequenciaDeSemanas,
  situacaoDaJanela,
  vespera,
} from './index';

const REGRAS: RegrasAgenda = {
  abertura: '24h',
  quemVai: 'fotos',
  fechaAntesMin: 10,
  cancelarSemFaltaMin: 60,
  promoverFilaAteMin: 10,
  presenca: 'checkin',
  fila: true,
  avulsaPix: true,
  confirmacaoVespera: { ativa: true, horarios: ['06:00', '07:00'], aviso: '20:00', prazo: '22:00' },
  precoAvulsaCentavos: 4500,
  ranking: true,
  conquistas: true,
  bloqueioAtrasoDias: 5,
  metaMinimaSemanal: 2,
  prazoChamadaHoras: 2,
  diasVisiveis: 7,
  aulasPorDia: 1,
};
const AGORA = new Date('2026-12-09T16:50:00-03:00');
const aula = (
  inicio: string,
  extra: Partial<{ capacidade: number | null; ocupadas: number }> = {},
) => ({
  inicio,
  capacidade: 16,
  ocupadas: 10,
  cancelada: false,
  ...extra,
});

describe('tempo no fuso da academia', () => {
  it('converte dia, hora e semana (segunda a domingo)', () => {
    expect(diaISO('2026-12-10T01:30:00Z')).toBe('2026-12-09');
    expect(horaMinuto('2026-12-09T21:00:00Z')).toBe('18:00');
    expect(inicioDoDia(AGORA).toISOString()).toBe('2026-12-09T03:00:00.000Z');
    expect(inicioDaSemana(AGORA).toISOString()).toBe('2026-12-07T03:00:00.000Z');
    expect(diasDaSemana('2026-12-13T12:00:00-03:00')).toEqual([
      '2026-12-07',
      '2026-12-08',
      '2026-12-09',
      '2026-12-10',
      '2026-12-11',
      '2026-12-12',
      '2026-12-13',
    ]);
    expect(emDiaEHora('2026-12-10', '07:00').toISOString()).toBe('2026-12-10T10:00:00.000Z');
    expect(vespera('2027-01-01')).toBe('2026-12-31');
  });
});

describe('abertura do check-in', () => {
  it('abre 24 h, 2 h ou 7 dias antes e fecha X min antes', () => {
    const a = { inicio: '2026-12-10T18:00:00-03:00' };
    expect(janelaDeCheckin(a, REGRAS).abre.toISOString()).toBe('2026-12-09T21:00:00.000Z');
    expect(janelaDeCheckin(a, { ...REGRAS, abertura: '2h' }).abre.toISOString()).toBe(
      '2026-12-10T19:00:00.000Z',
    );
    expect(janelaDeCheckin(a, { ...REGRAS, abertura: 'livre' }).abre.toISOString()).toBe(
      '2026-12-03T21:00:00.000Z',
    );
    expect(janelaDeCheckin(a, REGRAS).fecha.toISOString()).toBe('2026-12-10T20:50:00.000Z');
  });

  it('diz se está antes, aberta ou fechada', () => {
    const j = janelaDeCheckin({ inicio: '2026-12-09T18:00:00-03:00' }, REGRAS);
    expect(situacaoDaJanela(j, AGORA)).toBe('aberta');
    expect(situacaoDaJanela(j, new Date('2026-12-08T17:00:00-03:00'))).toBe('antes');
    expect(situacaoDaJanela(j, new Date('2026-12-09T17:50:00-03:00'))).toBe('fechada');
  });
});

describe('cancelamento', () => {
  it('cancela sem falta até 60 min antes; depois não cancela', () => {
    const a = { inicio: '2026-12-09T18:00:00-03:00' };
    expect(prazoSemFalta(a, REGRAS).toISOString()).toBe('2026-12-09T20:00:00.000Z');
    expect(podeCancelar(a, REGRAS, AGORA)).toBe(true);
    expect(podeCancelar(a, REGRAS, new Date('2026-12-09T17:10:00-03:00'))).toBe(false);
  });
});

describe('confirmação na véspera', () => {
  const as7 = { inicio: '2026-12-10T07:00:00-03:00' };
  it('só nos horários marcados, com aviso e prazo na véspera', () => {
    expect(exigeConfirmacao(as7, REGRAS)).toBe(true);
    expect(exigeConfirmacao({ inicio: '2026-12-10T18:00:00-03:00' }, REGRAS)).toBe(false);
    expect(
      exigeConfirmacao(as7, {
        confirmacaoVespera: { ...REGRAS.confirmacaoVespera, ativa: false },
      }),
    ).toBe(false);
    expect(avisoDeConfirmacao(as7, REGRAS).toISOString()).toBe('2026-12-09T23:00:00.000Z');
    expect(prazoDeConfirmacao(as7, REGRAS).toISOString()).toBe('2026-12-10T01:00:00.000Z');
  });

  it('confirma até o prazo', () => {
    expect(podeConfirmar(as7, REGRAS, new Date('2026-12-09T20:02:00-03:00'))).toBe(true);
    expect(podeConfirmar(as7, REGRAS, new Date('2026-12-09T22:00:00-03:00'))).toBe(false);
    expect(podeConfirmar({ inicio: '2026-12-10T18:00:00-03:00' }, REGRAS, AGORA)).toBe(false);
  });
});

describe('limite do plano', () => {
  const ativa = { status: 'ativa' as const, diasDeAtraso: 0, emAbertoCentavos: 0 };
  const base = { regras: REGRAS, usadasNaSemana: 0 };

  it('libera com plano ativo dentro do limite', () => {
    expect(podeFazerCheckin({ ...base, assinatura: ativa, limite: { tipo: 'livre' } })).toEqual({
      ok: true,
    });
    expect(
      podeFazerCheckin({
        ...base,
        assinatura: ativa,
        limite: { tipo: 'semana', aulas: 2 },
        usadasNaSemana: 1,
      }),
    ).toEqual({ ok: true });
  });

  it('bloqueia no limite semanal', () => {
    expect(
      podeFazerCheckin({
        ...base,
        assinatura: ativa,
        limite: { tipo: 'semana', aulas: 2 },
        usadasNaSemana: 2,
      }),
    ).toEqual({ ok: false, bloqueio: { motivo: 'limite_semanal', usadas: 2, limite: 2 } });
  });

  it('bloqueia sem plano ou com plano pendente', () => {
    expect(podeFazerCheckin({ ...base, assinatura: null, limite: null })).toMatchObject({
      bloqueio: { motivo: 'sem_plano' },
    });
    expect(
      podeFazerCheckin({
        ...base,
        assinatura: { ...ativa, status: 'pendente' },
        limite: { tipo: 'livre' },
      }),
    ).toMatchObject({ bloqueio: { motivo: 'sem_plano' } });
  });

  it('atraso só bloqueia depois do limite de dias', () => {
    const atrasada = { status: 'atrasada' as const, diasDeAtraso: 3, emAbertoCentavos: 22900 };
    expect(podeFazerCheckin({ ...base, assinatura: atrasada, limite: { tipo: 'livre' } })).toEqual({
      ok: true,
    });
    expect(
      podeFazerCheckin({
        ...base,
        assinatura: { ...atrasada, diasDeAtraso: 6 },
        limite: { tipo: 'livre' },
      }),
    ).toEqual({
      ok: false,
      bloqueio: { motivo: 'atraso', diasDeAtraso: 6, emAbertoCentavos: 22900 },
    });
    expect(
      podeFazerCheckin({
        ...base,
        assinatura: { ...atrasada, status: 'bloqueada' },
        limite: { tipo: 'livre' },
      }),
    ).toMatchObject({ bloqueio: { motivo: 'atraso' } });
  });

  it('meta nunca passa o limite do plano', () => {
    expect(metaPermitida(4, { tipo: 'semana', aulas: 3 })).toBe(3);
    expect(metaPermitida(4, { tipo: 'livre' })).toBe(4);
    expect(metaPermitida(4, null)).toBe(4);
  });
});

describe('fila', () => {
  const fila = [
    { contaId: 'c', desde: '2026-12-09T10:00:00-03:00' },
    { contaId: 'a', desde: '2026-12-09T08:00:00-03:00' },
    { contaId: 'b', desde: '2026-12-09T09:00:00-03:00' },
  ];
  it('ordena pela chegada', () => {
    expect(posicaoNaFila(fila, 'c')).toBe(3);
    expect(posicaoNaFila(fila, 'x')).toBeNull();
  });

  it('promove quem chegou primeiro, até as vagas abertas', () => {
    const r = promoverFila(
      { inicio: '2026-12-09T19:00:00-03:00', capacidade: 16, ocupadas: 15 },
      fila,
      REGRAS,
      AGORA,
    );
    expect(r.promovidos).toEqual(['a']);
    expect(r.restante.map((l) => l.contaId)).toEqual(['b', 'c']);
  });

  it('com vagas ilimitadas promove todos', () => {
    expect(
      promoverFila(
        { inicio: '2026-12-09T19:00:00-03:00', capacidade: null, ocupadas: 30 },
        fila,
        REGRAS,
        AGORA,
      ).promovidos,
    ).toHaveLength(3);
  });

  it('para de promover X min antes da aula e com a fila desligada', () => {
    const a = { inicio: '2026-12-09T17:00:00-03:00', capacidade: 16, ocupadas: 10 };
    expect(promoverFila(a, fila, REGRAS, AGORA).promovidos).toEqual([]);
    expect(
      promoverFila(
        { ...a, inicio: '2026-12-09T19:00:00-03:00' },
        fila,
        { ...REGRAS, fila: false },
        AGORA,
      ).promovidos,
    ).toEqual([]);
  });
});

describe('estado da aula para o aluno', () => {
  const estado = (
    inicio: string,
    extra: Partial<Parameters<typeof estadoDaAulaParaAluno>[0]> = {},
  ) =>
    estadoDaAulaParaAluno({
      aula: aula(inicio),
      regras: REGRAS,
      agora: AGORA,
      meuCheckin: null,
      naFila: false,
      ...extra,
    }).estado;

  it('cobre cada estado do card', () => {
    expect(estado('2026-12-09T18:00:00-03:00')).toBe('aberta');
    expect(estado('2026-12-09T18:00:00-03:00', { meuCheckin: 'feito' })).toBe('checkin_feito');
    expect(estado('2026-12-09T19:00:00-03:00', { naFila: true })).toBe('na_fila');
    expect(
      estado('2026-12-09T19:00:00-03:00', {
        aula: aula('2026-12-09T19:00:00-03:00', { ocupadas: 16 }),
      }),
    ).toBe('lotada');
    expect(estado('2026-12-11T07:00:00-03:00')).toBe('abre_depois');
    expect(estado('2026-12-09T16:55:00-03:00')).toBe('fechada');
    expect(estado('2026-12-09T12:00:00-03:00')).toBe('encerrada');
    expect(estado('2026-12-09T12:00:00-03:00', { meuCheckin: 'feito' })).toBe('treinou');
    expect(
      estado('2026-12-09T18:00:00-03:00', {
        aula: { ...aula('2026-12-09T18:00:00-03:00'), cancelada: true },
      }),
    ).toBe('cancelada');
  });

  it('no modo chamada, só treinou quem o professor marcou', () => {
    const chamada = { ...REGRAS, presenca: 'chamada' as const };
    expect(estado('2026-12-09T12:00:00-03:00', { regras: chamada, meuCheckin: 'feito' })).toBe(
      'encerrada',
    );
    expect(estado('2026-12-09T12:00:00-03:00', { regras: chamada, meuCheckin: 'presente' })).toBe(
      'treinou',
    );
  });

  it('informa quando abre só antes da janela', () => {
    const antes = estadoDaAulaParaAluno({
      aula: aula('2026-12-11T07:00:00-03:00'),
      regras: REGRAS,
      agora: AGORA,
      meuCheckin: null,
      naFila: false,
    });
    expect(antes.abreEm?.toISOString()).toBe('2026-12-10T10:00:00.000Z');
    expect(
      estadoDaAulaParaAluno({
        aula: aula('2026-12-09T18:00:00-03:00'),
        regras: REGRAS,
        agora: AGORA,
        meuCheckin: null,
        naFila: false,
      }).abreEm,
    ).toBeNull();
  });
});

describe('semana e sequência', () => {
  const dia = (
    data: string,
    extra: Partial<{ treinou: boolean; reservado: boolean; falta: boolean; fechado: boolean }> = {},
  ) => ({
    data,
    treinou: false,
    reservado: false,
    falta: false,
    fechado: false,
    ...extra,
  });

  it('marca cada dia e conta o que falta', () => {
    const r = resumoDaSemana({
      hoje: '2026-12-09',
      meta: 3,
      dias: [
        dia('2026-12-07', { treinou: true }),
        dia('2026-12-08', { falta: true }),
        dia('2026-12-09'),
        dia('2026-12-10', { reservado: true }),
        dia('2026-12-11'),
        dia('2026-12-12'),
        dia('2026-12-13', { fechado: true }),
      ],
    });
    expect(r.feitos).toBe(1);
    expect(r.faltam).toBe(2);
    expect(r.dias.map((d) => d.estado)).toEqual([
      'treinou',
      'falta',
      'hoje',
      'reservado',
      'vazio',
      'vazio',
      'fechado',
    ]);
  });

  it('conta semanas seguidas; feriado não quebra', () => {
    const ok = { feitos: 3, meta: 3, diasAbertos: 6 };
    const feriado = { feitos: 1, meta: 3, diasAbertos: 2 };
    const furou = { feitos: 1, meta: 3, diasAbertos: 6 };
    expect(
      sequenciaDeSemanas([furou, ok, feriado, ok], { feitos: 2, meta: 3, diasAbertos: 6 }),
    ).toBe(2);
    expect(sequenciaDeSemanas([ok, ok], { feitos: 3, meta: 3, diasAbertos: 6 })).toBe(3);
    expect(sequenciaDeSemanas([], { feitos: 0, meta: 3, diasAbertos: 6 })).toBe(0);
  });
});

describe('documentos', () => {
  it('valida CPF pelos dígitos verificadores', () => {
    expect(cpfValido('529.982.247-25')).toBe(true);
    expect(cpfValido('52998224724')).toBe(false);
    expect(cpfValido('111.111.111-11')).toBe(false);
    expect(cpfValido('123')).toBe(false);
  });
});
