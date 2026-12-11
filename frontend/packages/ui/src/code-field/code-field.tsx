'use client';

import { useId, type ComponentProps } from 'react';
import { cn } from '../cn';
import { rotuloDeCampo } from '../field';

export interface CodeFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'className' | 'size'
> {
  rotulo: string;
  value: string;
  onValueChange: (valor: string) => void;
  /** Ajuda abaixo do campo. */
  ajuda?: string;
  erro?: string;
  className?: string;
}

/**
 * Código curto em letras grandes (código do box: USINA, MARE). Aceita só letras e números,
 * sempre em maiúsculas.
 */
export function CodeField({
  rotulo,
  value,
  onValueChange,
  ajuda,
  erro,
  maxLength = 12,
  id,
  className,
  ...props
}: CodeFieldProps) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  const idAjuda = `${idCampo}-ajuda`;
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <label htmlFor={idCampo} className={rotuloDeCampo}>
        {rotulo}
      </label>
      <input
        id={idCampo}
        value={value}
        onChange={(e) =>
          onValueChange(
            e.target.value
              .normalize('NFD')
              .replace(/[^a-zA-Z0-9]/g, '')
              .toUpperCase()
              .slice(0, maxLength),
          )
        }
        maxLength={maxLength}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro || ajuda ? idAjuda : undefined}
        className={cn(
          'h-14 w-full rounded-ctl border-solid bg-surface px-3.5 text-center font-display text-[28px] font-bold tracking-[.3em] text-text uppercase placeholder:tracking-normal placeholder:text-text-disabled focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent-ink',
          value ? 'border-2 border-text' : 'border border-border-strong',
          erro && 'border-2 border-danger',
        )}
        {...props}
      />
      {erro ? (
        <p id={idAjuda} className="m-0 text-caption font-semibold text-danger">
          {erro}
        </p>
      ) : ajuda ? (
        <p id={idAjuda} className="m-0 text-caption text-text-muted">
          {ajuda}
        </p>
      ) : null}
    </div>
  );
}
