'use client';

import { useId, type ComponentProps } from 'react';
import { cn } from '../cn';
import { rotuloDeCampo } from '../field';
import { Busca } from '../icones';

export interface SearchFieldProps extends Omit<
  ComponentProps<'input'>,
  'value' | 'onChange' | 'className' | 'type'
> {
  rotulo: string;
  value: string;
  onValueChange: (valor: string) => void;
  className?: string;
}

/** Busca com lupa: rótulo em overline e campo de 52 px. */
export function SearchField({
  rotulo,
  value,
  onValueChange,
  id,
  className,
  ...props
}: SearchFieldProps) {
  const gerado = useId();
  const idCampo = id ?? gerado;
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <label htmlFor={idCampo} className={rotuloDeCampo}>
        {rotulo}
      </label>
      <div className="flex h-[52px] items-center gap-2.5 rounded-ctl border border-solid border-border-strong bg-surface px-3.5 focus-within:outline-2 focus-within:outline-accent-ink">
        <Busca tamanho={20} className="shrink-0 text-text-muted" />
        <input
          id={idCampo}
          type="search"
          value={value}
          onChange={(e) => onValueChange(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="search"
          className="h-full min-w-0 flex-1 border-0 bg-transparent font-body text-[16px] text-text outline-none placeholder:text-text-disabled [&::-webkit-search-cancel-button]:hidden"
          {...props}
        />
      </div>
    </div>
  );
}
