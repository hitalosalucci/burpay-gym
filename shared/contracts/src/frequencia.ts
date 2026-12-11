import { z } from 'zod';
import { DataISO } from './comum';

/** Estado de cada dia na faixa "Sua semana" (PRD · Frequência): forma própria, não só cor. */
export const EstadoDoDiaDaSemana = z.enum([
  'treinou',
  'reservado',
  'falta',
  'hoje',
  'vazio',
  'fechado',
]);
export type EstadoDoDiaDaSemana = z.infer<typeof EstadoDoDiaDaSemana>;

export const SemanaDoAluno = z.object({
  inicio: DataISO,
  meta: z.number().int().min(1).max(7),
  feitos: z.number().int().min(0),
  /** Treinos que faltam para a meta (0 quando bateu). */
  faltam: z.number().int().min(0),
  /** Semanas seguidas com a meta batida. */
  sequencia: z.number().int().min(0),
  dias: z.array(z.object({ data: DataISO, estado: EstadoDoDiaDaSemana })).length(7),
});
export type SemanaDoAluno = z.infer<typeof SemanaDoAluno>;
