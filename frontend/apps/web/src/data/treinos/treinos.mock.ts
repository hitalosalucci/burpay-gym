import {
  EntradaDeResultado,
  FalhaApi,
  type Academia,
  type FichaCompleta,
  type Aula,
  type LinhaDaTurma,
  type Recorde,
  type ResultadoDoWod,
  type ResultadosDaAula,
  type TreinoDaAula,
  type TreinoDeHoje,
  type VersaoDoTreino,
  type WodDoDia,
} from '@burpay/contracts';
import {
  aplicarRecorde,
  diaISO,
  emDiaEHora,
  ordenarTurma,
  vespera,
} from '@burpay/contracts/regras';
import { colegasNaAula } from '@burpay/mocks';
import { aulaPorId, aulasDoDia } from '../mock/aulas.mock';
import {
  fichasPublicadas,
  HORA_DO_WOD,
  resumoDoDia,
  wodDe,
  wodsDoDia,
} from '../mock/publicado.mock';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { fixturesDa, lerEstado, meuCheckin, type ContextoDoAluno } from '../mock/aluno.mock';
import { lerConteudo, mudarConteudo, novoId } from '../mock/conteudo.mock';
import type { TreinosService } from './treinos.service';

/** O WOD de um dia sai na véspera, às 20:00. */
const publicado = (dia: string) =>
  agora().getTime() >= emDiaEHora(vespera(dia), HORA_DO_WOD).getTime();

const TEXTO_DA_MODALIDADE: Record<string, TreinoDaAula> = {
  mobilidade: {
    titulo: 'Mobilidade · quadril e ombro',
    texto: '40 min de mobilidade guiada e 20 de respiração.',
  },
  spinning: {
    titulo: 'Spinning · intervalado',
    texto: '45 min de bike com tiros de 30 s. Leve água.',
  },
  funcional: {
    titulo: 'Funcional · circuito',
    texto: 'Circuito de 8 estações, 3 voltas. Todos os níveis.',
  },
  pilates: { titulo: 'Pilates · solo', texto: 'Core, postura e respiração no colchonete.' },
};

/** Treino mostrado na folha da aula. */
export function treinoDaAulaMock(academia: Academia, aula: Aula): TreinoDaAula {
  const dia = diaISO(aula.inicio);
  const wod = wodDe(academia, dia, aula.modalidadeId);
  if (wod && publicado(dia)) {
    const principal = wod.blocos[wod.blocos.length - 1]!;
    return {
      titulo: `WOD · ${wod.formato}`,
      texto: `${principal.esquema} · ${(principal.versoes?.rx ?? []).join(' · ')}`,
    };
  }
  const extra = TEXTO_DA_MODALIDADE[aula.modalidadeId];
  if (extra) return extra;
  return { titulo: 'WOD', texto: `Sai na véspera, às ${HORA_DO_WOD}.` };
}

/** Completa a carga dos blocos de força com o seu 1RM. */
function comSeuRm(ctx: ContextoDoAluno, wod: WodDoDia): WodDoDia {
  const recordes = lerConteudo(ctx).recordes;
  return {
    ...wod,
    blocos: wod.blocos.map((b) => {
      if (!b.carga) return b;
      const rm = recordes.find(
        (r) => r.unidade === 'kg' && r.movimento.toLowerCase() === b.carga!.movimento.toLowerCase(),
      );
      return { ...b, carga: { ...b.carga, umRmKg: rm?.valor ?? null } };
    }),
  };
}

const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

const nomeCurto = (nome: string) => {
  const [primeiro, ...resto] = nome.split(' ');
  const ultimo = resto[resto.length - 1];
  return ultimo ? `${primeiro} ${ultimo[0]}.` : (primeiro ?? nome);
};

type Marca = Pick<ResultadoDoWod, 'capEstourado' | 'tempoSeg' | 'rounds' | 'reps' | 'cargaKg'>;

/** Resultado simulado de um colega: estável por pessoa e aula. */
function marcaDoColega(wod: WodDoDia, semente: number): Marca & { versao: VersaoDoTreino } {
  const versao: VersaoDoTreino =
    semente % 10 < 7 ? 'rx' : semente % 10 < 9 ? 'scaled' : 'iniciante';
  const base = { capEstourado: false, tempoSeg: null, rounds: null, reps: null, cargaKg: null };
  const { tipo, capMin, totalReps } = wod.resultado;
  if (tipo === 'tempo' && capMin) {
    if (semente % 7 === 0) {
      return {
        ...base,
        versao,
        capEstourado: true,
        reps: totalReps ? totalReps - 1 - (semente % 9) : null,
      };
    }
    const cap = capMin * 60;
    return {
      ...base,
      versao,
      tempoSeg: Math.round(cap * 0.5 + (semente % Math.round(cap * 0.45))),
    };
  }
  if (tipo === 'rounds') return { ...base, versao, rounds: 5 + (semente % 5), reps: semente % 20 };
  if (tipo === 'carga') return { ...base, versao, cargaKg: 40 + (semente % 28) * 2.5 };
  if (tipo === 'reps') return { ...base, versao, reps: 40 + (semente % 60) };
  return { ...base, versao };
}

