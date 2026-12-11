import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Evento } from '@burpay/contracts';
import { pagamentosMock, PIX_CONFIRMA_EM_MS } from '../pagamentos/pagamentos.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { eventosHttp } from './eventos.http';
import { eventosMock } from './eventos.mock';
import type { EventosService } from './eventos.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const rafa = contextoDe('ac-usina', 'us-rafa');
const diego = contextoDe('ac-forja', 'fb-diego');

suiteDeContrato<EventosService>('EventosService', { mock: eventosMock, http: eventosHttp }, (s) => {
  beforeEach(zerarTudo);
  afterEach(() => vi.restoreAllMocks());

  it('lista os próximos com a sua inscrição', async () => {
    const lista = await s.listar(rafa);
    for (const e of lista) expect(() => Evento.parse(e)).not.toThrow();
    expect(lista.map((e) => e.id)).toEqual(['ev-workshop', 'ev-aulao', 'ev-throwdown']);
    expect(lista[1]!.minhaInscricao?.status).toBe('confirmada');
    expect(await s.listar(diego)).toEqual([]);
  });

  it('evento pago: inscrição pendente até o Pix; pago, confirma e ocupa a vaga', async () => {
    const insc = await s.inscrever(rafa, {
      eventoId: 'ev-throwdown',
      categoriaId: 'scaled',
      camiseta: 'M',
    });
    expect(insc).toMatchObject({ status: 'pendente', numero: 39, camiseta: 'M' });
    const pix = await pagamentosMock.gerarPix(rafa, { tipo: 'evento', inscricaoId: insc.id });
    expect(pix.centavos).toBe(12000);
    const real = Date.now();
    vi.spyOn(Date, 'now').mockReturnValue(real + PIX_CONFIRMA_EM_MS + 1);
    expect((await pagamentosMock.acompanhar(rafa, pix.id)).status).toBe('pago');
    const e = await s.evento(rafa, 'ev-throwdown');
    expect(e?.minhaInscricao?.status).toBe('confirmada');
    expect(e?.inscritos).toBe(39);
    expect(e?.categorias.find((c) => c.id === 'scaled')?.vagas).toBe(2);
    await expect(
      s.inscrever(rafa, { eventoId: 'ev-throwdown', categoriaId: 'rx', camiseta: 'M' }),
    ).rejects.toMatchObject({ codigo: 'JA_INSCRITO' });
  });

  it('evento grátis confirma na hora; categoria sem vaga é recusada', async () => {
    const carla = contextoDe('ac-usina', 'us-carla');
    expect(
      (await s.inscrever(carla, { eventoId: 'ev-aulao', categoriaId: null, camiseta: null }))
        .status,
    ).toBe('confirmada');
    await expect(
      s.inscrever(carla, { eventoId: 'ev-throwdown', categoriaId: null, camiseta: 'P' }),
    ).rejects.toMatchObject({ codigo: 'VAGAS_ESGOTADAS' });
  });
});
