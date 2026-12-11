import { z } from 'zod';
import { DataISO, Id } from './comum';

/** Resumo do treino do dia, para o início e a folha da aula. A Fase 4 detalha WOD e ficha. */
export const TreinoDoDia = z.object({
  data: DataISO,
  modalidadeId: Id,
  /** "FOR TIME · CAP 12". */
  formato: z.string(),
  /** "21 · 15 · 9". */
  titulo: z.string(),
  /** "Thruster 43/29 kg · Pull-up". */
  detalhe: z.string(),
});
export type TreinoDoDia = z.infer<typeof TreinoDoDia>;

/** Ficha da academia (sem WOD): o início mostra o próximo treino da ficha. */
export const ResumoDaFicha = z.object({
  id: Id,
  /** "TREINO B". */
  nome: z.string(),
  /** "Costas e bíceps". */
  foco: z.string(),
  exercicios: z.number().int().min(1),
  duracaoMin: z.number().int().min(1),
  /** "Prof. Lia · atualizada em 02/12". */
  autoria: z.string(),
});
export type ResumoDaFicha = z.infer<typeof ResumoDaFicha>;
