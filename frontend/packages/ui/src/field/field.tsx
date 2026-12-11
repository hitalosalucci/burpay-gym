'use client';

import { Field as BaseField } from '@base-ui/react/field';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../cn';

/** Rótulo em overline, igual em todos os campos do Design System. */
export const rotuloDeCampo = 'text-overline font-semibold tracking-[1px] text-text-muted uppercase';

export const entrada =
  'h-[52px] w-full rounded-ctl border border-solid border-border-strong bg-surface px-3.5 font-body text-[16px] text-text placeholder:text-text-disabled focus:outline-2 focus:outline-offset-0 focus:outline-accent-ink focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent-ink disabled:text-text-disabled aria-invalid:border-danger data-invalid:border-danger';

export interface FieldProps extends Omit<ComponentProps<'input'>, 'className'> {
  /** Sempre visível. O placeholder serve só como exemplo de formato. */
  rotulo: string;
  /** Ajuda abaixo do campo. */
  ajuda?: ReactNode;
  /** Erro que diz o que fazer ("Falta 1 número no CPF."). Liga `aria-invalid`. */
  erro?: string;
  className?: string;
}

/** Campo de texto: rótulo em overline, campo de 52 px, ajuda ou erro abaixo. */
export function Field({ rotulo, ajuda, erro, className, ...entradaProps }: FieldProps) {
  return (
    <BaseField.Root invalid={Boolean(erro)} className={cn('flex flex-col gap-1.5', className)}>
      <BaseField.Label className={rotuloDeCampo}>{rotulo}</BaseField.Label>
      <BaseField.Control className={entrada} {...entradaProps} />
      {erro ? (
        <BaseField.Error match className="text-caption font-semibold text-danger">
          {erro}
        </BaseField.Error>
      ) : ajuda ? (
        <BaseField.Description className="text-caption text-text-muted">
          {ajuda}
        </BaseField.Description>
      ) : null}
    </BaseField.Root>
  );
}

export interface TextAreaFieldProps extends Omit<ComponentProps<'textarea'>, 'className'> {
  rotulo: ReactNode;
  ajuda?: ReactNode;
  erro?: string;
  className?: string;
}

/** Texto longo: mesmo rótulo e borda do Field, altura pelas linhas. */
export function TextAreaField({ rotulo, ajuda, erro, className, ...props }: TextAreaFieldProps) {
  return (
    <BaseField.Root invalid={Boolean(erro)} className={cn('flex flex-col gap-1.5', className)}>
      <BaseField.Label className="text-[15px] leading-[1.35] font-semibold text-text">
        {rotulo}
      </BaseField.Label>
      <BaseField.Control
        render={<textarea rows={3} {...props} />}
        className={cn(entrada, 'h-auto min-h-[88px] resize-y py-3 leading-[1.45]')}
      />
      {erro ? (
        <BaseField.Error match className="text-caption font-semibold text-danger">
          {erro}
        </BaseField.Error>
      ) : ajuda ? (
        <BaseField.Description className="text-caption text-text-muted">
          {ajuda}
        </BaseField.Description>
      ) : null}
    </BaseField.Root>
  );
}
