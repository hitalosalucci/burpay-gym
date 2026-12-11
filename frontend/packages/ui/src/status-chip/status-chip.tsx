import type { ReactNode } from 'react';
import { cn } from '../cn';

export type TomDeSituacao = 'sucesso' | 'atencao' | 'perigo' | 'info' | 'neutro' | 'bloqueio';

const TONS: Record<TomDeSituacao, string> = {
  sucesso: 'text-success border-current',
  atencao: 'text-warning border-current',
  perigo: 'text-danger border-current',
  info: 'text-info border-current',
  neutro: 'text-text-muted border-border',
  /** Sólido, só para bloqueio. */
  bloqueio: 'bg-danger text-bg border-danger',
};

export interface StatusChipProps {
  tom: TomDeSituacao;
  children: ReactNode;
  /** Ícone quando a situação bloqueia algo. */
  icone?: ReactNode;
  className?: string;
}

/** Etiqueta curta de situação (plano, aula, cobrança, aluno). Nunca usa a cor da academia. */
export function StatusChip({ tom, children, icone, className }: StatusChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-ctl border border-solid px-2.5 text-caption font-semibold whitespace-nowrap',
        TONS[tom],
        className,
      )}
    >
      {icone}
      {children}
    </span>
  );
}
