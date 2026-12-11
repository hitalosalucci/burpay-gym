import type { ResumoDaFicha, TreinoDoDia } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Resumo do treino para o início. A Fase 4 completa WOD, ficha e resultados. */
export interface TreinosService {
  /** WOD de hoje (box); null se ainda não saiu ou se a academia usa ficha. */
  doDia(ctx: ContextoDoAluno): Promise<TreinoDoDia | null>;
  /** Ficha atual (academia sem WOD). */
  ficha(ctx: ContextoDoAluno): Promise<ResumoDaFicha | null>;
}
