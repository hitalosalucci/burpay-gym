import type { Assinatura, LimiteDoPlano, Periodo } from '@burpay/contracts';

export const ROTULO_DO_PERIODO: Record<Periodo, string> = {
  mensal: 'Mensal',
  trimestral: 'Trimestral',
  semestral: 'Semestral',
  anual: 'Anual',
};

export const SUFIXO_DO_PERIODO: Record<Periodo, string> = {
  mensal: 'mês',
  trimestral: 'trimestre',
  semestral: 'semestre',
  anual: 'ano',
};

/** "Sem limite" ou "Até 3 por semana". */
export function textoDoLimite(l: LimiteDoPlano): string {
  return l.tipo === 'livre' ? 'Sem limite' : `Até ${l.aulas} por semana`;
}

/** "Pix a cada cobrança", "Cartão final 1234", "Na recepção". */
export function textoDaForma(a: Pick<Assinatura, 'metodo' | 'cartaoFinal'>): string {
  if (a.metodo === 'cartao') return `Cartão final ${a.cartaoFinal ?? '····'}`;
  if (a.metodo === 'pix') return 'Pix a cada cobrança';
  return 'Na recepção';
}

/** Data ISO (yyyy-MM-dd) como momento do meio do dia na academia, para os formatadores. */
export const meioDia = (iso: string) => `${iso}T12:00:00-03:00`;
