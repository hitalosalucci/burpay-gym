import { beforeEach, expect, it, vi } from 'vitest';
import { FichaCompleta, Recorde, ResultadosDaAula, TreinoDeHoje } from '@burpay/contracts';
import { horaMinuto } from '@burpay/contracts/regras';
import { avancarRelogio } from '@burpay/mocks/relogio';
import { agendaMock } from '../agenda/agenda.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { treinosHttp } from './treinos.http';
import { treinosMock } from './treinos.mock';
import type { TreinosService } from './treinos.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const rafa = contextoDe('ac-usina', 'us-rafa');
const mare = contextoDe('ac-mare', 'am-rafa');
const HOJE_18 = 'aula-usina-20261209-1800';
const ONTEM_07 = 'aula-usina-20261208-0700';
const fran = {
  versao: 'rx' as const,
  capEstourado: false,
  tempoSeg: 462,
  rounds: null,
  reps: null,
  cargaKg: 43,
  esforco: 8,
  nota: 'Pull-up quebrado em 5-5-5.',
};

suiteDeContrato<TreinosService>('TreinosService', { mock: treinosMock, http: treinosHttp }, (t) => {
  beforeEach(zerarTudo);

  it('treino de hoje: um WOD por tipo de aula, carga pelo seu 1RM e a última turma que treinou', async () => {
    const hoje = await t.deHoje(rafa);
    for (const x of hoje) expect(() => TreinoDeHoje.parse(x)).not.toThrow();
    expect(hoje.map((x) => x.wod.modalidadeId)).toEqual(['crossfit', 'lpo']);
    const cf = hoje[0]!;
    expect(cf.wod.benchmark).toBe('Fran');
    expect(cf.wod.blocos.find((b) => b.carga)?.carga).toMatchObject({
      umRmKg: 92,
      porcentagem: 75,
    });
    expect(cf.minhaAula).toBeNull();
    expect(horaMinuto(cf.turmaAnterior!.inicio)).toBe('12:00');
    expect(cf.turmaAnterior!.linhas.length).toBeLessThanOrEqual(3);
  });

  it('só registra resultado com check-in e depois que a aula começa', async () => {
    await expect(
      t.registrarResultado(rafa, 'aula-usina-20261209-0700', fran),
    ).rejects.toMatchObject({
      codigo: 'SEM_CHECKIN_NA_AULA',
    });
    await agendaMock.fazerCheckin(rafa, { aulaId: HOJE_18, idempotencia: 'teste-123' });
    await expect(t.registrarResultado(rafa, HOJE_18, fran)).rejects.toMatchObject({
      codigo: 'AULA_NAO_COMECOU',
    });
    const [cf] = await t.deHoje(rafa);
    expect(cf!.minhaAula).toMatchObject({
      aulaId: HOJE_18,
      podeRegistrar: false,
      registrado: false,
    });
  });

  it('Fran mais rápido vira recorde; corrigir para pior devolve o recorde antigo', async () => {
    await agendaMock.fazerCheckin(rafa, { aulaId: HOJE_18, idempotencia: 'teste-456' });
    avancarRelogio(80 * 60 * 1000);
    const r = await t.registrarResultado(rafa, HOJE_18, fran);
    expect(() => ResultadosDaAula.parse(r)).not.toThrow();
    expect(r.recorde).toEqual({ novo: true, anterior: 510, anteriorEm: '2026-10-21' });
    expect(r.turma.find((l) => l.voce)?.marca).toBe('07:42');
    let franPr = (await t.recordes(rafa)).find((x) => x.movimento === 'Fran')!;
    expect(franPr).toMatchObject({ valor: 462, anterior: 510 });

    const pior = await t.registrarResultado(rafa, HOJE_18, { ...fran, tempoSeg: 540 });
    expect(pior.recorde?.novo).toBe(false);
    franPr = (await t.recordes(rafa)).find((x) => x.movimento === 'Fran')!;
    expect(franPr).toMatchObject({ valor: 510, data: '2026-10-21' });
    expect((await t.deHoje(rafa))[0]!.minhaAula?.registrado).toBe(true);
  });

  it('WOD de carga atualiza o recorde do movimento', async () => {
    const r = await t.registrarResultado(rafa, ONTEM_07, {
      ...fran,
      tempoSeg: null,
      cargaKg: 72.5,
    });
    expect(r.meu?.cargaKg).toBe(72.5);
    const pc = (await t.recordes(rafa)).find((x) => x.movimento === 'Power clean');
    expect(pc).toMatchObject({ valor: 72.5, anterior: null, categoria: 'lpo' });
  });

  it('recorde manual: só troca se for melhor', async () => {
    const pior = await t.novoRecorde(rafa, {
      movimento: 'Back squat',
      categoria: 'forca',
      unidade: 'kg',
      valor: 100,
    });
    expect(pior.novo).toBe(false);
    const melhor = await t.novoRecorde(rafa, {
      movimento: 'Back squat',
      categoria: 'forca',
      unidade: 'kg',
      valor: 130,
    });
    expect(melhor.novo).toBe(true);
    expect(() => Recorde.parse(melhor.recorde)).not.toThrow();
  });

  it('ficha da academia e o treino em andamento', async () => {
    const ficha = await t.fichaCompleta(mare);
    expect(() => FichaCompleta.parse(ficha)).not.toThrow();
    expect(ficha?.itens).toHaveLength(6);
    expect(await t.deHoje(mare)).toEqual([]);
    expect(await t.execucao(mare)).toBeNull();
    const e = {
      fichaId: 'fi-b',
      data: '2026-12-09',
      comecouEm: '2026-12-09T16:50:00-03:00',
      feitas: { 'ex-puxada': 2 },
      cargas: { 'ex-puxada': 47.5 },
      concluidaEm: null,
    };
    await t.salvarExecucao(mare, e);
    expect(await t.execucao(mare)).toEqual(e);
  });
});
