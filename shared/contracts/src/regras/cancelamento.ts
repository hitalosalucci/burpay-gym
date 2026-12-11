import type { RegrasAgenda } from '../academia';
import { MINUTO } from './tempo';

/** Até quando o aluno cancela sem contar falta (ADR 0012 · cancelamento.ts). */
export function prazoSemFalta(
  aula: { inicio: string },
  regras: Pick<RegrasAgenda, 'cancelarSemFaltaMin'>,
): Date {
  return new Date(Date.parse(aula.inicio) - regras.cancelarSemFaltaMin * MINUTO);
}

/**
 * Pode cancelar? Depois do prazo o botão some (PRD · Prazo para cancelar).
 * Com a aula começada, nunca.
 */
export function podeCancelar(
  aula: { inicio: string },
  regras: Pick<RegrasAgenda, 'cancelarSemFaltaMin'>,
  agora: Date,
): boolean {
  return agora.getTime() < prazoSemFalta(aula, regras).getTime();
}
