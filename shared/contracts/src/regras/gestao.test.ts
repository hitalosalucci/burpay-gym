import { describe, expect, it } from 'vitest';
import type { Plano } from '../plano';
import { aplicarAjustes, AjustesDaAcademia } from '../gestao';
import {
  acaoComAluno,
  aulaVisivel,
  edicaoDoPlano,
  faixasDeAtraso,
  janelaDeCheckin,
  leituraDaOcupacao,
  ocupacaoPct,
  pct,
  podeFazerCheckin,
  precosDoPlano,
  situacaoNaGestao,
} from './index';

describe('faixas de atraso', () => {
  it('soma alunos e valores por faixa e ignora quem está em dia', () => {
    const f = faixasDeAtraso([
      { dias: 0, centavos: 100 },
      { dias: 3, centavos: 28900 },
      { dias: 5, centavos: 100 },
      { dias: 6, centavos: 18900 },
      { dias: 30, centavos: 1000 },
      { dias: 31, centavos: 2000 },
    ]);
    expect(f.map((x) => [x.alunos, x.centavos])).toEqual([
      [2, 29000],
      [1, 18900],
      [1, 1000],
      [1, 2000],
    ]);
    expect(f[3]!.rotulo).toBe('Mais de 30 dias');
  });
});

describe('situação e ação na gestão', () => {
  const base = { diasDeAtraso: 0, bloqueado: false, venceEmDias: null, cancelou: false };
  it('bloqueio vence atraso, que vence cancelamento e vencimento', () => {
    expect(situacaoNaGestao({ ...base, diasDeAtraso: 6, bloqueado: true })).toEqual({
      chave: 'bloqueado',
      texto: 'Bloqueado · 6 dias',
      tom: 'perigo',
    });
    expect(situacaoNaGestao({ ...base, diasDeAtraso: 1 }).texto).toBe('Em atraso · 1 dia');
    expect(situacaoNaGestao({ ...base, cancelou: true, venceEmDias: 2 }).chave).toBe('cancelou');
    expect(situacaoNaGestao({ ...base, venceEmDias: 0 }).texto).toBe('Vence hoje');
    expect(situacaoNaGestao({ ...base, venceEmDias: 7 }).chave).toBe('vencendo');
    expect(situacaoNaGestao({ ...base, venceEmDias: 8 }).chave).toBe('em-dia');
  });
  it('a ação segue a situação; quem sumiu recebe aviso', () => {
    expect(acaoComAluno('bloqueado', true)).toBe('cobrar');
    expect(acaoComAluno('atraso', false)).toBe('cobrar');
    expect(acaoComAluno('vencendo', true)).toBe('renovar');
    expect(acaoComAluno('em-dia', true)).toBe('aviso');
    expect(acaoComAluno('cancelou', false)).toBe('abrir');
  });
});

describe('ocupação', () => {
  it('porcentagem das vagas, limitada a 100', () => {
    expect(ocupacaoPct(8, 16)).toBe(50);
    expect(ocupacaoPct(20, 16)).toBe(100);
    expect(ocupacaoPct(3, null)).toBe(0);
  });
  it('aponta o horário que mais lotou, só se lotou ao menos 2 vezes', () => {
    const mapa = {
      dias: ['SEG', 'TER', 'QUA'],
      linhas: [
        { hora: '18:00', celulas: [96, 80, null] },
        { hora: '19:00', celulas: [100, 98, 97] },
        { hora: '20:00', celulas: [100, 40, 10] },
      ],
    };
    expect(leituraDaOcupacao(mapa)).toBe('19:00 lotou em 3 de 3 dias: candidato a horário extra.');
    expect(leituraDaOcupacao({ ...mapa, linhas: [mapa.linhas[2]!] })).toBeNull();
  });
  it('pct sem divisão por zero', () => {
    expect(pct(1, 3)).toBe(33);
    expect(pct(1, 0)).toBe(0);
  });
});

