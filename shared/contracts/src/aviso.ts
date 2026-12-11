import { z } from 'zod';
import { DataHoraISO, Id } from './comum';

/** Categoria do aviso: decide a cor do quadrado (`notice-*`) e o ícone. Cresce com a Fase 4. */
export const CategoriaAviso = z.enum([
  'geral',
  'aula',
  'evento',
  'pagamento',
  'treino',
  'lembrete',
]);
export type CategoriaAviso = z.infer<typeof CategoriaAviso>;

/** Destaque e contagem de avisos para o início. A central completa vem na Fase 4. */
export const ResumoDeAvisos = z.object({
  naoLidos: z.number().int().min(0),
  destaque: z
    .object({
      id: Id,
      categoria: CategoriaAviso,
      titulo: z.string(),
      /** "sáb 19/12, 9h". */
      quando: z.string(),
      inicio: DataHoraISO.nullable(),
    })
    .nullable(),
});
export type ResumoDeAvisos = z.infer<typeof ResumoDeAvisos>;

export const PrioridadeDoAviso = z.enum(['normal', 'importante', 'urgente']);
export type PrioridadeDoAviso = z.infer<typeof PrioridadeDoAviso>;

/** Para onde o toque no aviso leva. */
export const DestinoDoAviso = z.object({
  tipo: z.enum(['aula', 'confirmar', 'agenda', 'evento', 'plano', 'treino']),
  id: Id.nullable(),
});
export type DestinoDoAviso = z.infer<typeof DestinoDoAviso>;

/** Aviso na central (PRD · Avisos e comunicação). */
export const Aviso = z.object({
  id: Id,
  categoria: CategoriaAviso,
  titulo: z.string().max(60),
  /** Linha curta para a lista. */
  resumo: z.string(),
  /** Texto completo; **negrito** e parágrafos separados por linha em branco. */
  texto: z.string().max(500),
  publicadoEm: DataHoraISO,
  prioridade: PrioridadeDoAviso,
  /** Modal com "Li e entendi". */
  pedeConfirmacao: z.boolean(),
  /** Quadro "antes / novo" (mudança de horário). */
  mudancas: z.array(z.object({ rotulo: z.string(), valor: z.string(), novo: z.boolean() })),
  destino: DestinoDoAviso.nullable(),
  lido: z.boolean(),
  confirmadoEm: DataHoraISO.nullable(),
});
export type Aviso = z.infer<typeof Aviso>;
