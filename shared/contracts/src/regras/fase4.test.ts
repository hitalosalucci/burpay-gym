import { describe, expect, it } from 'vitest';
import type { Plano } from '../plano';
import type { WodDoDia } from '../treino';
import {
  aplicarRecorde,
  avaliarConquistas,
  cargaPorPorcentagem,
  cicloDaAssinatura,
  lerTempo,
  marcaMelhor,
  montarRanking,
  ordenarTurma,
  planosParaSubir,
  podeFazerCheckin,
  textoDaMarca,
  textoDoTempo,
  trocaProporcional,
} from './index';

const plano = (id: string, limite: Plano['limite'], centavos: number): Plano => ({
  id,
  academiaId: 'ac',
  nome: id,
  descricao: '',
  limite,
  precos: [
    { periodo: 'mensal', mensalCentavos: centavos, totalCentavos: centavos, parcelasMax: 1 },
  ],
  vendaNoApp: true,
});
const P2 = plano('2x', { tipo: 'semana', aulas: 2 }, 18900);
const P3 = plano('3x', { tipo: 'semana', aulas: 3 }, 22900);
const LIVRE = plano('livre', { tipo: 'livre' }, 28900);

describe('troca de plano', () => {
  it('só oferece planos maiores, do menor para o maior', () => {
    expect(planosParaSubir([LIVRE, P2, P3], P2, 'mensal').map((p) => p.id)).toEqual([
      '3x',
      'livre',
    ]);
    expect(planosParaSubir([LIVRE, P2, P3], LIVRE, 'mensal')).toEqual([]);
  });

  it('ciclo vai do último vencimento ao dia antes do próximo', () => {
    expect(cicloDaAssinatura({ proximoVencimento: '2027-01-05', periodo: 'mensal' })).toEqual({
      inicio: '2026-12-05',
      fim: '2027-01-04',
    });
    expect(cicloDaAssinatura({ proximoVencimento: null, periodo: 'mensal' })).toBeNull();
  });

  it('cobra a diferença proporcional aos dias que faltam, contando hoje (R$ 40 × 27/31)', () => {
    const r = trocaProporcional({
      atualCentavos: 18900,
      novoCentavos: 22900,
      ciclo: { inicio: '2026-12-05', fim: '2027-01-04' },
      agora: new Date('2026-12-09T16:50:00-03:00'),
    });
    expect(r).toEqual({
      diferencaCentavos: 4000,
      diasDoCiclo: 31,
      diasRestantes: 27,
      hojeCentavos: 3484,
    });
  });

  it('nunca cobra negativo nem mais que o ciclo', () => {
    const r = trocaProporcional({
      atualCentavos: 28900,
      novoCentavos: 18900,
      ciclo: { inicio: '2026-12-05', fim: '2027-01-04' },
      agora: new Date('2026-11-01T10:00:00-03:00'),
    });
    expect(r.hojeCentavos).toBe(0);
    expect(r.diasRestantes).toBe(31);
  });
});

describe('recorrência cancelada', () => {
  const base = { diasDeAtraso: 0, emAbertoCentavos: 0 };
  const regras = { bloqueioAtrasoDias: 5 };
  it('vale até o fim do período pago', () => {
    const assinatura = { ...base, status: 'cancelada' as const, acessoAte: '2027-01-04' };
    expect(
      podeFazerCheckin({
        assinatura,
        limite: LIVRE.limite,
        usadasNaSemana: 0,
        regras,
        diaDaAula: '2027-01-04',
      }).ok,
    ).toBe(true);
    expect(
      podeFazerCheckin({
        assinatura,
        limite: LIVRE.limite,
        usadasNaSemana: 0,
        regras,
        diaDaAula: '2027-01-05',
      }),
    ).toEqual({ ok: false, bloqueio: { motivo: 'sem_plano' } });
  });
});

const FRAN: Pick<WodDoDia, 'resultado'> = {
  resultado: { tipo: 'tempo', capMin: 12, totalReps: 90, movimentoDeCarga: 'Thruster' },
};
const vazio: {
  capEstourado: boolean;
  tempoSeg: number | null;
  rounds: number | null;
  reps: number | null;
  cargaKg: number | null;
} = { capEstourado: false, tempoSeg: null, rounds: null, reps: null, cargaKg: null };

