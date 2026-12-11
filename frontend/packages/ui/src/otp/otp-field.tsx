'use client';

import { OTPField } from '@base-ui/react/otp-field';
import { useId } from 'react';
import { cn } from '../cn';
import { rotuloDeCampo } from '../field';

export interface OtpFieldProps {
  rotulo?: string;
  /** Quantos dígitos. Padrão 6. */
  tamanho?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (valor: string) => void;
  /** Chamado quando os dígitos estão todos preenchidos (digitados, colados ou do SMS). */
  aoCompletar?: (valor: string) => void;
  /** Erro que diz o que fazer ("Código errado. Confira o SMS."). */
  erro?: string;
  disabled?: boolean;
  /** Foca o primeiro dígito ao abrir (tela do código, logo depois de pedir o SMS). */
  focoInicial?: boolean;
  className?: string;
}

/** Campo de código do login: 6 dígitos, aceita colar inteiro e o autocompletar do SMS. */
export function OtpField({
  rotulo = 'Código',
  tamanho = 6,
  erro,
  aoCompletar,
  onValueChange,
  focoInicial,
  className,
  ...resto
}: OtpFieldProps) {
  const id = useId();
  const idErro = `${id}-erro`;
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={rotuloDeCampo}>
        {rotulo}
      </label>
      <OTPField.Root
        id={id}
        length={tamanho}
        validationType="numeric"
        inputMode="numeric"
        autoComplete="one-time-code"
        onValueChange={(v) => onValueChange?.(v)}
        onValueComplete={(v) => aoCompletar?.(v)}
        aria-describedby={erro ? idErro : undefined}
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${tamanho}, minmax(0, 1fr))` }}
        {...resto}
      >
        {Array.from({ length: tamanho }, (_, i) => (
          <OTPField.Input
            key={i}
            // Só na tela do código, logo depois de a pessoa pedir o SMS: o próximo passo é digitar.
            // eslint-disable-next-line jsx-a11y/no-autofocus
            autoFocus={focoInicial && i === 0}
            aria-label={i === 0 ? undefined : `Dígito ${i + 1} de ${tamanho}`}
            aria-invalid={erro ? true : undefined}
            className={cn(
              'h-15 w-full min-w-0 rounded-ctl border border-solid border-border-strong bg-surface text-center font-display text-[34px] font-extrabold text-text tabular-nums caret-accent-ink',
              'focus:border-2 focus:border-accent focus:outline-none focus-visible:outline-none',
              'disabled:text-text-disabled aria-invalid:border-danger',
            )}
          />
        ))}
      </OTPField.Root>
      {erro ? (
        <span id={idErro} role="alert" className="text-caption font-semibold text-danger">
          {erro}
        </span>
      ) : null}
    </div>
  );
}
