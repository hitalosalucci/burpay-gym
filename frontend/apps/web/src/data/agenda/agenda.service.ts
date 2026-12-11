import type {
  AulaDetalhe,
  AulaParaAluno,
  Cancelamento,
  DiaDaAgenda,
  DiaDoMes,
  PedidoCheckin,
  SemanaDoAluno,
} from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

export type { ContextoDoAluno };

/** Agenda do aluno: dias, aula, check-in, fila, avisos de abertura e confirmação da véspera. */
export interface AgendaService {
  /** `quantidade` dias a partir de `desde` (ISO). */
  dias(ctx: ContextoDoAluno, desde: string, quantidade: number): Promise<DiaDaAgenda[]>;
  aula(ctx: ContextoDoAluno, aulaId: string): Promise<AulaDetalhe | null>;
  /** Marcas de cada dia do mês (calendário). */
  mes(ctx: ContextoDoAluno, ano: number, mes: number): Promise<DiaDoMes[]>;
  /** Semana do aluno: dias, meta e sequência. */
  semana(ctx: ContextoDoAluno): Promise<SemanaDoAluno>;
  fazerCheckin(ctx: ContextoDoAluno, pedido: PedidoCheckin): Promise<AulaParaAluno>;
  cancelarCheckin(ctx: ContextoDoAluno, aulaId: string): Promise<Cancelamento>;
  entrarNaFila(ctx: ContextoDoAluno, aulaId: string): Promise<AulaParaAluno>;
  sairDaFila(ctx: ContextoDoAluno, aulaId: string): Promise<AulaParaAluno>;
  avisarAoAbrir(ctx: ContextoDoAluno, aulaId: string, ligado: boolean): Promise<void>;
  /** Confirmação obrigatória na véspera: vou (mantém) ou não vou (libera sem falta). */
  confirmarPresenca(ctx: ContextoDoAluno, aulaId: string, vou: boolean): Promise<void>;
}
