import { z } from 'zod';
import { Centavos, DataHoraISO, Id } from './comum';

export const MetodoPagamento = z.enum(['cartao', 'pix']);
export type MetodoPagamento = z.infer<typeof MetodoPagamento>;

export const StatusPagamento = z.enum(['pendente', 'pago', 'recusado', 'expirado']);
export type StatusPagamento = z.infer<typeof StatusPagamento>;

/** O que o pagamento paga. */
export const ReferenciaPagamento = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('assinatura'), planoId: Id, periodo: z.string() }),
  z.object({ tipo: z.literal('avulsa'), aulaId: Id }),
  /** Mensalidade em aberto (atraso). */
  z.object({ tipo: z.literal('mensalidade'), assinaturaId: Id }),
  /** Subir de plano: a diferença proporcional dos dias que faltam no ciclo. */
  z.object({ tipo: z.literal('troca'), planoId: Id }),
  z.object({ tipo: z.literal('evento'), inscricaoId: Id }),
]);
export type ReferenciaPagamento = z.infer<typeof ReferenciaPagamento>;

export const Pix = z.object({
  /** Código copia e cola. */
  copiaECola: z.string().min(10),
  expiraEm: DataHoraISO,
});
export type Pix = z.infer<typeof Pix>;

export const Pagamento = z.object({
  id: Id,
  contaId: Id,
  descricao: z.string(),
  centavos: Centavos,
  metodo: MetodoPagamento,
  status: StatusPagamento,
  parcelas: z.number().int().min(1),
  criadoEm: DataHoraISO,
  pagoEm: DataHoraISO.nullable(),
  pix: Pix.nullable(),
  referencia: ReferenciaPagamento,
});
export type Pagamento = z.infer<typeof Pagamento>;

/**
 * Cartão no formulário simulado da fase de mocks. Na fase 2 o Card Payment Brick do Mercado Pago
 * cuida dos dados do cartão e o app só recebe o token (ADR 0018).
 */
export const DadosCartao = z.object({
  numero: z.string().regex(/^\d{13,19}$/, 'Número do cartão incompleto.'),
  validade: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Use MM/AA.'),
  cvv: z.string().regex(/^\d{3,4}$/, 'CVV com 3 ou 4 números.'),
  nome: z.string().trim().min(3, 'Escreva o nome como está no cartão.'),
  parcelas: z.number().int().min(1).max(12),
});
export type DadosCartao = z.infer<typeof DadosCartao>;
