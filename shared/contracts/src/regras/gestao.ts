import type {
  AcaoComAluno,
  EdicaoDePlano,
  FaixaDeAtraso,
  MapaDeOcupacao,
  SituacaoNaGestao,
} from '../gestao';
import type { TomDaSituacao } from '../equipe';
import { MESES_DO_PERIODO, type Periodo, type Plano, type PrecoDoPlano } from '../plano';

/* ------------------------------------------------------------------ inadimplência */

/** Faixas do painel (PRD · Painel gerencial): 1–5, 6–15, 16–30 e mais de 30 dias. */
export const FAIXAS_DE_ATRASO = [
  { ate: 5, rotulo: '1 a 5 dias' },
  { ate: 15, rotulo: '6 a 15 dias' },
  { ate: 30, rotulo: '16 a 30 dias' },
  { ate: Infinity, rotulo: 'Mais de 30 dias' },
] as const;

export function faixasDeAtraso(devedores: { dias: number; centavos: number }[]): FaixaDeAtraso[] {
  const faixas = FAIXAS_DE_ATRASO.map((f) => ({ rotulo: f.rotulo, alunos: 0, centavos: 0 }));
  for (const d of devedores) {
    if (d.dias < 1) continue;
    const i = FAIXAS_DE_ATRASO.findIndex((f) => d.dias <= f.ate);
    faixas[i]!.alunos += 1;
    faixas[i]!.centavos += d.centavos;
  }
  return faixas;
}

/* ------------------------------------------------------------------ alunos */

export interface SinaisDoAlunoNaGestao {
  diasDeAtraso: number;
  bloqueado: boolean;
  /** Dias até o vencimento; null = sem cobrança próxima. */
  venceEmDias: number | null;
  cancelou: boolean;
}

/** Dias para "vencendo" (PRD: vencimentos próximos em 7 dias). */
export const DIAS_PARA_VENCER = 7;

export function situacaoNaGestao(s: SinaisDoAlunoNaGestao): {
  chave: SituacaoNaGestao;
  texto: string;
  tom: TomDaSituacao;
} {
  const dias = (n: number) => (n === 1 ? '1 dia' : `${n} dias`);
  if (s.bloqueado)
    return { chave: 'bloqueado', texto: `Bloqueado · ${dias(s.diasDeAtraso)}`, tom: 'perigo' };
  if (s.diasDeAtraso > 0)
    return { chave: 'atraso', texto: `Em atraso · ${dias(s.diasDeAtraso)}`, tom: 'perigo' };
  if (s.cancelou) return { chave: 'cancelou', texto: 'Cancelou', tom: 'neutro' };
  if (s.venceEmDias !== null && s.venceEmDias <= DIAS_PARA_VENCER) {
    return {
      chave: 'vencendo',
      texto: s.venceEmDias === 0 ? 'Vence hoje' : `Vence em ${dias(s.venceEmDias)}`,
      tom: 'atencao',
    };
  }
  return { chave: 'em-dia', texto: 'Em dia', tom: 'neutro' };
}

/** A ação mais útil para o dono em cada linha: cobrar, avisar quem sumiu, renovar ou abrir. */
export function acaoComAluno(chave: SituacaoNaGestao, emRisco: boolean): AcaoComAluno {
  if (chave === 'bloqueado' || chave === 'atraso') return 'cobrar';
  if (chave === 'vencendo') return 'renovar';
  if (emRisco) return 'aviso';
  return 'abrir';
}

/* ------------------------------------------------------------------ ocupação */

export function ocupacaoPct(ocupadas: number, capacidade: number | null): number {
  if (!capacidade) return 0;
  return Math.min(100, Math.round((ocupadas / capacidade) * 100));
}

/** Lotada = 95% ou mais das vagas usadas (arredondamento de uma vaga em aulas de 16 a 20). */
export const OCUPACAO_LOTADA = 95;

/** A leitura do mapa: o horário que mais lotou, candidato a aula extra. */
export function leituraDaOcupacao(mapa: Omit<MapaDeOcupacao, 'leitura'>): string | null {
  let melhor: { hora: string; lotadas: number; total: number } | null = null;
  for (const l of mapa.linhas) {
    const comAula = l.celulas.filter((c): c is number => c !== null);
    const lotadas = comAula.filter((c) => c >= OCUPACAO_LOTADA).length;
    if (lotadas >= 2 && (!melhor || lotadas > melhor.lotadas)) {
      melhor = { hora: l.hora, lotadas, total: comAula.length };
    }
  }
  if (!melhor) return null;
  return `${melhor.hora} lotou em ${melhor.lotadas} de ${melhor.total} dias: candidato a horário extra.`;
}

/* ------------------------------------------------------------------ planos */

const PARCELAS_MAX: Record<Periodo, number> = { mensal: 1, trimestral: 3, semestral: 6, anual: 6 };

/** Preços de cada período a partir da mensalidade base e do desconto (arredonda para baixo). */
export function precosDoPlano(
  edicao: Pick<EdicaoDePlano, 'mensalCentavos' | 'periodos'>,
): PrecoDoPlano[] {
  return edicao.periodos
    .filter((p) => p.ativo)
    .map((p) => {
      const mensal = Math.floor((edicao.mensalCentavos * (100 - p.descontoPct)) / 100);
      return {
        periodo: p.periodo,
        mensalCentavos: mensal,
        totalCentavos: mensal * MESES_DO_PERIODO[p.periodo],
        parcelasMax: PARCELAS_MAX[p.periodo],
      };
    });
}

/** Descontos padrão quando o plano não oferece o período (PRD: 5%, 10% e 15%). */
export const DESCONTO_PADRAO: Record<Periodo, number> = {
  mensal: 0,
  trimestral: 5,
  semestral: 10,
  anual: 15,
};

/** O plano em forma de edição (o inverso de `precosDoPlano`). */
export function edicaoDoPlano(plano: Plano): EdicaoDePlano {
  const base =
    plano.precos.find((p) => p.periodo === 'mensal')?.mensalCentavos ??
    Math.round(
      plano.precos[0]!.mensalCentavos / ((100 - DESCONTO_PADRAO[plano.precos[0]!.periodo]) / 100),
    );
  return {
    id: plano.id,
    nome: plano.nome,
    descricao: plano.descricao,
    mensalCentavos: base,
    aulasPorSemana: plano.limite.tipo === 'semana' ? plano.limite.aulas : 0,
    periodos: (['mensal', 'trimestral', 'semestral', 'anual'] as const).map((periodo) => {
      const p = plano.precos.find((x) => x.periodo === periodo);
      return {
        periodo,
        ativo: !!p,
        descontoPct: p ? Math.round((1 - p.mensalCentavos / base) * 100) : DESCONTO_PADRAO[periodo],
      };
    }),
    vendaNoApp: plano.vendaNoApp,
  };
}

/* ------------------------------------------------------------------ comuns */

export const pct = (parte: number, todo: number) =>
  todo > 0 ? Math.round((parte / todo) * 100) : 0;
