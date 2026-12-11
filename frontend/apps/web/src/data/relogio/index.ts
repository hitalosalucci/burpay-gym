import { fonte } from '../config';
import * as simulado from './relogio.mock';

/** "Agora" do app: relógio simulado com mocks, relógio real com a API (ADR 0018). */
export function agora(): Date {
  // eslint-disable-next-line no-restricted-syntax -- único lugar que lê o relógio real
  return fonte.relogio === 'mock' ? simulado.agora() : new Date();
}

/**
 * Converte um instante real (ex.: `dataUpdatedAt` do TanStack) para o relógio do app.
 * Com o relógio simulado, mantém a distância até agora ("salva há 3 min").
 */
export function noRelogioDoApp(instanteReal: number): Date {
  return new Date(agora().getTime() - (Date.now() - instanteReal));
}
