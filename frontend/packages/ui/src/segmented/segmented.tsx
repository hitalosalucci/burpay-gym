'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cn } from '../cn';

export interface OpcaoSegmentada<V extends string> {
  valor: V;
  rotulo: string;
}

export interface SegmentedProps<V extends string> {
  /** Nome do grupo para leitores de tela ("Versão do treino"). */
  rotulo: string;
  opcoes: readonly OpcaoSegmentada<V>[];
  valor: V;
  aoMudar: (valor: V) => void;
  disabled?: boolean;
  className?: string;
}

/**
 * Escolha única entre 2 a 4 opções curtas (RX/Scaled, tema, período).
 * O selecionado inverte as cores, para não competir com `accent`.
 */
export function Segmented<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  disabled,
  className,
}: SegmentedProps<V>) {
  return (
    <ToggleGroup
      aria-label={rotulo}
      value={[valor]}
      onValueChange={(novos) => {
        const novo = novos[0] as V | undefined;
        if (novo) aoMudar(novo); // sempre há um escolhido
      }}
      disabled={disabled}
      className={cn(
        'grid auto-cols-fr grid-flow-col overflow-hidden rounded-ctl border border-solid border-border-strong',
        className,
      )}
    >
      {opcoes.map((o) => (
        <Toggle
          key={o.valor}
          value={o.valor}
          className={cn(
            'h-11 cursor-pointer border-0 bg-transparent px-2 font-body text-[14px] font-semibold text-text-muted',
            'focus-visible:-outline-offset-4 disabled:cursor-not-allowed data-pressed:bg-text data-pressed:text-bg',
          )}
        >
          {o.rotulo}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