describe('resultado do WOD', () => {
  it('formata e lê tempo', () => {
    expect(textoDoTempo(462)).toBe('7:42');
    expect(textoDoTempo(462, true)).toBe('07:42');
    expect(lerTempo('07:42')).toBe(462);
    expect(lerTempo('7:99')).toBeNull();
    expect(lerTempo('00:00')).toBeNull();
  });

  it('tempo menor é melhor; carga maior é melhor', () => {
    expect(marcaMelhor('tempo', 462, 510)).toBe(true);
    expect(marcaMelhor('tempo', 520, 510)).toBe(false);
    expect(marcaMelhor('kg', 130, 125)).toBe(true);
    expect(marcaMelhor('kg', 125, 125)).toBe(false);
    expect(marcaMelhor('reps', 1, null)).toBe(true);
  });

  it('carga pela porcentagem do 1RM arredonda para 0,5 kg', () => {
    expect(cargaPorPorcentagem(92, 75)).toBe(69);
    expect(cargaPorPorcentagem(57.5, 80)).toBe(46);
    expect(cargaPorPorcentagem(101, 75)).toBe(76);
  });

  it('marca do quadro', () => {
    expect(textoDaMarca({ ...vazio, tempoSeg: 462 }, FRAN)).toBe('07:42');
    expect(textoDaMarca({ ...vazio, capEstourado: true, reps: 84 }, FRAN)).toBe('CAP + 6');
    const amrap = { resultado: { ...FRAN.resultado, tipo: 'rounds' as const } };
    expect(textoDaMarca({ ...vazio, rounds: 8, reps: 12 }, amrap)).toBe('8 + 12');
  });

  it('ordena a turma: terminou antes de estourar o cap; empate repete a posição', () => {
    const linhas = ordenarTurma(
      [
        { ...vazio, nome: 'Diego', versao: 'rx', voce: false, capEstourado: true, reps: 84 },
        { ...vazio, nome: 'Você', versao: 'rx', voce: true, tempoSeg: 462 },
        { ...vazio, nome: 'Marina', versao: 'rx', voce: false, tempoSeg: 418 },
        { ...vazio, nome: 'Gabi', versao: 'rx', voce: false, tempoSeg: 462 },
        { ...vazio, nome: 'Júlia', versao: 'scaled', voce: false, tempoSeg: 300 },
      ],
      FRAN,
      'rx',
    );
    expect(linhas.map((l) => [l.posicao, l.nome, l.marca])).toEqual([
      [1, 'Marina', '06:58'],
      [2, 'Você', '07:42'],
      [2, 'Gabi', '07:42'],
      [4, 'Diego', 'CAP + 6'],
    ]);
  });
});

describe('recordes', () => {
  const base = [
    {
      id: 'r1',
      movimento: 'Back squat',
      categoria: 'forca' as const,
      unidade: 'kg' as const,
      valor: 120,
      data: '2026-11-01',
      anterior: 115,
    },
  ];
  it('troca só quando a marca é melhor e guarda a anterior', () => {
    const pior = aplicarRecorde(
      base,
      { movimento: 'back squat', categoria: 'forca', unidade: 'kg', valor: 110 },
      '2026-12-09',
      'x',
    );
    expect(pior.novo).toBe(false);
    expect(pior.recordes).toBe(base);
    const melhor = aplicarRecorde(
      base,
      { movimento: 'Back squat', categoria: 'forca', unidade: 'kg', valor: 125 },
      '2026-12-09',
      'x',
    );
    expect(melhor.novo).toBe(true);
    expect(melhor.recorde).toMatchObject({
      id: 'r1',
      valor: 125,
      anterior: 120,
      data: '2026-12-09',
    });
  });
  it('cria o primeiro registro de um movimento', () => {
    const r = aplicarRecorde(
      base,
      { movimento: ' Muscle-up ', categoria: 'ginastica', unidade: 'reps', valor: 3 },
      '2026-12-06',
      'r2',
    );
    expect(r.recordes).toHaveLength(2);
    expect(r.recorde).toEqual({
      id: 'r2',
      movimento: 'Muscle-up',
      categoria: 'ginastica',
      unidade: 'reps',
      valor: 3,
      data: '2026-12-06',
      anterior: null,
    });
  });
});

describe('conquistas', () => {
  it('desbloqueia pelos números e põe as desbloqueadas primeiro', () => {
    const c = avaliarConquistas({
      aulas: 142,
      melhorSequencia: 11,
      mesesDeCasa: 14,
      recordes: 3,
      aulasAntesDas7: 4,
      eventos: 0,
    });
    const por = Object.fromEntries(c.map((x) => [x.id, x]));
    expect(por['aulas-100']!.desbloqueada).toBe(true);
    expect(por['aulas-250']).toMatchObject({
      desbloqueada: false,
      progresso: { atual: 142, alvo: 250 },
    });
    expect(por['semanas-8']!.desbloqueada).toBe(true);
    expect(por['semanas-12']!.desbloqueada).toBe(false);
    expect(por['casa-12']!.desbloqueada).toBe(true);
    expect(por['madrugador']!.progresso).toEqual({ atual: 4, alvo: 10 });
    const primeiraBloqueada = c.findIndex((x) => !x.desbloqueada);
    expect(c.slice(primeiraBloqueada).every((x) => !x.desbloqueada)).toBe(true);
  });
});

