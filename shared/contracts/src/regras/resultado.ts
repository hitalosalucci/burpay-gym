import type {
  LinhaDaTurma,
  ResultadoDoWod,
  UnidadeDeRecorde,
  VersaoDoTreino,
  WodDoDia,
} from '../treino';

/** Tempo em segundos como "7:42" (ou "07:42" com `zeros`). */
export function textoDoTempo(segundos: number, zeros = false): string {
  const m = Math.floor(segundos / 60);
  const s = String(segundos % 60).padStart(2, '0');
  return `${zeros ? String(m).padStart(2, '0') : m}:${s}`;
}

/** "07:42" ou "7:42" → 462; inválido → null. */
export function lerTempo(texto: string): number | null {
  const m = /^(\d{1,2}):([0-5]\d)$/.exec(texto.trim());
  if (!m) return null;
  const total = Number(m[1]) * 60 + Number(m[2]);
  return total > 0 ? total : null;
}

/** Tempo: menor é melhor. O resto: maior é melhor. */
export function marcaMelhor(
  unidade: UnidadeDeRecorde,
  nova: number,
  anterior: number | null,
): boolean {
  if (anterior === null) return true;
  return unidade === 'tempo' ? nova < anterior : nova > anterior;
}

/** Carga sugerida a partir do 1RM, arredondada para 0,5 kg (anilhas). */
export function cargaPorPorcentagem(umRmKg: number, porcentagem: number): number {
  return Math.round(((umRmKg * porcentagem) / 100) * 2) / 2;
}

type Marca = Pick<ResultadoDoWod, 'capEstourado' | 'tempoSeg' | 'rounds' | 'reps' | 'cargaKg'>;

/** Marca do resultado como o quadro mostra: "07:42", "CAP + 6", "8 + 12", "95 kg". */
export function textoDaMarca(r: Marca, wod: Pick<WodDoDia, 'resultado'>): string {
  const { tipo, totalReps } = wod.resultado;
  if (tipo === 'tempo') {
    if (r.capEstourado) {
      const faltaram = totalReps !== null && r.reps !== null ? totalReps - r.reps : null;
      return faltaram !== null ? `CAP + ${faltaram}` : 'CAP';
    }
    return r.tempoSeg ? textoDoTempo(r.tempoSeg, true) : '—';
  }
  if (tipo === 'rounds') return `${r.rounds ?? 0} + ${r.reps ?? 0}`;
  if (tipo === 'carga') return r.cargaKg ? `${String(r.cargaKg).replace('.', ',')} kg` : '—';
  if (tipo === 'reps') return `${r.reps ?? 0} reps`;
  return 'Feito';
}

/** Valor comparável (maior é melhor) para ordenar a turma. */
function pontos(r: Marca, wod: Pick<WodDoDia, 'resultado'>): number {
  const { tipo } = wod.resultado;
  if (tipo === 'tempo') return r.capEstourado ? -1_000_000 + (r.reps ?? 0) : -(r.tempoSeg ?? 1e9);
  if (tipo === 'rounds') return (r.rounds ?? 0) * 1000 + (r.reps ?? 0);
  if (tipo === 'carga') return r.cargaKg ?? 0;
  if (tipo === 'reps') return r.reps ?? 0;
  return 0;
}

/**
 * Quadro da turma numa versão: quem terminou no cap vem antes de quem estourou; no cap, mais
 * repetições ganham. Posições empatadas repetem o número.
 */
export function ordenarTurma(
  resultados: (Marca & { nome: string; versao: VersaoDoTreino; voce: boolean })[],
  wod: Pick<WodDoDia, 'resultado'>,
  versao: VersaoDoTreino,
): LinhaDaTurma[] {
  const lista = resultados
    .filter((r) => r.versao === versao)
    .map((r) => ({ r, p: pontos(r, wod) }))
    .sort((a, b) => b.p - a.p);
  let posicao = 0;
  let anterior: number | null = null;
  return lista.map(({ r, p }, i) => {
    if (p !== anterior) posicao = i + 1;
    anterior = p;
    return { posicao, nome: r.nome, versao: r.versao, marca: textoDaMarca(r, wod), voce: r.voce };
  });
}
