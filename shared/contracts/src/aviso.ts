import { z } from 'zod';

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
