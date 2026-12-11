import type { Evolucao } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Tela Evolução: presenças, mapa, conquistas e ranking, derivados das presenças. */
export interface EvolucaoService {
  resumo(ctx: ContextoDoAluno): Promise<Evolucao>;
}
