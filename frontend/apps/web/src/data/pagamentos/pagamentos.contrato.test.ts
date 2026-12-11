import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { FalhaApi, Pagamento } from '@burpay/contracts';
import { gravarFalhas } from '../mock/infra.mock';
import { agendaMock } from '../agenda/agenda.mock';
import { planosMock } from '../planos/planos.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { pagamentosHttp } from './pagamentos.http';
import { PIX_CONFIRMA_EM_MS, pagamentosMock } from './pagamentos.mock';
import type { PagamentosService } from './pagamentos.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const gabi = contextoDe('ac-usina', 'us-gabi');
const diego = contextoDe('ac-forja', 'fb-diego');
const nova = contextoDe('ac-usina', 'novo.teste');
const HOJE_18 = 'aula-usina-20261209-1800';
const cartao = {
  numero: '4111111111111111',
  validade: '12/29',
  cvv: '123',
  nome: 'GABI ROCHA',
  parcelas: 1,
};

suiteDeContrato<PagamentosService>(
  'PagamentosService',
  { mock: pagamentosMock, http: pagamentosHttp },
  (pg) => {
    beforeEach(zerarTudo);
    afterEach(() => vi.restoreAllMocks());

    it('aula avulsa com Pix: cobra o preço da academia e vira check-in ao pagar', async () => {
      const pix = await pg.gerarPix(gabi, { tipo: 'avulsa', aulaId: HOJE_18 });
      expect(() => Pagamento.parse(pix)).not.toThrow();
      expect(pix).toMatchObject({ centavos: 4500, metodo: 'pix', status: 'pendente' });
      expect(pix.pix?.copiaECola).toContain('USINA');
      expect((await pg.acompanhar(gabi, pix.id)).status).toBe('pendente');

      const real = Date.now();
      vi.spyOn(Date, 'now').mockReturnValue(real + PIX_CONFIRMA_EM_MS + 1);
      expect((await pg.acompanhar(gabi, pix.id)).status).toBe('pago');
      const aula = await agendaMock.aula(gabi, HOJE_18);
      expect(aula?.estado).toBe('checkin_feito');
      // a avulsa não conta no limite da semana
      expect((await planosMock.meu(gabi)).usadasNaSemana).toBe(2);
    });

    it('avulsa: só onde a academia vende e em aula aberta', async () => {
      await expect(
        pg.gerarPix(diego, { tipo: 'avulsa', aulaId: 'aula-forja-20261209-1830' }),
      ).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
      await expect(
        pg.gerarPix(gabi, { tipo: 'avulsa', aulaId: 'aula-usina-20261209-1900' }),
      ).rejects.toMatchObject({ codigo: 'CHECKIN_FORA_DA_JANELA' });
    });

    it('plano no cadastro com cartão: assinatura ativa', async () => {
      const p = await pg.pagarComCartao(
        nova,
        { tipo: 'assinatura', planoId: 'us-3x', periodo: 'trimestral' },
        cartao,
      );
      expect(p).toMatchObject({ status: 'pago', parcelas: 1 });
      const meu = await planosMock.meu(nova);
      expect(meu.assinatura).toMatchObject({
        planoId: 'us-3x',
        status: 'ativa',
        cartaoFinal: '1111',
      });
      expect(meu.assinatura?.proximoVencimento).toBe('2027-03-09');
    });

    it('cartão recusado', async () => {
      gravarFalhas({ pagamentoRecusado: true });
      const r = pg.pagarComCartao(
        nova,
        { tipo: 'assinatura', planoId: 'us-2x', periodo: 'mensal' },
        cartao,
      );
      await expect(r).rejects.toBeInstanceOf(FalhaApi);
      await expect(r).rejects.toMatchObject({ codigo: 'PAGAMENTO_RECUSADO' });
    });
  },
);
