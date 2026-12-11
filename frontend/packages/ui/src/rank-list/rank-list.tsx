import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface LinhaDeRanking {
  posicao: number;
  nome: ReactNode;
  valor: ReactNode;
  /** Etiqueta pequena ao lado do nome ("RX"). */
  etiqueta?: ReactNode;
  /** É a pessoa logada: linha destacada. */
  voce?: boolean;
}

export interface RankListProps {
  linhas: readonly LinhaDeRanking[];
  /** Nome da lista para leitor de tela ("Ranking de dezembro"). */
  rotulo: string;
  /** Valor em fonte grande (presenças) ou em mono tabular (tempos). */
  tamanhoDoValor?: 'grande' | 'medio';
  className?: string;
}

/**
 * Lista de posições (ranking do mês, quadro da turma). O 1º leva a cor da academia; a sua linha
 * ganha fundo. Quando há salto de posição (você em 14º), um traço marca o corte.
 */
export function RankList({ linhas, rotulo, tamanhoDoValor = 'grande', className }: RankListProps) {
  return (
    <ol aria-label={rotulo} className={cn('m-0 flex list-none flex-col gap-0.5 p-0', className)}>
      {linhas.map((l, i) => {
        const anterior = linhas[i - 1];
        // Corte só quando pula gente (você em 14º); empate (2, 2, 4) não é corte.
        const salto = !!anterior && l.posicao > i + 1 && l.posicao !== anterior.posicao;
        return (
          <li key={`${l.posicao}-${i}`} className="flex flex-col">
            {salto ? (
              <span
                aria-hidden
                className="py-0.5 pl-[3px] text-[12px] leading-none text-text-muted"
              >
                ⋮
              </span>
            ) : null}
            <span
              aria-current={l.voce ? 'true' : undefined}
              className={cn(
                '-mx-2 flex min-h-9 items-center gap-2.5 rounded-ctl px-2 text-[14px]',
                l.voce && 'bg-surface-raised font-semibold',
              )}
            >
              <span
                className={cn(
                  'w-6 shrink-0 font-bold tabular-nums',
                  l.posicao === 1 ? 'text-accent-ink' : l.voce ? 'text-text' : 'text-text-muted',
                )}
              >
                {l.posicao}
                <span className="sr-only">º</span>
              </span>
              <span className="flex min-w-0 flex-1 items-center gap-2">
                <span className="truncate">{l.nome}</span>
                {l.etiqueta ? (
                  <span className="text-[11px] font-semibold text-text-muted">{l.etiqueta}</span>
                ) : null}
              </span>
              <span
                className={cn(
                  'font-display font-bold tabular-nums',
                  tamanhoDoValor === 'grande' ? 'text-[18px]' : 'text-[16px]',
                )}
              >
                {l.valor}
              </span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}
