import type { Periodo, PrecoDoPlano } from '@burpay/contracts';

const DESCONTO: Record<Periodo, { meses: number; off: number }> = {
  mensal: { meses: 1, off: 0 },
  trimestral: { meses: 3, off: 0.05 },
  semestral: { meses: 6, off: 0.1 },
  anual: { meses: 12, off: 0.15 },
};

/** Preços por período a partir do mensal: 5%, 10% e 15% de desconto, parcelado em até N meses. */
export function precosPorPeriodo(mensalCentavos: number): PrecoDoPlano[] {
  return (Object.keys(DESCONTO) as Periodo[]).map((periodo) => {
    const { meses, off } = DESCONTO[periodo];
    const mensal = Math.round(mensalCentavos * (1 - off));
    return { periodo, mensalCentavos: mensal, totalCentavos: mensal * meses, parcelasMax: meses };
  });
}
