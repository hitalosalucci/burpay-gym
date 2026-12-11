import type { RegrasAgenda } from '../academia';
import { DIA, HORA, MINUTO } from './tempo';

/**
 * Quantos dias à frente a agenda aparece (padrão do PRD; a academia muda em Regras).
 * Na regra "livre", o check-in abre quando a aula aparece.
 */
export const DIAS_VISIVEIS = 7;

export interface JanelaDeCheckin {
  /** Quando abre. */
  abre: Date;
  /** Quando fecha (X min antes do início). */
  fecha: Date;
}

/** Janela do check-in de uma aula (ADR 0012 · abertura.ts). */
export function janelaDeCheckin(
  aula: { inicio: string },
  regras: Pick<RegrasAgenda, 'abertura' | 'fechaAntesMin'> &
    Partial<Pick<RegrasAgenda, 'diasVisiveis'>>,
): JanelaDeCheckin {
  const inicio = Date.parse(aula.inicio);
  const antecedencia =
    regras.abertura === '24h'
      ? 24 * HORA
      : regras.abertura === '2h'
        ? 2 * HORA
        : (regras.diasVisiveis ?? DIAS_VISIVEIS) * DIA;
  return {
    abre: new Date(inicio - antecedencia),
    fecha: new Date(inicio - regras.fechaAntesMin * MINUTO),
  };
}

export type SituacaoDaJanela = 'antes' | 'aberta' | 'fechada';

export function situacaoDaJanela(janela: JanelaDeCheckin, agora: Date): SituacaoDaJanela {
  const t = agora.getTime();
  if (t < janela.abre.getTime()) return 'antes';
  if (t >= janela.fecha.getTime()) return 'fechada';
  return 'aberta';
}

/** A aula está dentro dos dias que a agenda mostra? (hoje conta como o primeiro dia) */
export function aulaVisivel(
  diaDaAula: string,
  hoje: string,
  regras: Partial<Pick<RegrasAgenda, 'diasVisiveis'>>,
): boolean {
  const dias = regras.diasVisiveis ?? DIAS_VISIVEIS;
  const d = Date.parse(`${diaDaAula}T12:00:00Z`);
  const h = Date.parse(`${hoje}T12:00:00Z`);
  return Math.round((d - h) / DIA) < dias;
}
