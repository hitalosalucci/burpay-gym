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
