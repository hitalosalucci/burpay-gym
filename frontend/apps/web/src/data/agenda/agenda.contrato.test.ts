import { beforeEach, expect, it, vi } from 'vitest';
import { AulaDetalhe, DiaDaAgenda, DiaDoMes, FalhaApi, SemanaDoAluno } from '@burpay/contracts';
import { avancarRelogio } from '@burpay/mocks/relogio';
import { gravarFalhas } from '../mock/infra.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { agendaHttp } from './agenda.http';
import { agendaMock } from './agenda.mock';
import type { AgendaService } from './agenda.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return {
    ...real,
    atrasoSimulado: async () => {
      if (real.lerFalhas().semInternet) throw new FalhaApi('SEM_INTERNET');
    },
  };
});

const rafa = contextoDe('ac-usina', 'us-rafa');
const gabi = contextoDe('ac-usina', 'us-gabi');
const rafaMare = contextoDe('ac-mare', 'am-rafa');
const HOJE_18 = 'aula-usina-20261209-1800';
const HOJE_19 = 'aula-usina-20261209-1900';
const QUI_07 = 'aula-usina-20261210-0700';
const SEX_07 = 'aula-usina-20261211-0700';

const codigo = (p: Promise<unknown>) =>
  p.then(
    () => 'ok',
    (e: unknown) => (e instanceof FalhaApi ? e.codigo : String(e)),
  );

