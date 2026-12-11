import { describe, expect, it } from 'vitest';
import {
  Academia,
  Assinatura,
  Aviso,
  Evento,
  FichaCompleta,
  Inscricao,
  Recorde,
  WodDoDia,
  Checkin,
  ContaPlataforma,
  Convite,
  FormularioCadastro,
  Plano,
  ResumoDaFicha,
  ResumoDeAvisos,
  TreinoDoDia,
  Usuario,
} from '@burpay/contracts';
import {
  academias,
  aulaBasePorId,
  aulasBaseDoDia,
  fixturesPorAcademia,
  pessoas,
  superadmins,
} from './index';
import { AGORA_PADRAO, agora, avancarRelogio, zerarRelogio } from './relogio';

describe('fixtures seguem o contrato', () => {
  it.each(academias.map((a) => [a.marca.nome, a] as const))('%s', (_, a) => {
    expect(() => Academia.parse(a)).not.toThrow();
  });

  it('pessoas e super-admin', () => {
    for (const p of pessoas) expect(() => Usuario.parse(p), p.id).not.toThrow();
    for (const s of superadmins) expect(() => ContaPlataforma.parse(s)).not.toThrow();
  });

  it('cada academia tem aluno, aluno novo, professor, recepção e dono', () => {
    for (const a of academias) {
      const daAcademia = pessoas.filter((p) => p.academiaId === a.id);
      expect(daAcademia.filter((p) => p.perfis.includes('aluno')).length).toBeGreaterThanOrEqual(2);
      for (const perfil of ['professor', 'recepcao', 'dono'] as const) {
        expect(
          daAcademia.some((p) => p.perfis.includes(perfil)),
          `${a.id} ${perfil}`,
        ).toBe(true);
      }
    }
  });

  it('e-mail e celular são únicos dentro da academia', () => {
    for (const a of academias) {
      const daAcademia = pessoas.filter((p) => p.academiaId === a.id);
      expect(new Set(daAcademia.map((p) => p.email)).size).toBe(daAcademia.length);
      expect(new Set(daAcademia.map((p) => p.celular)).size).toBe(daAcademia.length);
    }
  });

  it('slugs e códigos não se repetem', () => {
    expect(new Set(academias.map((a) => a.endereco.slug)).size).toBe(academias.length);
    expect(new Set(academias.map((a) => a.endereco.codigo)).size).toBe(academias.length);
  });
});