describe('planos', () => {
  const plano: Plano = {
    id: 'p1',
    academiaId: 'a',
    nome: '3x por semana',
    descricao: '',
    limite: { tipo: 'semana', aulas: 3 },
    precos: [
      { periodo: 'mensal', mensalCentavos: 22900, totalCentavos: 22900, parcelasMax: 1 },
      { periodo: 'semestral', mensalCentavos: 20610, totalCentavos: 123660, parcelasMax: 6 },
    ],
    vendaNoApp: true,
  };
  it('edição e preços são inversos', () => {
    const e = edicaoDoPlano(plano);
    expect(e.mensalCentavos).toBe(22900);
    expect(e.aulasPorSemana).toBe(3);
    expect(e.periodos.map((p) => [p.periodo, p.ativo, p.descontoPct])).toEqual([
      ['mensal', true, 0],
      ['trimestral', false, 5],
      ['semestral', true, 10],
      ['anual', false, 15],
    ]);
    expect(precosDoPlano(e)).toEqual(plano.precos);
  });
  it('plano sem mensal deduz a base pelo desconto padrão', () => {
    const anual = { ...plano, limite: { tipo: 'livre' as const }, precos: [plano.precos[1]!] };
    const e = edicaoDoPlano(anual);
    expect(e.mensalCentavos).toBe(22900);
    expect(e.aulasPorSemana).toBe(0);
  });
});

describe('regras configuráveis da agenda', () => {
  it('dias visíveis: hoje é o primeiro dia', () => {
    expect(aulaVisivel('2026-12-15', '2026-12-09', { diasVisiveis: 7 })).toBe(true);
    expect(aulaVisivel('2026-12-16', '2026-12-09', { diasVisiveis: 7 })).toBe(false);
    expect(aulaVisivel('2026-12-11', '2026-12-09', { diasVisiveis: 3 })).toBe(true);
    expect(aulaVisivel('2026-12-12', '2026-12-09', {})).toBe(true);
  });
  it('agenda livre abre o check-in pelos dias visíveis da academia', () => {
    const aula = { inicio: '2026-12-20T18:00:00-03:00' };
    const r = { abertura: 'livre' as const, fechaAntesMin: 10 };
    expect(janelaDeCheckin(aula, { ...r, diasVisiveis: 3 }).abre.toISOString()).toBe(
      '2026-12-17T21:00:00.000Z',
    );
    expect(janelaDeCheckin(aula, r).abre.toISOString()).toBe('2026-12-13T21:00:00.000Z');
  });
  it('aulas por dia barram antes do limite semanal', () => {
    const entrada = {
      assinatura: {
        status: 'ativa' as const,
        diasDeAtraso: 0,
        emAbertoCentavos: 0,
        acessoAte: null,
      },
      limite: { tipo: 'semana' as const, aulas: 3 },
      usadasNaSemana: 3,
      regras: { bloqueioAtrasoDias: 5, aulasPorDia: 1 },
    };
    expect(podeFazerCheckin({ ...entrada, noDia: 1 })).toEqual({
      ok: false,
      bloqueio: { motivo: 'limite_diario', noDia: 1, limite: 1 },
    });
    expect(podeFazerCheckin({ ...entrada, noDia: 0 })).toMatchObject({
      bloqueio: { motivo: 'limite_semanal' },
    });
    expect(
      podeFazerCheckin({
        ...entrada,
        usadasNaSemana: 0,
        noDia: 1,
        regras: { bloqueioAtrasoDias: 5, aulasPorDia: 2 },
      }),
    ).toEqual({ ok: true });
  });
});

describe('ajustes da academia', () => {
  it('aplica só o que foi ajustado e valida o cookie', () => {
    const academia = {
      marca: { nome: 'A' },
      regras: { abertura: '24h' },
      liberacoes: {},
      fechamentos: [],
    } as never;
    expect(aplicarAjustes(academia, null)).toBe(academia);
    const fechado = aplicarAjustes(academia, {
      fechamentos: [{ data: '2026-12-25', motivo: 'Natal' }],
    });
    expect(fechado).toMatchObject({ marca: { nome: 'A' }, fechamentos: [{ motivo: 'Natal' }] });
    expect(AjustesDaAcademia.safeParse({ fechamentos: [{ data: 'x', motivo: '' }] }).success).toBe(
      false,
    );
  });
});
