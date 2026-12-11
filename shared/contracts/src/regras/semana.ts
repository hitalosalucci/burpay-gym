import type { EstadoDoDiaDaSemana } from '../frequencia';

export interface DiaDeFrequencia {
  data: string;
  treinou: boolean;
  reservado: boolean;
  falta: boolean;
  fechado: boolean;
}

/** Estado de cada dia da semana e quanto falta para a meta (PRD · Semana do aluno). */
export function resumoDaSemana(entrada: {
  hoje: string;
  meta: number;
  dias: readonly DiaDeFrequencia[];
}): { feitos: number; faltam: number; dias: { data: string; estado: EstadoDoDiaDaSemana }[] } {
  const { hoje, meta, dias } = entrada;
  const feitos = dias.filter((d) => d.treinou).length;
  return {
    feitos,
    faltam: Math.max(0, meta - feitos),
    dias: dias.map((d) => ({
      data: d.data,
      estado: d.treinou
        ? 'treinou'
        : d.falta
          ? 'falta'
          : d.data === hoje
            ? 'hoje'
            : d.reservado
              ? 'reservado'
              : d.fechado
                ? 'fechado'
                : 'vazio',
    })),
  };
}

export interface SemanaFechada {
  feitos: number;
  meta: number;
  /** Dias em que o box abriu. */
  diasAbertos: number;
}

/**
 * Semanas seguidas com a meta batida, da mais recente para trás. Semana com menos dias abertos que
 * a meta (feriado) não quebra a sequência, mas também não soma. A semana atual soma só se já bateu.
 */
export function sequenciaDeSemanas(
  anteriores: readonly SemanaFechada[],
  atual: SemanaFechada,
): number {
  let total = atual.feitos >= atual.meta ? 1 : 0;
  for (let i = anteriores.length - 1; i >= 0; i--) {
    const s = anteriores[i]!;
    if (s.feitos >= s.meta) total++;
    else if (s.diasAbertos < s.meta) continue;
    else break;
  }
  return total;
}
