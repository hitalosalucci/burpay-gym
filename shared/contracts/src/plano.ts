import { z } from 'zod';
import { Centavos, DataISO, Id } from './comum';

export const Periodo = z.enum(['mensal', 'trimestral', 'semestral', 'anual']);
export type Periodo = z.infer<typeof Periodo>;

export const MESES_DO_PERIODO: Record<Periodo, number> = {
  mensal: 1,
  trimestral: 3,
  semestral: 6,
  anual: 12,
};

export const PrecoDoPlano = z.object({
  periodo: Periodo,
  /** Valor equivalente por mês, para comparar. */
  mensalCentavos: Centavos,
  /** Valor cobrado no período. */
  totalCentavos: Centavos,
  /** Parcelas no cartão (1 = à vista). */
  parcelasMax: z.number().int().min(1).max(12),
});
export type PrecoDoPlano = z.infer<typeof PrecoDoPlano>;

/** Limite de uso: livre ou X aulas por semana (seg. a dom.). */
export const LimiteDoPlano = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('livre') }),
  z.object({ tipo: z.literal('semana'), aulas: z.number().int().min(1).max(7) }),
]);
export type LimiteDoPlano = z.infer<typeof LimiteDoPlano>;

export const Plano = z.object({
  id: Id,
  academiaId: Id,
  nome: z.string().min(1),
  descricao: z.string(),
  limite: LimiteDoPlano,
  precos: z.array(PrecoDoPlano).min(1),
  /** Aparece para contratação no app; senão, só a equipe atribui. */
  vendaNoApp: z.boolean(),
});
export type Plano = z.infer<typeof Plano>;

/** Situações da assinatura (PRD · Planos). */
export const StatusAssinatura = z.enum([
  'pendente',
  'ativa',
  'atrasada',
  'bloqueada',
  'cancelada',
  'encerrada',
]);
export type StatusAssinatura = z.infer<typeof StatusAssinatura>;

export const Assinatura = z.object({
  id: Id,
  contaId: Id,
  planoId: Id,
  periodo: Periodo,
  status: StatusAssinatura,
  inicio: DataISO,
  /** Próxima cobrança; null quando cancelada ou encerrada. */
  proximoVencimento: DataISO.nullable(),
  metodo: z.enum(['cartao', 'pix', 'manual']).nullable(),
  /** Últimos 4 dígitos do cartão da recorrência. */
  cartaoFinal: z
    .string()
    .regex(/^\d{4}$/)
    .nullable(),
  /** Dias desde o vencimento não pago. */
  diasDeAtraso: z.number().int().min(0),
  emAbertoCentavos: Centavos,
  /** Recorrência cancelada: o aluno treina até esta data (fim do período pago). */
  acessoAte: DataISO.nullable().optional(),
});
export type Assinatura = z.infer<typeof Assinatura>;

/** Plano e assinatura do aluno logado, como a agenda e o início precisam. */
export const MeuPlano = z.object({
  assinatura: Assinatura.nullable(),
  plano: Plano.nullable(),
  /** Check-ins da semana que contam no limite (avulsas não contam). */
  usadasNaSemana: z.number().int().min(0),
});
export type MeuPlano = z.infer<typeof MeuPlano>;

/** Motivo do cancelamento (alimenta o painel de cancelamentos do dono). */
export const MotivoDeCancelamento = z.enum([
  'horarios',
  'preco',
  'mudanca',
  'lesao',
  'tempo',
  'outro',
]);
export type MotivoDeCancelamento = z.infer<typeof MotivoDeCancelamento>;
