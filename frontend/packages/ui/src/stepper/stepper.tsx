'use client';

import { cn } from '../cn';
import { Mais, Menos } from '../icones';

export interface StepperProps {
  valor: number;
  min: number;
  max: number;
  aoMudar: (valor: number) => void;
  /** Unidade escrita embaixo do número ("dias por semana"). */
  unidade: string;
  /** Nome dos botões: "Menos um dia", "Mais um dia". */
  rotuloMenos: string;
  rotuloMais: string;
  className?: string;
}

/** Número grande com menos e mais (meta da semana). */
export function Stepper({
  valor,
  min,
  max,
  aoMudar,
  unidade,
  rotuloMenos,
  rotuloMais,
  className,
}: StepperProps) {
  const botao =
    'flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-card border border-solid border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink disabled:cursor-not-allowed disabled:text-text-disabled';
  return (
    <div className={cn('flex items-center justify-between gap-4 py-2', className)}>
      <button
        type="button"
        aria-label={rotuloMenos}
        disabled={valor <= min}
        onClick={() => aoMudar(Math.max(min, valor - 1))}
        className={botao}
      >
        <Menos tamanho={24} espessura={2.4} />
      </button>
      <output aria-live="polite" className="flex flex-col items-center gap-1">
        <span className="font-display text-[200px] leading-[.8] font-extrabold text-accent-ink tabular-nums">
          {valor}
        </span>
        <span className="mt-2.5 font-display text-[20px] font-bold tracking-[1px] uppercase">
          {unidade}
        </span>
      </output>
      <button
        type="button"
        aria-label={rotuloMais}
        disabled={valor >= max}
        onClick={() => aoMudar(Math.min(max, valor + 1))}
        className={botao}
      >
        <Mais tamanho={24} espessura={2.4} />
      </button>
    </div>
  );
}
