'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import { cn } from '../cn';
import { Chama, CheckCirculo, TemAula, Traco, type Icone } from '../icones';

export type MarcaDoDia = 'treinou' | 'check' | 'aula' | 'fechado';

export interface DiaDoSeletor {
  /** Chave do dia ("2026-12-09"). */
  data: string;
  /** "QUA" */
  semana: string;
  numero: number;
  hoje?: boolean;
  marca: MarcaDoDia;
  /**
   * Complemento lido depois do texto visível ("QUA 9"), para leitores de tela:
   * "de dezembro, 6 aulas, check-in feito". O nome acessível começa pelo que está escrito.
   */
  detalhe: string;
}

export const MARCAS_DO_DIA: Record<MarcaDoDia, { icone: Icone; cor: string }> = {
  treinou: { icone: Chama, cor: 'text-streak' },
  check: { icone: CheckCirculo, cor: 'text-accent-ink' },
  aula: { icone: TemAula, cor: 'text-text-muted' },
  fechado: { icone: Traco, cor: 'text-text-disabled' },
};

export interface DayPickerProps {
  dias: readonly DiaDoSeletor[];
  selecionado: string;
  aoEscolher: (data: string) => void;
  className?: string;
}

/**
 * Faixa de dias da agenda (14 dias, rolagem lateral com encaixe). O ícone embaixo do número diz o que
 * tem no dia: chama (treinou), check (check-in feito), halter (tem aula), traço (fechado).
 */
export function DayPicker({ dias, selecionado, aoEscolher, className }: DayPickerProps) {
  const faixa = useRef<HTMLDivElement>(null);

  // Mantém o dia escolhido visível.
  useEffect(() => {
    const el = faixa.current?.querySelector<HTMLElement>('[aria-pressed="true"]');
    el?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }, [selecionado]);

  function aoTeclar(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const botoes = Array.from(faixa.current?.querySelectorAll('button') ?? []);
    const i = botoes.indexOf(document.activeElement as HTMLButtonElement);
    const proximo = botoes[i + (e.key === 'ArrowRight' ? 1 : -1)];
    if (proximo) {
      e.preventDefault();
      proximo.focus();
    }
  }

  return (
    <div
      ref={faixa}
      role="group"
      aria-label="Escolha o dia"
      className={cn(
        'relative -mx-4 flex snap-x snap-mandatory gap-1.5 overflow-x-auto px-4 pt-0.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      {dias.map((d) => {
        const escolhido = d.data === selecionado;
        const m = MARCAS_DO_DIA[d.marca];
        return (
          <button
            key={d.data}
            type="button"
            aria-pressed={escolhido}
            onClick={() => aoEscolher(d.data)}
            onKeyDown={aoTeclar}
            className={cn(
              'flex w-[46px] shrink-0 cursor-pointer snap-start flex-col items-center gap-[3px] rounded-card border border-solid pt-2 pb-[7px] font-body',
              escolhido
                ? 'border-text bg-text text-bg'
                : cn('bg-surface text-text', d.hoje ? 'border-accent' : 'border-border'),
              d.marca === 'fechado' && !escolhido && 'border-transparent bg-transparent',
            )}
          >
            <span
              className={cn(
                'text-[10px] font-bold tracking-[.5px]',
                escolhido ? 'text-bg' : d.hoje ? 'text-accent-ink' : 'text-text-muted',
              )}
            >
              {d.hoje ? 'HOJE' : d.semana}
            </span>
            <span className="font-display text-[24px] leading-none font-extrabold tabular-nums">
              <span className="sr-only"> </span>
              {d.numero}
              <span className="sr-only">{` ${d.detalhe}`}</span>
            </span>
            <span
              className={cn(
                'flex h-4 items-center',
                escolhido && d.marca !== 'treinou' ? 'text-bg' : m.cor,
              )}
            >
              <m.icone tamanho={15} espessura={2.2} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
