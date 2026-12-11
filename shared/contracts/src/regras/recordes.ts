import type { NovoRecorde, Recorde } from '../treino';
import { marcaMelhor } from './resultado';

const mesmo = (a: string, b: string) =>
  a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR');

/**
 * Registra uma marca: se o movimento já tem recorde, só troca quando a marca é melhor (e guarda a
 * anterior); senão, cria. `novo` diz se virou recorde.
 */
export function aplicarRecorde(
  recordes: Recorde[],
  marca: NovoRecorde,
  data: string,
  id: string,
): { recordes: Recorde[]; novo: boolean; recorde: Recorde } {
  const atual = recordes.find((r) => mesmo(r.movimento, marca.movimento));
  if (atual) {
    if (!marcaMelhor(atual.unidade, marca.valor, atual.valor)) {
      return { recordes, novo: false, recorde: atual };
    }
    const novo: Recorde = { ...atual, valor: marca.valor, data, anterior: atual.valor };
    return {
      recordes: recordes.map((r) => (r.id === atual.id ? novo : r)),
      novo: true,
      recorde: novo,
    };
  }
  const novo: Recorde = { id, ...marca, movimento: marca.movimento.trim(), data, anterior: null };
  return { recordes: [...recordes, novo], novo: true, recorde: novo };
}
