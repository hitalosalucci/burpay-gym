import { z } from 'zod';
import { DataHoraISO, Id } from './comum';

export const LugarNaFila = z.object({ contaId: Id, desde: DataHoraISO });
export type LugarNaFila = z.infer<typeof LugarNaFila>;

export const PosicaoNaFila = z.object({ aulaId: Id, posicao: z.number().int().min(1) });
export type PosicaoNaFila = z.infer<typeof PosicaoNaFila>;
