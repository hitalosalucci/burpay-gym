import {
  FalhaApi,
  type AulaDetalhe,
  type AulaParaAluno,
  type DiaDaAgenda,
  type DiaDoMes,
  type SemanaDoAluno,
} from '@burpay/contracts';
import {
  diaISO,
  diasDaSemana,
  emDiaEHora,
  inicioDaSemana,
  podeCancelar,
  podeConfirmar,
  aulaVisivel,
  podeFazerCheckin,
  resumoDaSemana,
  sequenciaDeSemanas,
} from '@burpay/contracts/regras';
import { fechamentoDoDia, pessoas } from '@burpay/mocks';
import { aulaPorId, aulasDoDia } from '../mock/aulas.mock';
import { addDays, format } from 'date-fns';
import { agora } from '../relogio';
import { atrasoSimulado, consumirFalha } from '../mock/infra.mock';
import {
  aplicarFila,
  fixturesDa,
  lerEstado,
  meuCheckin,
  montarAula,
  mudarEstado,
  reservasNoDiaDe,
  usadasNaSemanaDe,
  type ContextoDoAluno,
  type EstadoDoAluno,
} from '../mock/aluno.mock';
import { corDaConta, iniciaisDe, lerContaNova } from '../mock/conta-nova.mock';
import { treinoDaAulaMock } from '../treinos/treinos.mock';
import type { AgendaService } from './agenda.service';
import { planosDa } from '../mock/gestao.mock';

export function eu(ctx: ContextoDoAluno) {
  const p = pessoas.find((x) => x.id === ctx.contaId);
  if (p) return { nome: p.nome, iniciais: p.iniciais, corAvatar: p.corAvatar };
  const nova = lerContaNova(ctx.contaId);
  const nome = nova?.nome ?? 'Você';
  return { nome, iniciais: iniciaisDe(nome), corAvatar: corDaConta(ctx.contaId) };
}

function estadoAtual(ctx: ContextoDoAluno): EstadoDoAluno {
  return aplicarFila(ctx, lerEstado(ctx));
}

const somarDias = (dia: string, n: number) =>
  format(addDays(emDiaEHora(dia, '12:00'), n), 'yyyy-MM-dd');

function diaDaAgenda(ctx: ContextoDoAluno, estado: EstadoDoAluno, dia: string): DiaDaAgenda {
  const motivo = fechamentoDoDia(ctx.academia, dia);
  const hoje = diaISO(agora());
  if (!motivo && !aulaVisivel(dia, hoje, ctx.academia.regras)) {
    // Além dos dias visíveis: o dia aparece na faixa, as aulas só quando a agenda abrir.
    const abreEm = somarDias(dia, 1 - ctx.academia.regras.diasVisiveis);
    return { data: dia, fechado: false, motivo: null, abreEm, aulas: [] };
  }
  const aulas = aulasDoDia(ctx.academia, dia).map((a) => montarAula(ctx, estado, a, eu(ctx)));
  return { data: dia, fechado: !!motivo || aulas.length === 0, motivo, abreEm: null, aulas };
}

function aulaOuErro(ctx: ContextoDoAluno, estado: EstadoDoAluno, aulaId: string): AulaParaAluno {
  const base = aulaPorId(ctx.academia, aulaId);
  if (!base) throw new FalhaApi('NAO_ENCONTRADO');
  return montarAula(ctx, estado, base, eu(ctx));
}

function planoDe(ctx: ContextoDoAluno, estado: EstadoDoAluno) {
  const id = estado.assinatura?.planoId;
  return planosDa(ctx.academia).find((p) => p.id === id) ?? null;
}

