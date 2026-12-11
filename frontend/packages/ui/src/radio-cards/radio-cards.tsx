'use client';

import { Radio } from '@base-ui/react/radio';
import { RadioGroup } from '@base-ui/react/radio-group';
import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface CartaoDeOpcao<V extends string> {
  valor: V;
  titulo: ReactNode;
  descricao?: ReactNode;
  /** Destaque à direita (preço). */
  lado?: ReactNode;
  /** Linha de baixo, em toda a largura (total do período). */
  rodape?: ReactNode;
  disabled?: boolean;
}

export interface RadioCardsProps<V extends string> {
  rotulo: string;
  opcoes: readonly CartaoDeOpcao<V>[];
  valor: V | null;
  aoMudar: (valor: V) => void;
  className?: string;
}

/** Escolha única em cartões (plano, forma de pagamento). O escolhido ganha borda e fundo da marca. */
export function RadioCards<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  className,
}: RadioCardsProps<V>) {
  return (
    <RadioGroup
      aria-label={rotulo}
      value={valor ?? ''}
      onValueChange={(v) => aoMudar(v as V)}
      className={cn('flex flex-col gap-2.5', className)}
    >
      {opcoes.map((o) => (
        <Radio.Root
          key={o.valor}
          value={o.valor}
          disabled={o.disabled}
          className={cn(
            'group grid w-full cursor-pointer grid-cols-[auto_1fr_auto] items-start gap-x-3 gap-y-1.5 rounded-card border border-solid border-border bg-surface px-3.5 py-3.5 text-left font-body text-text',
            'data-checked:border-2 data-checked:border-accent data-checked:bg-accent-soft data-checked:px-[13px] data-checked:py-[13px]',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink data-disabled:cursor-not-allowed data-disabled:opacity-60',
          )}
        >
          <span className="mt-[3px] flex size-[22px] items-center justify-center rounded-full border-2 border-solid border-border-strong group-data-checked:border-accent">
            <Radio.Indicator className="size-3 rounded-full bg-accent" />
          </span>
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="font-display text-[24px] leading-none font-extrabold uppercase">
              {o.titulo}
            </span>
            {o.descricao ? (
              <span className="text-[13px] text-text-muted">{o.descricao}</span>
            ) : null}
          </span>
          {o.lado ? <span className="text-right">{o.lado}</span> : <span />}
          {o.rodape ? (
            <span className="col-span-2 col-start-2 text-[13px] text-text-muted">{o.rodape}</span>
          ) : null}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}
