import { beforeEach, expect, it, vi } from 'vitest';
import { Convite, FormularioCadastro } from '@burpay/contracts';
import { academias } from '@burpay/mocks';
import { agendaMock } from '../agenda/agenda.mock';
import { planosMock } from '../planos/planos.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { cadastroHttp } from './cadastro.http';
import { cadastroMock } from './cadastro.mock';
import { RASCUNHO_VAZIO, type CadastroService } from './cadastro.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const usina = academias.find((a) => a.id === 'ac-usina')!;
const pedro = contextoDe('ac-usina', 'novo.pedro');

suiteDeContrato<CadastroService>(
  'CadastroService',
  { mock: cadastroMock, http: cadastroHttp },
  (cad) => {
    beforeEach(zerarTudo);

    it('formulário da academia segue o contrato', async () => {
      const f = await cad.formulario(usina);
      expect(() => FormularioCadastro.parse(f)).not.toThrow();
      expect(f.campos.length).toBeGreaterThan(0);
    });

    it('convite: válido, com plano e primeira aula; código desconhecido é null', async () => {
      const c = await cad.convite(usina, 'pedro10');
      expect(() => Convite.parse(c?.convite)).not.toThrow();
      expect(c).toMatchObject({ expirado: false, plano: { id: 'us-livre' } });
      expect(c?.primeiraAula?.id).toBe('aula-usina-20261210-0700');
      expect(await cad.convite(usina, 'NAOEXISTE')).toBeNull();
    });

    it('rascunho retoma do mesmo passo e pode ser descartado', async () => {
      expect(await cad.rascunho(usina)).toEqual(RASCUNHO_VAZIO);
      await cad.salvar(usina, { ...RASCUNHO_VAZIO, passo: 'meta', meta: 4 });
      expect(await cad.rascunho(usina)).toMatchObject({ passo: 'meta', meta: 4 });
      await cad.descartar(usina);
      expect(await cad.rascunho(usina)).toEqual(RASCUNHO_VAZIO);
    });

    it('aplicar convite: plano pendente e primeira aula reservada', async () => {
      await cad.aplicarConvite(pedro, 'PEDRO10');
      expect((await planosMock.meu(pedro)).assinatura).toMatchObject({
        planoId: 'us-livre',
        status: 'pendente',
      });
      expect((await agendaMock.aula(pedro, 'aula-usina-20261210-0700'))?.estado).toBe(
        'checkin_feito',
      );
    });

    it('meta salva aparece na semana', async () => {
      await cad.salvarMeta(pedro, 5);
      expect((await agendaMock.semana(pedro)).meta).toBe(5);
    });
  },
);
