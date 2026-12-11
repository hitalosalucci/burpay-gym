import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { MeuPlano, Pagamento } from '@burpay/contracts';
import { agendaMock } from '../agenda/agenda.mock';
import { pagamentosMock, PIX_CONFIRMA_EM_MS } from '../pagamentos/pagamentos.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { planosHttp } from './planos.http';
import { planosMock } from './planos.mock';
import type { PlanosService } from './planos.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const rafa = contextoDe('ac-usina', 'us-rafa');
const gabi = contextoDe('ac-usina', 'us-gabi');
const carla = contextoDe('ac-usina', 'us-carla');
const diego = contextoDe('ac-forja', 'fb-diego');
const pagarPix = async (ctx: typeof gabi, id: string) => {
  const real = Date.now();
  vi.spyOn(Date, 'now').mockReturnValue(real + PIX_CONFIRMA_EM_MS + 1);
  return pagamentosMock.acompanhar(ctx, id);
};

suiteDeContrato<PlanosService>('PlanosService', { mock: planosMock, http: planosHttp }, (s) => {
  beforeEach(zerarTudo);
  afterEach(() => vi.restoreAllMocks());

  it('histórico: as mensalidades pagas antes do ciclo atual', async () => {
    const h = await s.historico(rafa);
    for (const p of h) expect(() => Pagamento.parse(p)).not.toThrow();
    expect(h.map((p) => p.descricao)).toEqual(['Dezembro', 'Novembro', 'Outubro']);
    expect(h.every((p) => p.status === 'pago' && p.metodo === 'cartao')).toBe(true);
  });

  it('subir de plano no Pix cobra a diferença proporcional e vale na hora', async () => {
    // Gabi: 2x (R$ 189) vence 20/12; ciclo 20/11 a 19/12, faltam 11 de 30 dias: R$ 40 × 11/30.
    const pix = await pagamentosMock.gerarPix(gabi, { tipo: 'troca', planoId: 'us-3x' });
    expect(pix.centavos).toBe(1467);
    expect((await pagarPix(gabi, pix.id)).status).toBe('pago');
    const meu = await s.meu(gabi);
    expect(meu.plano?.id).toBe('us-3x');
    expect(meu.assinatura?.proximoVencimento).toBe('2026-12-20');
    await expect(
      pagamentosMock.gerarPix(gabi, { tipo: 'troca', planoId: 'us-2x' }),
    ).rejects.toMatchObject({
      codigo: 'TROCA_INVALIDA',
    });
  });

  it('subir no cartão: só para quem paga no cartão', async () => {
    await expect(s.subirNoCartao(gabi, 'us-3x')).rejects.toMatchObject({
      codigo: 'TROCA_INVALIDA',
    });
    const p = await s.subirNoCartao(carla, 'us-livre');
    expect(p).toMatchObject({ status: 'pago', metodo: 'cartao' });
    expect((await s.meu(carla)).plano?.id).toBe('us-livre');
  });

  it('cancelar: treina até o fim do período pago; reativar volta a cobrar', async () => {
    const meu = await s.cancelar(rafa, 'horarios');
    expect(() => MeuPlano.parse(meu)).not.toThrow();
    expect(meu.assinatura).toMatchObject({
      status: 'cancelada',
      acessoAte: '2027-01-04',
      proximoVencimento: null,
    });
    // ainda faz check-in até 04/01
    const aula = await agendaMock.fazerCheckin(rafa, {
      aulaId: 'aula-usina-20261209-1800',
      idempotencia: 'cancelada-1',
    });
    expect(aula.estado).toBe('checkin_feito');
    await expect(s.cancelar(rafa, 'preco')).rejects.toMatchObject({ codigo: 'TROCA_INVALIDA' });
    const volta = await s.reativar(rafa);
    expect(volta.assinatura).toMatchObject({
      status: 'ativa',
      proximoVencimento: '2027-01-05',
      acessoAte: null,
    });
  });

  it('mensalidade em atraso paga no Pix libera o check-in', async () => {
    const meu = await s.meu(diego);
    const pix = await pagamentosMock.gerarPix(diego, {
      tipo: 'mensalidade',
      assinaturaId: meu.assinatura!.id,
    });
    expect(pix.centavos).toBe(31900);
    await pagarPix(diego, pix.id);
    expect((await s.meu(diego)).assinatura).toMatchObject({
      status: 'ativa',
      diasDeAtraso: 0,
      emAbertoCentavos: 0,
      proximoVencimento: '2027-01-06',
    });
  });

  it('passar a pagar no cartão recorrente', async () => {
    const meu = await s.usarCartao(gabi, {
      numero: '5555444433331111',
      validade: '10/30',
      cvv: '321',
      nome: 'GABI ROCHA',
      parcelas: 1,
    });
    expect(meu.assinatura).toMatchObject({ metodo: 'cartao', cartaoFinal: '1111' });
  });
});
