import type { AulaParaAluno, DiaDaAgenda } from '../aula';
import { diaISO } from './tempo';

const MINHAS = new Set<AulaParaAluno['estado']>(['checkin_feito', 'na_fila']);
const DISPONIVEIS = new Set<AulaParaAluno['estado']>(['aberta', 'lotada', 'abre_depois']);

/**
 * Aula em destaque no início, nesta ordem: a sua de hoje (check-in ou fila), a primeira de hoje
 * que ainda dá para pegar, a sua de outro dia, a primeira disponível depois. Só aulas que ainda
 * não acabaram; dias fechados ficam de fora.
 */
export function proximaAula(dias: readonly DiaDaAgenda[], agora: Date): AulaParaAluno | null {
  const aulas = dias
    .filter((d) => !d.fechado)
    .flatMap((d) => d.aulas)
    .filter((a) => !a.cancelada && Date.parse(a.fim) > agora.getTime())
    .sort((a, b) => Date.parse(a.inicio) - Date.parse(b.inicio));
  const hoje = diaISO(agora);
  const deHoje = aulas.filter((a) => diaISO(a.inicio) === hoje);
  return (
    deHoje.find((a) => MINHAS.has(a.estado)) ??
    deHoje.find((a) => DISPONIVEIS.has(a.estado)) ??
    aulas.find((a) => MINHAS.has(a.estado)) ??
    aulas.find((a) => DISPONIVEIS.has(a.estado)) ??
    null
  );
}
