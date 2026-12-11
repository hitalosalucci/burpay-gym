import type { RegrasAgenda } from '../academia';
import type { LugarNaFila } from '../fila';
import { MINUTO } from './tempo';

/** Posição na fila, a partir de 1; null fora dela. */
export function posicaoNaFila(fila: readonly LugarNaFila[], contaId: string): number | null {
  const ordenada = [...fila].sort((a, b) => Date.parse(a.desde) - Date.parse(b.desde));
  const i = ordenada.findIndex((l) => l.contaId === contaId);
  return i < 0 ? null : i + 1;
}

/**
 * Quem a fila promove quando abrem vagas (ADR 0012 · fila.ts). A promoção para X min antes da aula
 * (PRD · Lista de espera); quem sobra continua na fila.
 */
export function promoverFila(
  aula: { inicio: string; capacidade: number | null; ocupadas: number },
  fila: readonly LugarNaFila[],
  regras: Pick<RegrasAgenda, 'promoverFilaAteMin' | 'fila'>,
  agora: Date,
): { promovidos: string[]; restante: LugarNaFila[] } {
  const ordenada = [...fila].sort((a, b) => Date.parse(a.desde) - Date.parse(b.desde));
  const limite = Date.parse(aula.inicio) - regras.promoverFilaAteMin * MINUTO;
  if (!regras.fila || agora.getTime() >= limite) return { promovidos: [], restante: ordenada };
  const vagas =
    aula.capacidade === null ? ordenada.length : Math.max(0, aula.capacidade - aula.ocupadas);
  const entram = ordenada.slice(0, vagas);
  return { promovidos: entram.map((l) => l.contaId), restante: ordenada.slice(vagas) };
}
