import { z } from 'zod';

/** Avisos que o aluno pode desligar. Cobrança e urgentes sempre chegam (PRD · Lembretes). */
export const PreferenciasDeAviso = z.object({
  lembrete: z.boolean(),
  /** Antecedência do lembrete da aula, em minutos. */
  antecedenciaMin: z.union([z.literal(30), z.literal(60), z.literal(120)]),
  fila: z.boolean(),
  mudanca: z.boolean(),
  geral: z.boolean(),
  eventos: z.boolean(),
  wod: z.boolean(),
  conquistas: z.boolean(),
  ranking: z.boolean(),
});
export type PreferenciasDeAviso = z.infer<typeof PreferenciasDeAviso>;

export const PREFERENCIAS_PADRAO: PreferenciasDeAviso = {
  lembrete: true,
  antecedenciaMin: 120,
  fila: true,
  mudanca: true,
  geral: true,
  eventos: false,
  wod: true,
  conquistas: true,
  ranking: false,
};