/** Bloqueios do plano antes do check-in (regra pura `podeFazerCheckin`). */
export function checarPlano(ctx: ContextoDoAluno, estado: EstadoDoAluno, inicioDaAula: string) {
  const r = podeFazerCheckin({
    assinatura: estado.assinatura,
    limite: planoDe(ctx, estado)?.limite ?? null,
    usadasNaSemana: usadasNaSemanaDe(estado, inicioDaAula),
    noDia: reservasNoDiaDe(estado, inicioDaAula),
    regras: ctx.academia.regras,
    diaDaAula: diaISO(inicioDaAula),
  });
  if (r.ok) return;
  const b = r.bloqueio;
  if (b.motivo === 'limite_diario') {
    throw new FalhaApi('LIMITE_DIARIO', 'limite', { noDia: b.noDia, limite: b.limite });
  }
  if (b.motivo === 'limite_semanal') {
    throw new FalhaApi('PLANO_LIMITE_SEMANAL', 'limite', { usadas: b.usadas, limite: b.limite });
  }
  if (b.motivo === 'atraso') {
    throw new FalhaApi('PLANO_BLOQUEADO', 'atraso', {
      diasDeAtraso: b.diasDeAtraso,
      emAbertoCentavos: b.emAbertoCentavos,
    });
  }
  throw new FalhaApi('SEM_PLANO');
}

/** Faz o check-in no estado (sem checar o plano): usado pelo pedido do aluno e pela avulsa paga. */
export function registrarCheckin(
  ctx: ContextoDoAluno,
  aulaId: string,
  origem: 'aluno' | 'convite',
  avulsa: boolean,
): void {
  mudarEstado(ctx, (e) => ({
    ...e,
    fila: e.fila.filter((f) => f.aulaId !== aulaId),
    avisar: e.avisar.filter((a) => a !== aulaId),
    checkins: [
      ...e.checkins.filter((c) => c.aulaId !== aulaId),
      {
        id: `ck-${aulaId}-${Date.now().toString(36)}`,
        aulaId,
        contaId: ctx.contaId,
        status: 'feito',
        origem,
        avulsa,
        criadoEm: agora().toISOString(),
      },
    ],
  }));
}

