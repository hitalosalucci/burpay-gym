import type { ReactNode } from 'react';
import { cn } from '../cn';

/** Bloco de esqueleto: a forma do conteúdo que vai chegar. Nunca spinner solto. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'block animate-pulse rounded-card bg-surface-raised motion-reduce:animate-none',
        className,
      )}
    />
  );
}

/** Área carregando: avisa leitores de tela uma vez e mostra os esqueletos. */
export function Carregando({
  rotulo = 'Carregando',
  children,
  className,
}: {
  rotulo?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div role="status" aria-busy="true" className={cn('flex flex-col gap-2.5', className)}>
      <span className="sr-only">{rotulo}</span>
      {children}
    </div>
  );
}

/** Esqueleto no formato do card de aula. */
export function SkeletonDeAula() {
  return (
    <span
      aria-hidden
      className="flex gap-3 rounded-card border border-solid border-border bg-surface p-3"
    >
      <Skeleton className="h-6.5 w-14" />
      <span className="flex flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-3.5 w-1/2" />
        <Skeleton className="h-1 w-full" />
      </span>
      <Skeleton className="h-9 w-[58px] self-center" />
    </span>
  );
}
