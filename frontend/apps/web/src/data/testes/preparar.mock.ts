import { academias } from '@burpay/mocks';
import { zerarRelogio } from '@burpay/mocks/relogio';
import type { ContextoDoAluno } from '../mock/aluno.mock';

/** Contexto de um aluno de exemplo, por id da academia e da conta. */
export function contextoDe(academiaId: string, contaId: string): ContextoDoAluno {
  const academia = academias.find((a) => a.id === academiaId);
  if (!academia) throw new Error(academiaId);
  return { academia, contaId };
}

/** Estado limpo: sem dados gravados, sem falhas e relógio no padrão. */
export function zerarTudo(): void {
  localStorage.clear();
  zerarRelogio();
}
