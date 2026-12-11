import { z } from 'zod';
import { DataHoraISO, DataISO, Id } from './comum';
import { Participante } from './pessoa';

export const Coach = z.object({ id: Id, nome: z.string().min(1), apelido: z.string().min(1) });
export type Coach = z.infer<typeof Coach>;

/** Aula real, gerada da grade semanal ou criada como extra (PRD · Agenda). */
export const Aula = z.object({
  id: Id,
  academiaId: Id,
  modalidadeId: Id,
  inicio: DataHoraISO,
  fim: DataHoraISO,
  sala: z.string(),
  coach: Coach,
  /** null = vagas ilimitadas. */
  capacidade: z.number().int().min(1).nullable(),
  /** Vagas ocupadas (check-ins ativos). */
  ocupadas: z.number().int().min(0),
  /** Pessoas na fila. */
  naFila: z.number().int().min(0),
  cancelada: z.boolean(),
});
export type Aula = z.infer<typeof Aula>;

/** Como a aula aparece para o aluno logado. Calculado por `estadoDaAulaParaAluno`. */
export const EstadoAulaParaAluno = z.enum([
  'aberta',
  'checkin_feito',
  'na_fila',
  'lotada',
  'abre_depois',
  'fechada',
  'encerrada',
  'treinou',
  'cancelada',
]);
export type EstadoAulaParaAluno = z.infer<typeof EstadoAulaParaAluno>;

/** O que o aluno vê de quem vai, conforme a regra da academia. */
export const QuemVai = z.object({
  modo: z.enum(['fotos', 'numero', 'oculto']),
  total: z.number().int().min(0),
  /** Vazio quando o modo não é "fotos". Você vem primeiro. */
  pessoas: z.array(Participante),
});
export type QuemVai = z.infer<typeof QuemVai>;

export const AulaParaAluno = Aula.extend({
  estado: EstadoAulaParaAluno,
  /** Quando o check-in abre; null se já abriu. */
  abreEm: DataHoraISO.nullable(),
  /** Quando o check-in fecha. */
  fechaEm: DataHoraISO,
  /** Até quando cancelar sem contar falta. */
  cancelarSemFaltaAte: DataHoraISO,
  /** Posição na fila (1 = primeiro); null fora da fila. */
  posicaoNaFila: z.number().int().min(1).nullable(),
  /** Pediu "Me avise quando abrir". */
  avisarAoAbrir: z.boolean(),
  /** Entrou na aula pela fila (aviso na agenda). */
  entrouPelaFila: z.boolean(),
  /** Pede confirmação na véspera (só nos horários marcados pelo dono). */
  exigeConfirmacao: z.boolean(),
  /** Já confirmou (ou não precisa). */
  confirmada: z.boolean(),
  quemVai: QuemVai,
});
export type AulaParaAluno = z.infer<typeof AulaParaAluno>;

/** Treino ligado à aula: WOD do box, ficha da academia ou o aviso de quando sai. */
export const TreinoDaAula = z.object({
  titulo: z.string(),
  texto: z.string(),
});
export type TreinoDaAula = z.infer<typeof TreinoDaAula>;

export const AulaDetalhe = AulaParaAluno.extend({ treino: TreinoDaAula });
export type AulaDetalhe = z.infer<typeof AulaDetalhe>;

/** Um dia da agenda do aluno. */
export const DiaDaAgenda = z.object({
  data: DataISO,
  /** Box fechado (feriado, recesso, domingo sem grade). */
  fechado: z.boolean(),
  motivo: z.string().nullable(),
  /** Dia além dos dias visíveis da academia: quando as aulas aparecem. */
  abreEm: DataISO.nullable(),
  aulas: z.array(AulaParaAluno),
});
export type DiaDaAgenda = z.infer<typeof DiaDaAgenda>;

/** Marca de um dia na faixa e no calendário do mês. */
export const MarcaDoDia = z.enum(['treinou', 'check', 'aula', 'fechado']);
export type MarcaDoDia = z.infer<typeof MarcaDoDia>;

export const DiaDoMes = z.object({
  data: DataISO,
  marca: MarcaDoDia,
  motivo: z.string().nullable(),
});
export type DiaDoMes = z.infer<typeof DiaDoMes>;
