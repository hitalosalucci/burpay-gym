import type { Evolucao } from '@burpay/contracts';
import {
  avaliarConquistas,
  diaISO,
  emDiaEHora,
  inicioDaSemana,
  montarRanking,
} from '@burpay/contracts/regras';
import { lerIdDaAula } from '@burpay/mocks';
import { addDays, differenceInCalendarMonths, format } from 'date-fns';
import { agora } from '../relogio';
import { atrasoSimulado } from '../mock/infra.mock';
import { dadosIniciais, fixturesDa, lerEstado, type ContextoDoAluno } from '../mock/aluno.mock';
import { lerConteudo } from '../mock/conteudo.mock';
import { agendaMock } from '../agenda/agenda.mock';
import type { EvolucaoService } from './evolucao.service';

/** Dias da semana (0 = segunda) em que cada meta costuma treinar. */
const PADRAO: Record<number, number[]> = {
  1: [2],
  2: [1, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
  7: [0, 1, 2, 3, 4, 5, 6],
};

const dia = (iso: string) => emDiaEHora(iso, '12:00');
const mais = (iso: string, n: number) => format(addDays(dia(iso), n), 'yyyy-MM-dd');

/**
 * Histórico simulado: desde a entrada, a meta da semana com algumas semanas fracas. As semanas
 * descritas nas fixtures (dias treinados de verdade) valem no lugar do padrão.
 */
function historicoSimulado(ctx: ContextoDoAluno, meta: number, ate: string): string[] {
  const d = dadosIniciais(ctx.academia, ctx.contaId);
  const desde = d?.desde ?? d?.assinatura?.inicio ?? ate;
  const reais = new Set(d?.historico.diasTreinados ?? []);
  const semanasReais = new Set([...reais].map((x) => diaISO(inicioDaSemana(dia(x)))));
  const dias: string[] = [...reais].filter((x) => x < ate);
  let seg = diaISO(inicioDaSemana(dia(desde)));
  for (let w = 0; seg < ate; w++, seg = mais(seg, 7)) {
    if (semanasReais.has(seg)) continue;
    const fraca = w % 9 === 4 || w % 13 === 7;
    const padrao = PADRAO[Math.min(7, Math.max(1, meta))] ?? [];
    for (const i of fraca ? padrao.slice(0, 1) : padrao) {
      const x = mais(seg, i);
      if (x >= desde && x < ate) dias.push(x);
    }
  }
  return dias;
}

const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

export const evolucaoMock: EvolucaoService = {
  async resumo(ctx) {
    await atrasoSimulado();
    const t = agora();
    const hoje = diaISO(t);
    const estado = lerEstado(ctx);
    const conteudo = lerConteudo(ctx);
    const fx = fixturesDa(ctx.academia);
    const d = dadosIniciais(ctx.academia, ctx.contaId);
    const segunda = diaISO(inicioDaSemana(t));

    // Presenças desta semana: check-ins de aulas que já começaram.
    const recentes = estado.checkins
      .filter((c) => c.status === 'feito' || c.status === 'presente')
      .map((c) => lerIdDaAula(c.aulaId))
      .filter((x): x is NonNullable<typeof x> => !!x)
      .filter((x) => emDiaEHora(x.dia, x.hora).getTime() <= t.getTime());
    const treinados = new Set([
      ...historicoSimulado(ctx, estado.meta, segunda),
      ...recentes.map((x) => x.dia),
    ]);
    const todos = [...treinados].sort();

    const semana = await agendaMock.semana(ctx);
    const melhor = Math.max(d?.melhorSequencia ?? 0, semana.sequencia);
    const ano = Number(hoje.slice(0, 4));
    const mesAtual = hoje.slice(0, 7);
    const feitosNoMes = todos.filter((x) => x.startsWith(mesAtual)).length;
    const desde = d?.desde ?? d?.assinatura?.inicio ?? hoje;
    const inicioDoMapa = mais(segunda, -25 * 7);

    const conquistas = ctx.academia.regras.conquistas
      ? avaliarConquistas({
          aulas: todos.length,
          melhorSequencia: melhor,
          mesesDeCasa: differenceInCalendarMonths(dia(hoje), dia(desde)),
          recordes: conteudo.recordes.length,
          aulasAntesDas7: Math.floor(todos.length / 18),
          eventos: conteudo.inscricoes.filter(
            (i) =>
              i.status === 'confirmada' &&
              Date.parse(fx.eventos.find((e) => e.id === i.eventoId)?.inicio ?? '') < t.getTime(),
          ).length,
        })
      : null;

    const ranking = ctx.academia.regras.ranking
      ? montarRanking(
          [
            ...fx.turma
              .filter((c) => c.id !== ctx.contaId)
              .map((c) => ({
                id: c.id,
                nome: c.nome.split(' ')[0] + ' ' + (c.nome.split(' ')[1]?.[0] ?? '') + '.',
                presencas: 1 + (hash(c.id + mesAtual) % 8),
                sequencia: hash(c.id) % 12,
              })),
            { id: ctx.contaId, nome: 'Você', presencas: feitosNoMes, sequencia: semana.sequencia },
          ],
          ctx.contaId,
        )
      : null;

    const contagem = new Map<string, number>();
    for (const x of recentes) contagem.set(x.hora, (contagem.get(x.hora) ?? 0) + 1);
    const horarios = [...contagem.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 2)
      .map(([h]) => h);

    return {
      sequencia: semana.sequencia,
      recordeDeSequencia: melhor,
      aulasNoAno: todos.filter((x) => x.startsWith(String(ano))).length,
      ano,
      mes: { feitos: feitosNoMes, meta: estado.meta * 4 },
      diasTreinados: todos.filter((x) => x >= inicioDoMapa),
      conquistas,
      ranking,
      recordes: conteudo.recordes.length,
      horarios,
    } satisfies Evolucao;
  },
};
