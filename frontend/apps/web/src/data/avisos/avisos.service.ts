import type { ResumoDeAvisos } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Avisos do aluno. Nesta fase, só o resumo do início; a central chega na Fase 4. */
export interface AvisosService {
  resumo(ctx: ContextoDoAluno): Promise<ResumoDeAvisos>;
}