const fimDa = (aula: Aula) => Date.parse(aula.fim);

/** Quadro da aula: colegas (se a aula já terminou) e você, na versão escolhida. */
function quadro(
  ctx: ContextoDoAluno,
  aula: Aula,
  wod: WodDoDia,
  meu: ResultadoDoWod | null,
  versao: VersaoDoTreino,
): LinhaDaTurma[] {
  const fx = fixturesDa(ctx.academia);
  const terminou = fimDa(aula) <= agora().getTime();
  const colegas = terminou
    ? colegasNaAula(
        { ...fx, turma: fx.turma.filter((c) => c.id !== ctx.contaId) },
        aula.id,
        Math.min(aula.ocupadas, 12),
      ).filter((c) => hash(c.id + aula.id) % 10 < 7)
    : [];
  return ordenarTurma(
    [
      ...colegas.map((c) => ({
        ...marcaDoColega(wod, hash(c.id + aula.id)),
        nome: nomeCurto(c.nome),
        voce: false,
      })),
      ...(meu ? [{ ...meu, nome: 'Você', voce: true }] : []),
    ],
    wod,
    versao,
  );
}

interface ResultadoGuardado extends ResultadoDoWod {
  /** Recorde do benchmark antes deste resultado (para corrigir sem contar duas vezes). */
  recordeAntes?: { valor: number; data: string } | null;
}

function montarResultados(ctx: ContextoDoAluno, aulaId: string): ResultadosDaAula {
  const aula = aulaPorId(ctx.academia, aulaId);
  if (!aula) throw new FalhaApi('NAO_ENCONTRADO');
  const dia = diaISO(aula.inicio);
  const wodBase = wodDe(ctx.academia, dia, aula.modalidadeId);
  const wod = wodBase && publicado(dia) ? comSeuRm(ctx, wodBase) : null;
  const guardado = lerConteudo(ctx).resultados.find((r) => r.aulaId === aulaId) as
    ResultadoGuardado | undefined;
  const { recordeAntes, ...meu } = guardado ?? { recordeAntes: undefined };
  const resultado = guardado ? (meu as ResultadoDoWod) : null;
  let recorde: ResultadosDaAula['recorde'] = null;
  if (wod?.benchmark && resultado && recordeAntes !== undefined) {
    const valor = resultado.tempoSeg ?? resultado.rounds;
    const novo =
      !resultado.capEstourado &&
      valor !== null &&
      (recordeAntes === null ||
        (wod.resultado.tipo === 'tempo' ? valor < recordeAntes.valor : valor > recordeAntes.valor));
    recorde = {
      novo,
      anterior: recordeAntes?.valor ?? null,
      anteriorEm: recordeAntes?.data ?? null,
    };
  }
  return {
    aulaId,
    inicio: aula.inicio,
    wod,
    meu: resultado,
    turma: wod ? quadro(ctx, aula, wod, resultado, resultado?.versao ?? 'rx') : [],
    recorde,
  };
}

/** Ficha da vez: a de exemplo do dia, entre as que a equipe publicou para você. */
function fichaDaSemana(ctx: ContextoDoAluno): FichaCompleta | null {
  const fx = fixturesDa(ctx.academia);
  if (ctx.academia.tipo === 'box') return null;
  const publicadas = fichasPublicadas(ctx.academia, ctx.contaId);
  if (!publicadas?.length) return fx.fichaCompleta;
  return publicadas.find((f) => f.id === fx.fichaCompleta?.id) ?? publicadas[0]!;
}

