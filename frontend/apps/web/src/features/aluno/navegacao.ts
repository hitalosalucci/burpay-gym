import type { ItemDeAba } from '@burpay/ui';
import { Agenda, Evolucao, Inicio, Pessoa, Treino } from '@burpay/ui/icones';

export type AbaDoAluno = 'inicio' | 'agenda' | 'treino' | 'evolucao' | 'conta';

export const ABAS_DO_ALUNO: (Omit<ItemDeAba, 'atual'> & { id: AbaDoAluno })[] = [
  { id: 'inicio', rotulo: 'Início', icone: Inicio, href: '/' },
  { id: 'agenda', rotulo: 'Agenda', icone: Agenda, href: '/schedule' },
  { id: 'treino', rotulo: 'Treino', icone: Treino, href: '/workout' },
  { id: 'evolucao', rotulo: 'Evolução', icone: Evolucao, href: '/progress' },
  { id: 'conta', rotulo: 'Conta', icone: Pessoa, href: '/account' },
];

/** Fluxos focados: pagamento, confirmação, execução e celebração ficam sem a barra. */
const SEM_BARRA = [
  /^\/classes\/[^/]+\/(confirm|limit)$/,
  /^\/workout\/(program|result\/[^/]+)$/,
  /^\/progress\/achievements\/[^/]+$/,
  /^\/plan\/(change|cancel)$/,
];

const POR_PREFIXO: [RegExp, AbaDoAluno][] = [
  [/^\/(schedule|classes)(\/|$)/, 'agenda'],
  [/^\/workout(\/|$)/, 'treino'],
  [/^\/progress(\/|$)/, 'evolucao'],
  [/^\/(account|plan|events)(\/|$)/, 'conta'],
  [/^\/(notices)?(\/|$)/, 'inicio'],
];

/** Aba destacada para o caminho dentro da academia; `null` = tela sem barra. */
export function abaDoAluno(caminho: string): AbaDoAluno | null {
  if (SEM_BARRA.some((r) => r.test(caminho))) return null;
  return POR_PREFIXO.find(([r]) => r.test(caminho))?.[1] ?? null;
}
