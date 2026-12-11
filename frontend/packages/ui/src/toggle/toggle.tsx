'use client';

import { Switch } from '@base-ui/react/switch';
import { useId, type ReactNode } from 'react';
import { cn } from '../cn';

export interface ToggleProps {
  /** Rótulo ao lado, também clicável. */
  rotulo: ReactNode;
  /** Linha de apoio abaixo do rótulo. */
  descricao?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  aoMudar?: (ligado: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Liga/desliga de efeito imediato (preferências, regras, permissões). Não pede "salvar". */
export function Toggle({ rotulo, descricao, aoMudar, className, ...resto }: ToggleProps) {
  const id = useId();
  return (
    <div className={cn('flex min-h-11 items-center justify-between gap-3', className)}>
      <label htmlFor={id} className="flex flex-1 cursor-pointer flex-col text-[14px] text-text">
        <span>{rotulo}</span>
        {descricao ? <span className="text-caption text-text-muted">{descricao}</span> : null}
      </label>
      <Switch.Root
        id={id}
        onCheckedChange={(v) => aoMudar?.(v)}
        className={cn(
          'relative flex h-8 w-13 shrink-0 cursor-pointer items-center rounded-full border border-solid border-border-strong bg-surface-raised p-[3px]',
          'data-checked:border-accent data-checked:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-60',
          // área de toque de 44 px em volta do trilho
          'before:absolute before:-inset-1.5 before:content-[""]',
        )}
        {...resto}
      >
        <Switch.Thumb
          className={cn(
            'size-6 rounded-full bg-text-muted transition-transform duration-(--dur-rapida) ease-saida',
            'data-checked:translate-x-5 data-checked:bg-on-accent motion-reduce:transition-none',
          )}
        />
      </Switch.Root>
    </div>
  );
}
