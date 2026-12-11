import type { Evento } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { formatarPreco } from '@burpay/ui/formatos';

export const precoDoEvento = (e: Pick<Evento, 'precoCentavos'>) =>
  e.precoCentavos ? formatarPreco(e.precoCentavos) : 'Grátis';

export const vagasRestantes = (e: Pick<Evento, 'capacidade' | 'inscritos'>) =>
  e.capacidade === null ? null : Math.max(0, e.capacidade - e.inscritos);

export const inscricaoAberta = (e: Pick<Evento, 'inscricaoAte'>, agora: Date) =>
  diaISO(agora) <= e.inscricaoAte;

/** "#038" */
export const numeroDoAtleta = (n: number) => `#${String(n).padStart(3, '0')}`;