export const treinosMock: TreinosService = {
  async doDia(ctx) {
    await atrasoSimulado();
    if (ctx.academia.tipo !== 'box') return null;
    const hoje = diaISO(agora());
    return resumoDoDia(ctx.academia, hoje);
  },

  async ficha(ctx) {
    await atrasoSimulado();
    const f = fichaDaSemana(ctx);
    if (!f) return null;
    return {
      id: f.id,
      nome: f.nome,
      foco: f.foco,
      exercicios: f.itens.length,
      duracaoMin: f.duracaoMin,
      autoria: f.autoria,
    };
  },

  async deHoje(ctx) {
    await atrasoSimulado();
    const hoje = diaISO(agora());
    const estado = lerEstado(ctx);
    const conteudo = lerConteudo(ctx);
    const aulas = aulasDoDia(ctx.academia, hoje);
    return wodsDoDia(ctx.academia, hoje).map((w): TreinoDeHoje => {
      const doTipo = aulas.filter((a) => a.modalidadeId === w.modalidadeId);
      const minha = doTipo.find((a) => meuCheckin(estado, a.id));
      const anterior = [...doTipo]
        .filter((a) => fimDa(a) <= agora().getTime() && a.id !== minha?.id)
        .pop();
      const wod = comSeuRm(ctx, w);
      const linhas = anterior ? quadro(ctx, anterior, wod, null, 'rx') : [];
      return {
        wod,
        minhaAula: minha
          ? {
              aulaId: minha.id,
              inicio: minha.inicio,
              podeRegistrar: Date.parse(minha.inicio) <= agora().getTime(),
              registrado: conteudo.resultados.some((r) => r.aulaId === minha.id),
            }
          : null,
        turmaAnterior: anterior
          ? { inicio: anterior.inicio, total: linhas.length, linhas: linhas.slice(0, 3) }
          : null,
      };
    });
  },

  async resultados(ctx, aulaId) {
    await atrasoSimulado();
    return montarResultados(ctx, aulaId);
  },

  async registrarResultado(ctx, aulaId, entrada) {
    await atrasoSimulado();
    const dados = EntradaDeResultado.parse(entrada);
    const atual = montarResultados(ctx, aulaId);
    const aula = aulaPorId(ctx.academia, aulaId)!;
    if (!atual.wod) throw new FalhaApi('NAO_ENCONTRADO');
    if (!meuCheckin(lerEstado(ctx), aulaId)) {
      throw new FalhaApi('SEM_CHECKIN_NA_AULA');
    }
    if (Date.parse(aula.inicio) > agora().getTime()) {
      throw new FalhaApi('AULA_NAO_COMECOU');
    }
    const wod = atual.wod;
    const t = agora();
    mudarConteudo(ctx, (c) => {
      const antigo = c.resultados.find((r) => r.aulaId === aulaId) as ResultadoGuardado | undefined;
      let recordes = c.recordes;
      let recordeAntes: ResultadoGuardado['recordeAntes'] = null;
      if (wod.benchmark) {
        const atualRec = recordes.find((r) => r.movimento === wod.benchmark);
        recordeAntes =
          antigo && antigo.recordeAntes !== undefined
            ? antigo.recordeAntes
            : atualRec
              ? { valor: atualRec.valor, data: atualRec.data }
              : null;
        // Volta o recorde ao que era antes deste resultado e aplica a marca nova.
        if (atualRec) {
          recordes = recordeAntes
            ? recordes.map((r) =>
                r.id === atualRec.id
                  ? { ...r, valor: recordeAntes!.valor, data: recordeAntes!.data }
                  : r,
              )
            : recordes.filter((r) => r.id !== atualRec.id);
        }
        const valor = wod.resultado.tipo === 'tempo' ? dados.tempoSeg : dados.rounds;
        if (!dados.capEstourado && valor) {
          recordes = aplicarRecorde(
            recordes,
            {
              movimento: wod.benchmark,
              categoria: 'benchmark',
              unidade: wod.resultado.tipo === 'tempo' ? 'tempo' : 'rounds',
              valor,
            },
            diaISO(t),
            novoId('pr'),
          ).recordes;
        }
      } else if (
        wod.resultado.tipo === 'carga' &&
        dados.cargaKg &&
        wod.resultado.movimentoDeCarga
      ) {
        const mov = wod.resultado.movimentoDeCarga;
        recordes = aplicarRecorde(
          recordes,
          {
            movimento: mov,
            categoria: /snatch|clean|jerk/i.test(mov) ? 'lpo' : 'forca',
            unidade: 'kg',
            valor: dados.cargaKg,
          },
          diaISO(t),
          novoId('pr'),
        ).recordes;
      }
      const resultado: ResultadoGuardado = {
        id: antigo?.id ?? novoId('rs'),
        aulaId,
        data: diaISO(aula.inicio),
        ...dados,
        registradoEm: t.toISOString(),
        recordeAntes,
      };
      return {
        ...c,
        recordes,
        resultados: [...c.resultados.filter((r) => r.aulaId !== aulaId), resultado],
      };
    });
    return montarResultados(ctx, aulaId);
  },

  async recordes(ctx) {
    await atrasoSimulado();
    return lerConteudo(ctx).recordes;
  },

  async novoRecorde(ctx, marca) {
    await atrasoSimulado();
    let saida!: { recorde: Recorde; novo: boolean };
    mudarConteudo(ctx, (c) => {
      const r = aplicarRecorde(c.recordes, marca, diaISO(agora()), novoId('pr'));
      saida = { recorde: r.recorde, novo: r.novo };
      return { ...c, recordes: r.recordes };
    });
    return saida;
  },

  async fichaCompleta(ctx) {
    await atrasoSimulado();
    return fichaDaSemana(ctx);
  },

  async execucao(ctx) {
    await atrasoSimulado();
    const e = lerConteudo(ctx).execucao;
    return e && e.data === diaISO(agora()) ? e : null;
  },

  async salvarExecucao(ctx, execucao) {
    await atrasoSimulado();
    mudarConteudo(ctx, (c) => ({ ...c, execucao }));
    return execucao;
  },
};
