import { beforeEach, expect, it, vi } from 'vitest';
import { Aviso } from '@burpay/contracts';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { avisosHttp } from './avisos.http';
import { avisosMock } from './avisos.mock';
import type { AvisosService } from './avisos.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const rafa = contextoDe('ac-usina', 'us-rafa');

suiteDeContrato<AvisosService>('AvisosService', { mock: avisosMock, http: avisosHttp }, (s) => {
  beforeEach(zerarTudo);

  it('central: importantes primeiro, depois do mais novo para o mais antigo', async () => {
    const lista = await s.listar(rafa);
    for (const a of lista) expect(() => Aviso.parse(a)).not.toThrow();
    expect(lista[0]).toMatchObject({ id: 'av-sabado', pedeConfirmacao: true, lido: false });
    expect(lista.map((a) => a.id)).toEqual([
      'av-sabado',
      'av-throwdown',
      'av-pix',
      'av-teste',
      'av-sexta',
    ]);
    expect((await s.resumo(rafa)).naoLidos).toBe(2);
  });

  it('marcar lidos não confirma a leitura do aviso obrigatório', async () => {
    await s.marcarTodosLidos(rafa);
    expect((await s.resumo(rafa)).naoLidos).toBe(0);
    expect((await s.aviso(rafa, 'av-sabado'))?.confirmadoEm).toBeNull();
    const ok = await s.confirmarLeitura(rafa, 'av-sabado');
    expect(ok.confirmadoEm).toBeTruthy();
    expect((await s.aviso(rafa, 'av-sabado'))?.confirmadoEm).toBe(ok.confirmadoEm);
  });

  it('marcar um aviso como lido', async () => {
    await s.marcarLido(rafa, 'av-throwdown');
    expect((await s.resumo(rafa)).naoLidos).toBe(1);
    await expect(s.confirmarLeitura(rafa, 'nao-existe')).rejects.toMatchObject({
      codigo: 'NAO_ENCONTRADO',
    });
  });
});
