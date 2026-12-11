'use client';

import { Checkbox } from '@base-ui/react/checkbox';
import { cn } from '../cn';
import { Check } from '../icones';

export interface PresenceCheckProps {
  /** Nome do aluno, para o rótulo acessível ("Rafa Nunes presente"). */
  nome: string;
  marcado?: boolean;
  padrao?: boolean;
  aoMudar?: (marcado: boolean) => void;
  disabled?: boolean;
  className?: string;
}

/** Quadrado de 44 px para marcar presença na chamada. */
export function PresenceCheck({
  nome,
  marcado,
  padrao,
  aoMudar,
  disabled,
  className,
}: PresenceCheckProps) {
  return (
    <Checkbox.Root
      aria-label={`${nome} presente`}
      checked={marcado}
      defaultChecked={padrao}
      onCheckedChange={(v) => aoMudar?.(v)}
      disabled={disabled}
      className={cn(
        'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-ctl border border-solid border-border-strong bg-transparent text-on-accent',
        'data-checked:border-accent data-checked:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-60',
        className,
      )}
    >
      <Checkbox.Indicator>
        <Check tamanho={20} espessura={3} />
      </Checkbox.Indicator>
    </Checkbox.Root>
  );
}
