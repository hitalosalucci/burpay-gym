import type { Aviso, ResumoDeAvisos } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Avisos do aluno: resumo do início, central, leitura e confirmação ("Li e entendi"). */
export interface AvisosService {
  resumo(ctx: ContextoDoAluno): Promise<ResumoDeAvisos>;
  /** Todos os avisos, do mais novo para o mais antigo (importantes primeiro). */
  listar(ctx: ContextoDoAluno): Promise<Aviso[]>;
  aviso(ctx: ContextoDoAluno, id: string): Promise<Aviso | null>;
  marcarLido(ctx: ContextoDoAluno, id: string): Promise<void>;
  marcarTodosLidos(ctx: ContextoDoAluno): Promise<void>;
  confirmarLeitura(ctx: ContextoDoAluno, id: string): Promise<Aviso>;
}
