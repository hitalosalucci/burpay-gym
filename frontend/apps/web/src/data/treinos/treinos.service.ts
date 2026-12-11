import type {
  EntradaDeResultado,
  ExecucaoDaFicha,
  FichaCompleta,
  NovoRecorde,
  Recorde,
  ResultadosDaAula,
  ResumoDaFicha,
  TreinoDeHoje,
  TreinoDoDia,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Treinos do aluno: WOD (box), resultados, recordes e ficha (academia). */
export interface TreinosService {
  /** Resumo do WOD de hoje para o início; null se ainda não saiu ou se a academia usa ficha. */
  doDia(ctx: ContextoDoAluno): Promise<TreinoDoDia | null>;
  /** Resumo da ficha atual (academia sem WOD). */
  ficha(ctx: ContextoDoAluno): Promise<ResumoDaFicha | null>;
  /** WODs de hoje, um por tipo de aula, com a sua aula e a turma que já treinou. */
  deHoje(ctx: ContextoDoAluno): Promise<TreinoDeHoje[]>;
  /** WOD, seu resultado e o quadro de uma aula. */
  resultados(ctx: ContextoDoAluno, aulaId: string): Promise<ResultadosDaAula>;
  /** Registra ou corrige o seu resultado na aula. */
  registrarResultado(
    ctx: ContextoDoAluno,
    aulaId: string,
    entrada: EntradaDeResultado,
  ): Promise<ResultadosDaAula>;
  recordes(ctx: ContextoDoAluno): Promise<Recorde[]>;
  novoRecorde(
    ctx: ContextoDoAluno,
    marca: NovoRecorde,
  ): Promise<{ recorde: Recorde; novo: boolean }>;
  fichaCompleta(ctx: ContextoDoAluno): Promise<FichaCompleta | null>;
  /** Treino da ficha em andamento hoje; null se ainda não começou. */
  execucao(ctx: ContextoDoAluno): Promise<ExecucaoDaFicha | null>;
  salvarExecucao(ctx: ContextoDoAluno, execucao: ExecucaoDaFicha): Promise<ExecucaoDaFicha>;
}
