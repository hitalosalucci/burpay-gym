import { z } from 'zod';

/** Id opaco. O frontend não interpreta o formato. */
export const Id = z.string().min(1);
export type Id = z.infer<typeof Id>;

/** Data e hora ISO 8601 com fuso: 2026-12-09T18:00:00-03:00. */
export const DataHoraISO = z.iso.datetime({ offset: true });
export type DataHoraISO = z.infer<typeof DataHoraISO>;

/** Data sem hora: 2026-12-09. */
export const DataISO = z.iso.date();
export type DataISO = z.infer<typeof DataISO>;

/** Hora do dia, sem data: 18:00. */
export const HoraMinuto = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
export type HoraMinuto = z.infer<typeof HoraMinuto>;

/** Dinheiro em centavos inteiros: 22900 = R$ 229,00. */
export const Centavos = z.number().int();
export type Centavos = z.infer<typeof Centavos>;

/** Slug de academia: minúsculas, números e hífen. */
export const Slug = z
  .string()
  .min(2)
  .max(40)
  .regex(/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/);
export type Slug = z.infer<typeof Slug>;

export const Paginado = <T extends z.ZodType>(item: T) =>
  z.object({
    itens: z.array(item),
    total: z.number().int().min(0),
    pagina: z.number().int().min(1),
    porPagina: z.number().int().min(1),
  });
export type Paginado<T> = { itens: T[]; total: number; pagina: number; porPagina: number };

/** Fuso de todas as academias na v1. */
export const FUSO_PADRAO = 'America/Sao_Paulo';
