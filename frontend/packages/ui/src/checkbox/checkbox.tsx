'use client';

import { Checkbox as BaseCheckbox } from '@base-ui/react/checkbox';
import { useId, type ReactNode } from 'react';
import { cn } from '../cn';
import { Check } from '../icones';

export interface CheckboxProps {
  checked: boolean;
  aoMudar: (marcado: boolean) => void;
  /** Texto ao lado; pode ter links (termos de uso). */
  children: ReactNode;
  erro?: string;
  className?: string;
}

/** Caixa de marcar com texto ao lado (aceite de termos). Caixa de 24 px, área de toque de 44 px. */
export function Checkbox({ checked, aoMudar, children, erro, className }: CheckboxProps) {
  const id = useId();
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex items-start gap-3">
        <BaseCheckbox.Root
          checked={checked}
          onCheckedChange={(v) => aoMudar(v)}
          aria-labelledby={`${id}-texto`}
          aria-invalid={erro ? true : undefined}
          className={cn(
            '-m-2.5 flex size-11 shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0',
            'focus-visible:outline-2 focus-visible:outline-accent-ink',
            'group',
          )}
        >
          <span
            className={cn(
              'flex size-6 items-center justify-center rounded-ctl border-2 border-solid border-border-strong',
              'group-data-checked:border-accent group-data-checked:bg-accent',
            )}
          >
            <BaseCheckbox.Indicator className="flex text-on-accent">
              <Check tamanho={16} espessura={3} />
            </BaseCheckbox.Indicator>
          </span>
        </BaseCheckbox.Root>
        <span id={`${id}-texto`} className="text-[14px] leading-[1.45] text-text-muted">
          {children}
        </span>
      </div>
      {erro ? <p className="m-0 text-caption font-semibold text-danger">{erro}</p> : null}
    </div>
  );
}
