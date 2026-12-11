import { z } from 'zod';
import { DataHoraISO, Id } from './comum';

/** feito = vaga reservada; presente/falta só no modo chamada (PRD · Check-in e presença). */
export const StatusCheckin = z.enum(['feito', 'presente', 'falta', 'cancelado']);
export type StatusCheckin = z.infer<typeof StatusCheckin>;

export const OrigemCheckin = z.enum(['aluno', 'fila', 'encaixe', 'convite']);
export type OrigemCheckin = z.infer<typeof OrigemCheckin>;

export const Checkin = z.object({
  id: Id,
  aulaId: Id,
  contaId: Id,
  status: StatusCheckin,
  origem: OrigemCheckin,
  /** Aula avulsa paga: não conta no limite do plano. */
  avulsa: z.boolean(),
  criadoEm: DataHoraISO,
});
export type Checkin = z.infer<typeof Checkin>;

/** Pedido de check-in. A chave de idempotência evita check-in duplo quando o pedido sai offline. */
export const PedidoCheckin = z.object({ aulaId: Id, idempotencia: z.string().min(8) });
export type PedidoCheckin = z.infer<typeof PedidoCheckin>;

export const Cancelamento = z.object({ aulaId: Id, contaFalta: z.boolean() });
export type Cancelamento = z.infer<typeof Cancelamento>;
