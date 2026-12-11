import type { RegrasAgenda } from '../academia';
import { DIA, HORA, MINUTO } from './tempo';

/** Quantos dias à frente a agenda aparece. Na regra "livre", o check-in abre quando a aula aparece. */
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
  regras: Pick<RegrasAgenda, 'abertura' | 'fechaAntesMin'>,
): JanelaDeCheckin {
  const inicio = Date.parse(aula.inicio);
  const antecedencia =
    regras.abertura === '24h'
      ? 24 * HORA
      : regras.abertura === '2h'
        ? 2 * HORA
        : DIAS_VISIVEIS * DIA;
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
