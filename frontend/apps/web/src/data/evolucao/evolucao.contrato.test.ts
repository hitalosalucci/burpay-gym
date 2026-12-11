import { beforeEach, expect, it, vi } from 'vitest';
import { Evolucao } from '@burpay/contracts';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { evolucaoHttp } from './evolucao.http';
import { evolucaoMock } from './evolucao.mock';
import type { EvolucaoService } from './evolucao.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

suiteDeContrato<EvolucaoService>(
  'EvolucaoService',
  { mock: evolucaoMock, http: evolucaoHttp },
  (s) => {
    beforeEach(zerarTudo);

    it('Usina: sequência, mapa de 26 semanas, conquistas e ranking com você', async () => {
      const e = await s.resumo(contextoDe('ac-usina', 'us-rafa'));
      expect(() => Evolucao.parse(e)).not.toThrow();
      expect(e.sequencia).toBeGreaterThan(0);
      expect(e.recordeDeSequencia).toBe(11);
      expect(e.aulasNoAno).toBeGreaterThan(100);
      expect(e.diasTreinados.every((d) => d >= '2026-06-15')).toBe(true);
      expect(e.diasTreinados).toContain('2026-12-07');
      expect(e.conquistas?.find((c) => c.id === 'aulas-100')?.desbloqueada).toBe(true);
      expect(e.ranking?.some((l) => l.voce && l.nome === 'Você')).toBe(true);
      expect(e.recordes).toBe(16);
    });

    it('a academia desliga ranking (Maré) e conquistas (Forja)', async () => {
      expect((await s.resumo(contextoDe('ac-mare', 'am-rafa'))).ranking).toBeNull();
      expect((await s.resumo(contextoDe('ac-forja', 'fb-diego'))).conquistas).toBeNull();
    });
  },
);