suiteDeContrato<AgendaService>(
  'AgendaService',
  { mock: agendaMock, http: agendaHttp },
  (agenda) => {
    beforeEach(zerarTudo);

    it('lista 14 dias no formato do contrato, com domingo e Natal fechados', async () => {
      const dias = await agenda.dias(rafa, '2026-12-07', 14);
      expect(dias).toHaveLength(14);
      for (const d of dias) expect(() => DiaDaAgenda.parse(d)).not.toThrow();
      expect(dias.find((d) => d.data === '2026-12-13')?.fechado).toBe(true);
      const natal = await agenda.dias(rafa, '2026-12-25', 1);
      expect(natal[0]).toMatchObject({ fechado: true, motivo: 'Natal', aulas: [] });
    });

    it('check-in e cancelamento mudam estado, vagas e quem vai', async () => {
      const antes = await agenda.aula(rafa, HOJE_18);
      expect(() => AulaDetalhe.parse(antes)).not.toThrow();
      expect(antes).toMatchObject({ estado: 'aberta', ocupadas: 10 });
      expect(antes!.quemVai.pessoas).toHaveLength(10);

      const feito = await agenda.fazerCheckin(rafa, { aulaId: HOJE_18, idempotencia: 'teste-001' });
      expect(feito).toMatchObject({ estado: 'checkin_feito', ocupadas: 11 });
      expect(feito.quemVai.pessoas.some((p) => p.voce)).toBe(true);

      // repetir o mesmo pedido não duplica
      const repetido = await agenda.fazerCheckin(rafa, {
        aulaId: HOJE_18,
        idempotencia: 'teste-001',
      });
      expect(repetido.ocupadas).toBe(11);

      expect(await agenda.cancelarCheckin(rafa, HOJE_18)).toEqual({
        aulaId: HOJE_18,
        contaFalta: false,
      });
      expect(await agenda.aula(rafa, HOJE_18)).toMatchObject({ estado: 'aberta', ocupadas: 10 });
    });

    it('aula lotada: entra na fila, vê a posição e sai', async () => {
      expect(await agenda.aula(rafa, HOJE_19)).toMatchObject({ estado: 'lotada', naFila: 3 });
      expect(
        await codigo(agenda.fazerCheckin(rafa, { aulaId: HOJE_19, idempotencia: 'teste-002' })),
      ).toBe('AULA_LOTADA');
      const naFila = await agenda.entrarNaFila(rafa, HOJE_19);
      expect(naFila).toMatchObject({ estado: 'na_fila', posicaoNaFila: 4, naFila: 4 });
      expect(await agenda.sairDaFila(rafa, HOJE_19)).toMatchObject({
        estado: 'lotada',
        posicaoNaFila: null,
      });
    });

    it('a fila anda com o relógio e promove até 10 min antes da aula', async () => {
      await agenda.entrarNaFila(rafa, HOJE_19);
      avancarRelogio(30 * 60 * 1000);
      expect((await agenda.aula(rafa, HOJE_19))?.posicaoNaFila).toBe(2);
      avancarRelogio(30 * 60 * 1000);
      expect(await agenda.aula(rafa, HOJE_19)).toMatchObject({
        estado: 'checkin_feito',
        entrouPelaFila: true,
      });
    });

    it('dia que ainda não abriu: avisa quando abrir', async () => {
      const sexta = await agenda.aula(rafa, SEX_07);
      expect(sexta).toMatchObject({ estado: 'abre_depois', avisarAoAbrir: false });
      expect(sexta!.abreEm).toBe(new Date('2026-12-10T07:00:00-03:00').toISOString());
      await agenda.avisarAoAbrir(rafa, SEX_07, true);
      expect((await agenda.aula(rafa, SEX_07))?.avisarAoAbrir).toBe(true);
      expect(
        await codigo(agenda.fazerCheckin(rafa, { aulaId: SEX_07, idempotencia: 'teste-003' })),
      ).toBe('CHECKIN_FORA_DA_JANELA');
    });

    it('confirmação da véspera: confirma ou libera a vaga', async () => {
      const quinta = await agenda.aula(rafa, QUI_07);
      expect(quinta).toMatchObject({
        estado: 'checkin_feito',
        exigeConfirmacao: true,
        confirmada: false,
      });
      await agenda.confirmarPresenca(rafa, QUI_07, true);
      expect((await agenda.aula(rafa, QUI_07))?.confirmada).toBe(true);
      await agenda.confirmarPresenca(rafa, QUI_07, false);
      expect((await agenda.aula(rafa, QUI_07))?.estado).toBe('aberta');
    });

    it('plano no limite da semana bloqueia o check-in', async () => {
      const r = agenda.fazerCheckin(gabi, { aulaId: HOJE_18, idempotencia: 'teste-004' });
      await expect(r).rejects.toMatchObject({
        codigo: 'PLANO_LIMITE_SEMANAL',
        detalhes: { usadas: 2, limite: 2 },
      });
    });

    it('semana e mês do aluno', async () => {
      const semana = await agenda.semana(rafa);
      expect(() => SemanaDoAluno.parse(semana)).not.toThrow();
      expect(semana).toMatchObject({
        inicio: '2026-12-07',
        meta: 3,
        feitos: 2,
        faltam: 1,
        sequencia: 7,
      });
      const mes = await agenda.mes(rafa, 2026, 12);
      expect(mes).toHaveLength(31);
      for (const d of mes) expect(() => DiaDoMes.parse(d)).not.toThrow();
      expect(mes.find((d) => d.data === '2026-12-07')?.marca).toBe('treinou');
      expect(mes.find((d) => d.data === '2026-12-10')?.marca).toBe('check');
      expect(mes.find((d) => d.data === '2026-12-25')).toMatchObject({
        marca: 'fechado',
        motivo: 'Natal',
      });
    });

    it('academia que mostra só o número não expõe quem vai', async () => {
      const [hoje] = await agenda.dias(rafaMare, '2026-12-09', 1);
      const aula = hoje!.aulas.find((a) => a.ocupadas > 0)!;
      expect(aula.quemVai).toMatchObject({ modo: 'numero', pessoas: [] });
      expect(aula.quemVai.total).toBe(aula.ocupadas);
    });

    it('sem internet, falha com SEM_INTERNET', async () => {
      gravarFalhas({ semInternet: true });
      expect(await codigo(agenda.dias(rafa, '2026-12-09', 1))).toBe('SEM_INTERNET');
    });
  },
);
