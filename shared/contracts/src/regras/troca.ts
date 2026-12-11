import { addMonths, differenceInCalendarDays, format, subDays } from 'date-fns';
import {
  MESES_DO_PERIODO,
  type Assinatura,
  type LimiteDoPlano,
  type Periodo,
  type Plano,
} from '../plano';
import { diaISO, noFuso } from './tempo';

/** Peso do limite para comparar planos: livre vale mais que qualquer X por semana. */
export function pesoDoLimite(limite: LimiteDoPlano): number {
  return limite.tipo === 'livre' ? 100 : limite.aulas;
}

/**
 * Planos para onde o aluno pode subir agora (PRD · Troca e cancelamento): só maiores que o atual,
 * no mesmo período. Descer só na renovação.
 */
export function planosParaSubir(planos: Plano[], atual: Plano, periodo: Periodo): Plano[] {
  return planos
    .filter((p) => p.id !== atual.id && pesoDoLimite(p.limite) > pesoDoLimite(atual.limite))
    .filter((p) => p.precos.some((x) => x.periodo === periodo))
    .sort((a, b) => pesoDoLimite(a.limite) - pesoDoLimite(b.limite));
}

/** Ciclo atual da assinatura: do último vencimento ao dia antes do próximo (inclusive). */
export function cicloDaAssinatura(
  a: Pick<Assinatura, 'proximoVencimento' | 'periodo'>,
): { inicio: string; fim: string } | null {
  if (!a.proximoVencimento) return null;
  const proximo = noFuso(`${a.proximoVencimento}T12:00:00-03:00`);
  const inicio = addMonths(proximo, -MESES_DO_PERIODO[a.periodo]);
  return { inicio: format(inicio, 'yyyy-MM-dd'), fim: format(subDays(proximo, 1), 'yyyy-MM-dd') };
}

const dia = (iso: string) => new Date(`${iso}T12:00:00-03:00`);

/**
 * Subir de plano no meio do ciclo: cobra a diferença proporcional aos dias que faltam, contando
 * hoje (PRD). Ex.: R$ 40 de diferença, 27 de 31 dias → R$ 34,84.
 */
export function trocaProporcional(entrada: {
  atualCentavos: number;
  novoCentavos: number;
  ciclo: { inicio: string; fim: string };
  agora: Date;
}): {
  diferencaCentavos: number;
  diasDoCiclo: number;
  diasRestantes: number;
  hojeCentavos: number;
} {
  const { atualCentavos, novoCentavos, ciclo, agora } = entrada;
  const diasDoCiclo = differenceInCalendarDays(dia(ciclo.fim), dia(ciclo.inicio)) + 1;
  const hoje = diaISO(agora);
  const diasRestantes = Math.min(
    diasDoCiclo,
    Math.max(0, differenceInCalendarDays(dia(ciclo.fim), dia(hoje)) + 1),
  );
  const diferencaCentavos = Math.max(0, novoCentavos - atualCentavos);
  return {
    diferencaCentavos,
    diasDoCiclo,
    diasRestantes,
    hojeCentavos: Math.round((diferencaCentavos * diasRestantes) / diasDoCiclo),
  };
}