export const agendaMock: AgendaService = {
  async dias(ctx, desde, quantidade) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    return Array.from({ length: quantidade }, (_, i) =>
      diaDaAgenda(ctx, estado, somarDias(desde, i)),
    );
  },

  async aula(ctx, aulaId) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const base = aulaPorId(ctx.academia, aulaId);
    if (!base) return null;
    const aula = montarAula(ctx, estado, base, eu(ctx));
    return { ...aula, treino: treinoDaAulaMock(ctx.academia, base) } satisfies AulaDetalhe;
  },

  async mes(ctx, ano, mes) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const fx = fixturesDa(ctx.academia);
    const historico = new Set(
      fx.alunos.find((a) => a.contaId === ctx.contaId)?.historico.diasTreinados ?? [],
    );
    const primeiro = `${ano}-${String(mes).padStart(2, '0')}-01`;
    const dias: DiaDoMes[] = [];
    for (let d = primeiro; d.slice(0, 7) === primeiro.slice(0, 7); d = somarDias(d, 1)) {
      const dia = diaDaAgenda(ctx, estado, d);
      const marca =
        historico.has(d) || dia.aulas.some((a) => a.estado === 'treinou')
          ? 'treinou'
          : dia.aulas.some((a) => a.estado === 'checkin_feito' || a.estado === 'na_fila')
            ? 'check'
            : dia.fechado
              ? 'fechado'
              : 'aula';
      dias.push({ data: d, marca, motivo: dia.motivo });
    }
    return dias;
  },

  async semana(ctx) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const t = agora();
    const hoje = diaISO(t);
    const dias = diasDaSemana(t).map((d) => {
      const dia = diaDaAgenda(ctx, estado, d);
      return {
        data: d,
        treinou: dia.aulas.some((a) => a.estado === 'treinou'),
        reservado: dia.aulas.some((a) => a.estado === 'checkin_feito'),
        falta: estado.checkins.some(
          (c) => c.status === 'falta' && dia.aulas.some((a) => a.id === c.aulaId),
        ),
        fechado: dia.fechado,
      };
    });
    const r = resumoDaSemana({ hoje, meta: estado.meta, dias });
    const anteriores =
      fixturesDa(ctx.academia).alunos.find((a) => a.contaId === ctx.contaId)?.historico
        .semanasAnteriores ?? [];
    const diasAbertos = dias.filter((d) => !d.fechado).length;
    return {
      inicio: diaISO(inicioDaSemana(t)),
      meta: estado.meta,
      feitos: r.feitos,
      faltam: r.faltam,
      sequencia: sequenciaDeSemanas(anteriores, {
        feitos: r.feitos,
        meta: estado.meta,
        diasAbertos,
      }),
      dias: r.dias,
    } satisfies SemanaDoAluno;
  },

  async fazerCheckin(ctx, pedido) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const aula = aulaOuErro(ctx, estado, pedido.aulaId);
    if (aula.estado === 'checkin_feito') return aula;
    if (consumirFalha('proximoCheckin')) throw new FalhaApi('ERRO_INTERNO', 'falha simulada');
    if (aula.estado === 'lotada') throw new FalhaApi('AULA_LOTADA');
    if (aula.estado !== 'aberta' && aula.estado !== 'na_fila') {
      throw new FalhaApi('CHECKIN_FORA_DA_JANELA');
    }
    checarPlano(ctx, estado, aula.inicio);
    registrarCheckin(ctx, aula.id, 'aluno', false);
    return aulaOuErro(ctx, lerEstado(ctx), aula.id);
  },

  async cancelarCheckin(ctx, aulaId) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const aula = aulaOuErro(ctx, estado, aulaId);
    if (!meuCheckin(estado, aulaId)) return { aulaId, contaFalta: false };
    if (!podeCancelar(aula, ctx.academia.regras, agora())) {
      throw new FalhaApi('CHECKIN_FORA_DA_JANELA', 'prazo de cancelamento');
    }
    mudarEstado(ctx, (e) => ({
      ...e,
      confirmadas: e.confirmadas.filter((a) => a !== aulaId),
      checkins: e.checkins.map((c) =>
        c.aulaId === aulaId && c.status === 'feito' ? { ...c, status: 'cancelado' as const } : c,
      ),
    }));
    return { aulaId, contaFalta: false };
  },

  async entrarNaFila(ctx, aulaId) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const aula = aulaOuErro(ctx, estado, aulaId);
    if (aula.estado === 'na_fila') throw new FalhaApi('JA_NA_FILA');
    if (aula.estado !== 'lotada' || !ctx.academia.regras.fila) {
      throw new FalhaApi('CHECKIN_FORA_DA_JANELA');
    }
    checarPlano(ctx, estado, aula.inicio);
    mudarEstado(ctx, (e) => ({
      ...e,
      fila: [...e.fila, { aulaId, desde: agora().toISOString() }],
    }));
    return aulaOuErro(ctx, lerEstado(ctx), aulaId);
  },

  async sairDaFila(ctx, aulaId) {
    await atrasoSimulado();
    mudarEstado(ctx, (e) => ({ ...e, fila: e.fila.filter((f) => f.aulaId !== aulaId) }));
    return aulaOuErro(ctx, lerEstado(ctx), aulaId);
  },

  async avisarAoAbrir(ctx, aulaId, ligado) {
    await atrasoSimulado();
    mudarEstado(ctx, (e) => ({
      ...e,
      avisar: ligado ? [...new Set([...e.avisar, aulaId])] : e.avisar.filter((a) => a !== aulaId),
    }));
  },

  async confirmarPresenca(ctx, aulaId, vou) {
    await atrasoSimulado();
    const estado = estadoAtual(ctx);
    const aula = aulaOuErro(ctx, estado, aulaId);
    if (!meuCheckin(estado, aulaId)) throw new FalhaApi('NAO_ENCONTRADO');
    if (!podeConfirmar(aula, ctx.academia.regras, agora())) {
      throw new FalhaApi('CHECKIN_FORA_DA_JANELA', 'prazo de confirmação');
    }
    mudarEstado(ctx, (e) =>
      vou
        ? { ...e, confirmadas: [...new Set([...e.confirmadas, aulaId])] }
        : {
            ...e,
            confirmadas: e.confirmadas.filter((a) => a !== aulaId),
            checkins: e.checkins.map((c) =>
              c.aulaId === aulaId && c.status === 'feito'
                ? { ...c, status: 'cancelado' as const }
                : c,
            ),
          },
    );
  },
};
