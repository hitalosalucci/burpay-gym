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
  /** Linha de formulário: número pequeno entre os botões, unidade lida só pelo leitor de tela. */
  compacto?: boolean;
  className?: string;
}

/** Número com menos e mais: grande na meta da semana, `compacto` em linha de formulário. */
export function Stepper({
  valor,
  min,
  max,
  aoMudar,
  unidade,
  rotuloMenos,
  rotuloMais,
  compacto = false,
  className,
}: StepperProps) {
  if (compacto) {
    const pequeno =
      'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-ctl border border-solid border-border bg-surface text-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink disabled:cursor-not-allowed disabled:text-text-disabled';
    return (
      <div className={cn('flex items-center gap-1', className)}>
        <button
          type="button"
          aria-label={rotuloMenos}
          disabled={valor <= min}
          onClick={() => aoMudar(Math.max(min, valor - 1))}
          className={pequeno}
        >
          <Menos tamanho={20} espessura={2.4} />
        </button>
        <output
          aria-live="polite"
          className="min-w-11 text-center font-display text-[28px] leading-none font-extrabold tabular-nums"
        >
          {valor}
          <span className="sr-only"> {unidade}</span>
        </output>
        <button
          type="button"
          aria-label={rotuloMais}
          disabled={valor >= max}
          onClick={() => aoMudar(Math.min(max, valor + 1))}
          className={pequeno}
        >
          <Mais tamanho={20} espessura={2.4} />
        </button>
      </div>
    );
  }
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
