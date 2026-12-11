import { z } from 'zod';
import { Centavos, DataHoraISO, DataISO, Id } from './comum';

export const TamanhoDeCamiseta = z.enum(['PP', 'P', 'M', 'G', 'GG']);
export type TamanhoDeCamiseta = z.infer<typeof TamanhoDeCamiseta>;

export const CategoriaDeEvento = z.object({
  id: Id,
  nome: z.string(),
  descricao: z.string(),
  /** Vagas restantes na categoria; null = sem limite. */
  vagas: z.number().int().min(0).nullable(),
});
export type CategoriaDeEvento = z.infer<typeof CategoriaDeEvento>;

export const StatusDaInscricao = z.enum(['pendente', 'confirmada']);
export type StatusDaInscricao = z.infer<typeof StatusDaInscricao>;

export const Inscricao = z.object({
  id: Id,
  eventoId: Id,
  /** Número de atleta: 38 vira "#038". */
  numero: z.number().int().min(1),
  categoriaId: Id.nullable(),
  camiseta: TamanhoDeCamiseta.nullable(),
  status: StatusDaInscricao,
  criadaEm: DataHoraISO,
});
export type Inscricao = z.infer<typeof Inscricao>;

/** Evento da academia (PRD · Eventos): inscrição separada do check-in. */
export const Evento = z.object({
  id: Id,
  titulo: z.string(),
  /** "WOD em dupla e café depois · aberto a convidados". */
  resumo: z.string(),
  descricao: z.string(),
  inicio: DataHoraISO,
  fim: DataHoraISO,
  responsavel: z.string().nullable(),
  /** 0 = grátis. Pago por Pix. */
  precoCentavos: Centavos,
  capacidade: z.number().int().min(1).nullable(),
  inscritos: z.number().int().min(0),
  inscricaoAte: DataISO,
  categorias: z.array(CategoriaDeEvento),
  pedeCamiseta: z.boolean(),
  /** "Chegue às 07:30". */
  chegada: z.string().nullable(),
  /** "As provas saem em 24/01." */
  observacao: z.string().nullable(),
  minhaInscricao: Inscricao.nullable(),
});
export type Evento = z.infer<typeof Evento>;

export const PedidoDeInscricao = z.object({
  eventoId: Id,
  categoriaId: Id.nullable(),
  camiseta: TamanhoDeCamiseta.nullable(),
});
export type PedidoDeInscricao = z.infer<typeof PedidoDeInscricao>;
