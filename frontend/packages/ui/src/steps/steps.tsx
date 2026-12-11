import { cn } from '../cn';

export interface StepsProps {
  atual: number;
  total: number;
  /** Nome do passo, depois do número ("Seus dados"). */
  nome?: string;
  className?: string;
}

/** Progresso do cadastro em segmentos, com "Passo X de N" escrito acima. */
export function Steps({ atual, total, nome, className }: StepsProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <span className="text-[11px] font-semibold tracking-[1px] text-text-muted uppercase">
        Passo {atual} de {total}
        {nome ? ` · ${nome}` : null}
      </span>
      <div aria-hidden className="grid auto-cols-fr grid-flow-col gap-1">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            data-feito={i < atual || undefined}
            className="h-1 rounded-[2px] bg-border data-feito:bg-accent"
          />
        ))}
      </div>
    </div>
  );
}
