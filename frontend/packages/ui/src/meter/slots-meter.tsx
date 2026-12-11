'use client';

import { Meter } from '@base-ui/react/meter';
import { cn } from '../cn';

export interface SlotsMeterProps {
  ocupadas: number;
  total: number;
  /** `barra`: fina, no card. `vagas`: um segmento por vaga, no detalhe da aula. */
  variante?: 'barra' | 'vagas';
  /** Marca a vaga da própria pessoa (última ocupada) na cor da marca. */
  minhaVaga?: boolean;
  className?: string;
}

/** Ocupação da turma (Meter do Base UI). Sem número dentro: o número fica no texto ao lado. */
export function SlotsMeter({
  ocupadas,
  total,
  variante = 'barra',
  minhaVaga = false,
  className,
}: SlotsMeterProps) {
  const livres = Math.max(0, total - ocupadas);
  const cheia = livres === 0;
  const texto = cheia
    ? 'Sem vagas'
    : `${livres} ${livres === 1 ? 'vaga livre' : 'vagas livres'} de ${total}`;
  return (
    <Meter.Root
      value={Math.min(ocupadas, total)}
      min={0}
      max={Math.max(total, 1)}
      aria-label="Vagas"
      aria-valuetext={texto}
      className={cn('block', className)}
    >
      {variante === 'barra' ? (
        <Meter.Track className="block h-1 overflow-hidden rounded-[2px] bg-surface-raised">
          <Meter.Indicator className={cn('block h-1', cheia ? 'bg-warning' : 'bg-text-muted')} />
        </Meter.Track>
      ) : (
        <Meter.Track
          className="grid gap-0.5"
          style={{ gridTemplateColumns: `repeat(${Math.max(total, 1)}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: total }, (_, i) => (
            <span
              key={i}
              className={cn(
                'h-2.5 rounded-[2px]',
                i < ocupadas
                  ? minhaVaga && i === ocupadas - 1
                    ? 'bg-accent'
                    : 'bg-text-muted'
                  : 'bg-border',
              )}
            />
          ))}
        </Meter.Track>
      )}
    </Meter.Root>
  );
}