describe('relógio simulado', () => {
  it('começa na quarta, 09/12/2026, 16:50 e avança', () => {
    zerarRelogio();
    expect(agora().toISOString()).toBe(new Date(AGORA_PADRAO).toISOString());
    avancarRelogio(60 * 60 * 1000);
    expect(agora().getTime() - Date.parse(AGORA_PADRAO)).toBe(3600000);
    zerarRelogio();
  });

  it('grade, planos, alunos, convites e formulário seguem o contrato', () => {
    for (const a of academias) {
      const fx = fixturesPorAcademia[a.id]!;
      expect(fx, a.id).toBeDefined();
      for (const p of fx.planos) expect(() => Plano.parse(p), p.id).not.toThrow();
      for (const c of fx.convites) expect(() => Convite.parse(c), c.codigo).not.toThrow();
      for (const t of fx.treinos) expect(() => TreinoDoDia.parse(t)).not.toThrow();
      if (fx.ficha) expect(() => ResumoDaFicha.parse(fx.ficha)).not.toThrow();
      expect(() => FormularioCadastro.parse(fx.formulario)).not.toThrow();
      expect(() => ResumoDeAvisos.parse(fx.avisos)).not.toThrow();
      for (const w of fx.wods) expect(() => WodDoDia.parse(w), w.data).not.toThrow();
      if (fx.fichaCompleta) expect(() => FichaCompleta.parse(fx.fichaCompleta)).not.toThrow();
      for (const av of fx.listaDeAvisos) expect(() => Aviso.parse(av), av.id).not.toThrow();
      for (const e of fx.eventos) {
        expect(() => Evento.parse({ ...e, minhaInscricao: null }), e.id).not.toThrow();
      }
      for (const aluno of fx.alunos) {
        for (const r of aluno.recordes ?? []) expect(() => Recorde.parse(r), r.id).not.toThrow();
        for (const i of aluno.inscricoes ?? []) {
          expect(() => Inscricao.parse(i), i.id).not.toThrow();
          expect(
            fx.eventos.some((e) => e.id === i.eventoId),
            i.id,
          ).toBe(true);
        }
      }
      // O resumo do início é o mesmo WOD da tela de treino.
      expect(fx.treinos).toHaveLength(fx.wods.length);
      for (const aluno of fx.alunos) {
        expect(
          pessoas.some((p) => p.id === aluno.contaId && p.academiaId === a.id),
          aluno.contaId,
        ).toBe(true);
        if (aluno.assinatura) {
          expect(() => Assinatura.parse(aluno.assinatura)).not.toThrow();
          expect(fx.planos.some((p) => p.id === aluno.assinatura!.planoId)).toBe(true);
        }
        for (const c of aluno.checkins) {
          expect(() => Checkin.parse(c)).not.toThrow();
          expect(aulaBasePorId(a, fx, c.aulaId), c.aulaId).not.toBeNull();
        }
      }
      for (const c of fx.convites) {
        if (c.primeiraAulaId) expect(aulaBasePorId(a, fx, c.primeiraAulaId)).not.toBeNull();
      }
    }
  });

  it('gera a grade da semana: aulas no dia útil, nada no Natal', () => {
    const usina = academias[0]!;
    const fx = fixturesPorAcademia[usina.id]!;
    const quarta = aulasBaseDoDia(usina, fx, '2026-12-09');
    expect(quarta.map((x) => x.inicio.slice(11, 16))).toEqual([
      '09:00',
      '10:00',
      '15:00',
      '20:00',
      '21:00',
      '22:00',
    ]);
    expect(quarta.find((x) => x.id === 'aula-usina-20261209-1800')?.ocupadas).toBe(10);
    expect(quarta.find((x) => x.id === 'aula-usina-20261209-1900')).toMatchObject({
      ocupadas: 16,
      naFila: 3,
    });
    expect(aulasBaseDoDia(usina, fx, '2026-12-25')).toEqual([]);
    expect(aulasBaseDoDia(usina, fx, '2026-12-13')).toEqual([]);
  });
});

describe('dados da equipe', () => {
  it('saúde, recordes, fichas e devedores apontam para gente da academia', () => {
    for (const a of academias) {
      const fx = fixturesPorAcademia[a.id]!;
      const ids = new Set([...fx.turma.map((t) => t.id), ...fx.alunos.map((x) => x.contaId)]);
      for (const [id, info] of Object.entries(fx.equipe.pessoas)) {
        expect(ids.has(id), `${a.id}: ${id}`).toBe(true);
        for (const r of info.recordes ?? []) expect(() => Recorde.parse(r)).not.toThrow();
        if (info.semanas) expect(info.semanas).toHaveLength(4);
      }
      for (const d of fx.equipe.devedores) {
        expect(ids.has(d.id), d.id).toBe(true);
        expect(d.centavos).toBeGreaterThan(0);
      }
      for (const [id, f] of Object.entries(fx.equipe.fichas)) {
        expect(
          fx.alunos.some((x) => x.contaId === id),
          id,
        ).toBe(true);
        for (const ficha of f.fichas) expect(() => FichaCompleta.parse(ficha)).not.toThrow();
      }
    }
  });
});

describe('plataforma', () => {
  it('academias, faturas e saúde seguem os contratos', async () => {
    const c = await import('@burpay/contracts');
    const m = await import('./index');
    for (const a of m.academiasDaPlataforma) c.AcademiaNaPlataforma.parse(a);
    for (const f of m.faturasDaPlataforma) c.FaturaDaPlataforma.parse(f);
    c.SaudeDaPlataforma.parse(m.saudeDaPlataforma);
  });
  it('as três academias de exemplo batem com o endereço delas', async () => {
    const m = await import('./index');
    for (const a of m.academias) {
      const p = m.academiasDaPlataforma.find((x) => x.id === a.id);
      expect(p?.noApp).toBe(true);
      expect(p?.slug).toBe(a.endereco.slug);
      expect(p?.codigo).toBe(a.endereco.codigo);
      expect(p?.modo).toBe(a.endereco.modo);
    }
  });
});