describe('ranking do mês', () => {
  const p = (id: string, presencas: number, sequencia = 0) => ({
    id,
    nome: id,
    presencas,
    sequencia,
  });
  it('ordena por presenças e desempata pela sequência', () => {
    const r = montarRanking([p('a', 5, 1), p('b', 8), p('c', 5, 4)], 'a');
    expect(r.map((l) => [l.posicao, l.nome])).toEqual([
      [1, 'b'],
      [2, 'c'],
      [3, 'a'],
    ]);
    expect(r[2]!.voce).toBe(true);
  });
  it('mostra os 10 primeiros e a sua posição se você ficou de fora', () => {
    const muitos = Array.from({ length: 15 }, (_, i) => p(`p${i}`, 20 - i));
    const r = montarRanking([...muitos, p('eu', 1)], 'eu');
    expect(r).toHaveLength(11);
    expect(r[10]).toEqual({ posicao: 16, nome: 'eu', presencas: 1, voce: true });
  });
});

describe('resultado do WOD · todos os tipos', () => {
  const tipo = (t: WodDoDia['resultado']['tipo'], totalReps: number | null = null) => ({
    resultado: { ...FRAN.resultado, tipo: t, totalReps },
  });

  it('marca sem dados completos', () => {
    expect(textoDaMarca({ ...vazio, capEstourado: true }, tipo('tempo'))).toBe('CAP');
    expect(textoDaMarca(vazio, tipo('tempo'))).toBe('—');
    expect(textoDaMarca(vazio, tipo('rounds'))).toBe('0 + 0');
    expect(textoDaMarca({ ...vazio, cargaKg: 57.5 }, tipo('carga'))).toBe('57,5 kg');
    expect(textoDaMarca(vazio, tipo('carga'))).toBe('—');
    expect(textoDaMarca({ ...vazio, reps: 40 }, tipo('reps'))).toBe('40 reps');
    expect(textoDaMarca(vazio, tipo('reps'))).toBe('0 reps');
    expect(textoDaMarca(vazio, tipo('nenhum'))).toBe('Feito');
  });

  it('ordena rounds, carga e repetições do maior para o menor', () => {
    const turma = (vals: Partial<typeof vazio>[]) =>
      vals.map((v, i) => ({ ...vazio, ...v, nome: `p${i}`, versao: 'rx' as const, voce: false }));
    const nomes = (t: WodDoDia['resultado']['tipo'], vals: Partial<typeof vazio>[]) =>
      ordenarTurma(turma(vals), tipo(t), 'rx').map((l) => l.nome);
    expect(nomes('rounds', [{ rounds: 7, reps: 20 }, { rounds: 8, reps: 1 }, {}])).toEqual([
      'p1',
      'p0',
      'p2',
    ]);
    expect(nomes('carga', [{ cargaKg: 80 }, {}, { cargaKg: 95 }])).toEqual(['p2', 'p0', 'p1']);
    expect(nomes('reps', [{ reps: 10 }, { reps: 30 }, {}])).toEqual(['p1', 'p0', 'p2']);
    expect(ordenarTurma(turma([{}, {}]), tipo('nenhum'), 'rx').map((l) => l.posicao)).toEqual([
      1, 1,
    ]);
    expect(
      ordenarTurma(turma([{ capEstourado: true }, { tempoSeg: null }]), tipo('tempo'), 'rx').map(
        (l) => l.nome,
      ),
    ).toEqual(['p0', 'p1']);
  });

  it('lê tempo com espaços e recusa formatos errados', () => {
    expect(lerTempo(' 7:42 ')).toBe(462);
    expect(lerTempo('742')).toBeNull();
    expect(lerTempo('')).toBeNull();
  });
});

describe('ranking e recordes · desempates', () => {
  it('empate em presença e sequência: ordem alfabética', () => {
    const r = montarRanking(
      [
        { id: 'z', nome: 'Zeca', presencas: 4, sequencia: 2 },
        { id: 'a', nome: 'Ana', presencas: 4, sequencia: 2 },
      ],
      'ninguem',
    );
    expect(r.map((l) => l.nome)).toEqual(['Ana', 'Zeca']);
    expect(r.some((l) => l.voce)).toBe(false);
  });

  it('acha o movimento sem diferenciar maiúsculas e espaços', () => {
    const base = [
      {
        id: 'r1',
        movimento: 'Fran',
        categoria: 'benchmark' as const,
        unidade: 'tempo' as const,
        valor: 510,
        data: '2026-10-21',
        anterior: null,
      },
    ];
    const pior = aplicarRecorde(
      base,
      { movimento: ' fran ', categoria: 'benchmark', unidade: 'tempo', valor: 600 },
      '2026-12-09',
      'r2',
    );
    expect(pior.novo).toBe(false);
    expect(pior.recordes).toBe(base);
    const melhor = aplicarRecorde(
      base,
      { movimento: 'FRAN', categoria: 'benchmark', unidade: 'tempo', valor: 462 },
      '2026-12-09',
      'r2',
    );
    expect(melhor.recorde).toMatchObject({ id: 'r1', valor: 462, anterior: 510 });
  });
});
