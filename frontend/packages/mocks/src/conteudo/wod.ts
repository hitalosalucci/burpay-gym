import type { BlocoDoTreino, TreinoDoDia, VersaoDoTreino, WodDoDia } from '@burpay/contracts';

/** Monta um WOD com os blocos de sempre: aquecimento, força (opcional) e o principal. */
export function wod(w: {
  data: string;
  modalidadeId: string;
  formato: string;
  esquema: string;
  versoes: Record<VersaoDoTreino, string[]>;
  resultado: WodDoDia['resultado'];
  aquecimento: string;
  forca?: { texto: string; movimento?: string; porcentagem?: number };
  benchmark?: string;
}): WodDoDia {
  const blocos: BlocoDoTreino[] = [
    {
      id: 'a',
      titulo: 'A · AQUECIMENTO · 10 MIN',
      texto: w.aquecimento,
      carga: null,
      esquema: null,
      versoes: null,
    },
  ];
  if (w.forca) {
    blocos.push({
      id: 'b',
      titulo: 'B · FORÇA',
      texto: w.forca.texto,
      carga:
        w.forca.movimento && w.forca.porcentagem
          ? { movimento: w.forca.movimento, porcentagem: w.forca.porcentagem, umRmKg: null }
          : null,
      esquema: null,
      versoes: null,
    });
  }
  blocos.push({
    id: w.forca ? 'c' : 'b',
    titulo: `${w.forca ? 'C' : 'B'} · WOD · ${w.formato}`,
    texto: null,
    carga: null,
    esquema: w.esquema,
    versoes: w.versoes,
  });
  return {
    data: w.data,
    modalidadeId: w.modalidadeId,
    formato: w.formato,
    benchmark: w.benchmark ?? null,
    resultado: w.resultado,
    blocos,
  };
}

/** Resumo do WOD para o início e a folha da aula. */
export function resumos(wods: WodDoDia[]): TreinoDoDia[] {
  return wods.map((w) => {
    const principal = w.blocos[w.blocos.length - 1]!;
    return {
      data: w.data,
      modalidadeId: w.modalidadeId,
      formato: w.formato,
      titulo: principal.esquema ?? '',
      detalhe: (principal.versoes?.rx ?? []).join(' · '),
    };
  });
}

export const tempo = (capMin: number, totalReps: number | null, movimentoDeCarga: string | null) =>
  ({ tipo: 'tempo', capMin, totalReps, movimentoDeCarga }) as const;
export const rounds = (movimentoDeCarga: string | null) =>
  ({ tipo: 'rounds', capMin: null, totalReps: null, movimentoDeCarga }) as const;
export const carga = (movimentoDeCarga: string) =>
  ({ tipo: 'carga', capMin: null, totalReps: null, movimentoDeCarga }) as const;
