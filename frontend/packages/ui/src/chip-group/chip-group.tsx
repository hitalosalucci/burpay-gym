'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cn } from '../cn';
import type { CorDaModalidade } from '../class-card';

const PONTOS: Record<CorDaModalidade, string> = {
  accent: 'bg-accent',
  secondary: 'bg-secondary',
  info: 'bg-info',
};

export interface Chip<V extends string> {
  valor: V;
  rotulo: string;
  /** Ponto colorido da modalidade. */
  cor?: CorDaModalidade;
}

export interface ChipGroupProps<V extends string> {
  rotulo: string;
  opcoes: readonly Chip<V>[];
  valor: V;
  aoMudar: (valor: V) => void;
  className?: string;
}

/** Filtros em pílula com rolagem lateral (tipo de aula na agenda). Escolha única. */
export function ChipGroup<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  className,
}: ChipGroupProps<V>) {
  return (
    <ToggleGroup
      aria-label={rotulo}
      value={[valor]}
      onValueChange={(v) => {
        const novo = v[0] as V | undefined;
        if (novo) aoMudar(novo);
      }}
      className={cn(
        'relative -mx-4 flex gap-1.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden',
        className,
      )}
    >
      {opcoes.map((o) => (
        <Toggle
          key={o.valor}
          value={o.valor}
          className={cn(
            'relative flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-ctl border border-solid border-border-strong bg-transparent px-3 font-body text-caption font-semibold text-text',
            'data-pressed:border-text data-pressed:bg-text data-pressed:text-bg',
            // área de toque de 44 px
            'before:absolute before:inset-x-0 before:-inset-y-1.5 before:content-[""]',
          )}
        >
          {o.cor ? <span aria-hidden className={cn('size-2 rounded-full', PONTOS[o.cor])} /> : null}
          {o.rotulo}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
