import type { LinhaDoRanking } from '../evolucao';

/**
 * Ranking mensal de presenças (PRD · Ranking): mais presenças primeiro, empate pela sequência
 * atual. Devolve os `top` primeiros e, se você ficou de fora, a sua linha no fim.
 */
export function montarRanking(
  pessoas: { id: string; nome: string; presencas: number; sequencia: number }[],
  voceId: string,
  top = 10,
): LinhaDoRanking[] {
  const ordem = [...pessoas].sort(
    (a, b) =>
      b.presencas - a.presencas || b.sequencia - a.sequencia || a.nome.localeCompare(b.nome),
  );
  const linhas = ordem.map((p, i) => ({
    posicao: i + 1,
    nome: p.nome,
    presencas: p.presencas,
    voce: p.id === voceId,
  }));
  const primeiros = linhas.slice(0, top);
  const voce = linhas.find((l) => l.voce);
  return voce && voce.posicao > top ? [...primeiros, voce] : primeiros;
}
