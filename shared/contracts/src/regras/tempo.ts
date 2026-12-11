import { TZDate } from '@date-fns/tz';
import { addDays, format, startOfDay, startOfWeek, subDays } from 'date-fns';
import { FUSO_PADRAO } from '../comum';

/** Data no fuso das academias (America/Sao_Paulo). */
export const noFuso = (data: Date | string): TZDate => new TZDate(new Date(data), FUSO_PADRAO);

/** "2026-12-09" do instante, no fuso da academia. */
export function diaISO(data: Date | string): string {
  return format(noFuso(data), 'yyyy-MM-dd');
}

/** "18:00" do instante, no fuso da academia. */
export function horaMinuto(data: Date | string): string {
  return format(noFuso(data), 'HH:mm');
}

/** Meia-noite do dia, no fuso da academia. */
export function inicioDoDia(data: Date | string): Date {
  return new Date(startOfDay(noFuso(data)).getTime());
}

/** Segunda-feira 00:00 da semana do instante (a semana vai de segunda a domingo). */
export function inicioDaSemana(data: Date | string): Date {
  return new Date(startOfWeek(noFuso(data), { weekStartsOn: 1 }).getTime());
}

/** Os 7 dias (ISO) da semana do instante, de segunda a domingo. */
export function diasDaSemana(data: Date | string): string[] {
  const seg = noFuso(inicioDaSemana(data));
  return Array.from({ length: 7 }, (_, i) => format(addDays(seg, i), 'yyyy-MM-dd'));
}

/** Instante de "dia às HH:MM" no fuso, a partir de uma data ISO (yyyy-MM-dd). */
export function emDiaEHora(dia: string, hhmm: string): Date {
  const [a, m, d] = dia.split('-').map(Number) as [number, number, number];
  const [h, min] = hhmm.split(':').map(Number) as [number, number];
  return new Date(new TZDate(a, m - 1, d, h, min, FUSO_PADRAO).getTime());
}

/** Véspera (dia anterior) de uma data ISO. */
export function vespera(dia: string): string {
  const [a, m, d] = dia.split('-').map(Number) as [number, number, number];
  return format(subDays(new TZDate(a, m - 1, d, 12, 0, FUSO_PADRAO), 1), 'yyyy-MM-dd');
}

export const MINUTO = 60 * 1000;
export const HORA = 60 * MINUTO;
export const DIA = 24 * HORA;
