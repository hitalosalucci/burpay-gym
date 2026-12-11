import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface StatTileProps {
  valor: ReactNode;
  /** Rótulo curto em minúsculas ("semanas"). */
  rotulo: ReactNode;
  /** O número que celebra (meta batida) usa a tinta da marca. */
  destaque?: boolean;
  className?: string;
}

/** Número grande com rótulo curto. Use dentro de `StatTiles`. */
export function StatTile({ valor, rotulo, destaque, className }: StatTileProps) {
  return (
    <div
      className={cn(
        'flex flex-col-reverse justify-end gap-0.5 border-l border-solid border-border py-3 pl-3 first:border-l-0 first:pl-0',
        className,
      )}
    >
      <dt className="text-[12px] text-text-muted">{rotulo}</dt>
      <dd
        className={cn(
          'm-0 font-display text-[40px] leading-none font-extrabold tabular-nums',
          destaque && 'text-accent-ink',
        )}
      >
        {valor}
      </dd>
    </div>
  );
}

/** Trio de números grandes separados por linhas finas. No desktop, `cartao` põe borda. */
export function StatTiles({
  children,
  cartao,
  className,
}: {
  children: ReactNode;
  cartao?: boolean;
  className?: string;
}) {
  return (
    // Os números entram um depois do outro (CSS global `[data-entrada]`).
    <dl
      data-entrada
      className={cn(
        'm-0 grid grid-cols-3 border-y border-solid border-border',
        cartao && 'rounded-card border bg-surface px-4',
        className,
      )}
    >
      {children}
    </dl>
  );
}
