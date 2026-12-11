import type { Evento, Inscricao, PedidoDeInscricao } from '@burpay/contracts';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Eventos da academia e a inscrição do aluno (paga por Pix ou grátis). */
export interface EventosService {
  /** Próximos eventos e os já passados em que você se inscreveu. */
  listar(ctx: ContextoDoAluno): Promise<Evento[]>;
  evento(ctx: ContextoDoAluno, id: string): Promise<Evento | null>;
  /** Evento grátis: confirma na hora. Pago: fica pendente até o Pix (referência `evento`). */
  inscrever(ctx: ContextoDoAluno, pedido: PedidoDeInscricao): Promise<Inscricao>;
}
