'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import { cva, type VariantProps } from 'class-variance-authority';
import type { ReactNode } from 'react';
import { cn } from '../cn';
import { Reticencias } from '../icones';

/**
 * Classes do botão, para quem precisa do visual num link (ex.: `<LinkAcademia className={botao(...)}>`).
 * Prefira `<Button render={<LinkAcademia href="…" />}>`, que já aplica tudo.
 */
export const botao = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-ctl border-0 no-underline transition-colors duration-(--dur-rapida) select-none disabled:cursor-not-allowed aria-disabled:cursor-not-allowed',
  {
    variants: {
      variante: {
        /** A ação principal da tela. Um por tela. */
        primario:
          'h-14 bg-accent px-5.5 font-display text-[22px] font-bold tracking-[.5px] text-on-accent uppercase disabled:bg-surface-raised disabled:text-text-disabled aria-disabled:bg-surface-raised aria-disabled:text-text-disabled',
        /** Alternativa ao lado do primário. */
        secundario:
          'h-12 border border-solid border-border-strong bg-transparent px-4 font-body text-[16px] font-semibold text-text disabled:text-text-disabled',
        /** Link de ação dentro de cards ("Ver outros horários"). */
        fantasma:
          'h-11 bg-transparent px-2 font-body text-[15px] font-semibold text-accent-ink disabled:text-text-disabled',
        /** Só para desfazer (cancelar check-in). Nunca vermelho sólido. */
        perigo:
          'h-12 bg-transparent px-4 font-body text-[15px] font-semibold text-danger disabled:text-text-disabled',
      },
      tamanho: {
        normal: '',
        /** 44 px, dentro de listas. */
        pequeno: 'h-11 px-3.5',
      },
      bloco: { true: 'w-full', false: '' },
      contorno: { true: '', false: '' },
    },
    compoundVariants: [
      { variante: 'primario', tamanho: 'pequeno', className: 'text-[17px]' },
      { variante: 'perigo', contorno: true, className: 'border border-solid border-danger' },
    ],
    defaultVariants: { variante: 'primario', tamanho: 'normal', bloco: false, contorno: false },
  },
);

export interface ButtonProps
  extends Omit<useRender.ComponentProps<'button'>, 'className'>, VariantProps<typeof botao> {
  className?: string;
  /** Ícone à esquerda do texto. */
  icone?: ReactNode;
  /** Mostra que a ação está em andamento e impede outro toque. */
  carregando?: boolean;
}

/** Botão de ação do Design System. Com `render`, vira link mantendo o visual. */
export function Button({
  render,
  variante,
  tamanho,
  bloco,
  contorno,
  className,
  icone,
  carregando = false,
  disabled,
  children,
  ...resto
}: ButtonProps) {
  const ehBotao = !render;
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        className: cn(botao({ variante, tamanho, bloco, contorno }), className),
        ...(ehBotao
          ? { type: 'button', disabled: disabled || carregando }
          : disabled
            ? { 'aria-disabled': true }
            : {}),
        ...(carregando ? { 'aria-busy': true } : {}),
        children: (
          <>
            {carregando ? <Reticencias className="animate-pulse" /> : icone}
            {children}
          </>
        ),
      },
      resto,
    ),
  });
}

export const botaoIcone = cva(
  'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-ctl text-text disabled:cursor-not-allowed disabled:text-text-disabled',
  {
    variants: {
      variante: {
        contorno: 'border border-solid border-border bg-transparent',
        superficie: 'border border-solid border-border bg-surface',
        limpo: 'border-0 bg-transparent text-text-muted',
      },
    },
    defaultVariants: { variante: 'contorno' },
  },
);

export interface IconButtonProps
  extends
    Omit<useRender.ComponentProps<'button'>, 'className' | 'aria-label'>,
    VariantProps<typeof botaoIcone> {
  className?: string;
  /** Nome acessível. Obrigatório: o botão só tem ícone. */
  rotulo: string;
}

/** Botão quadrado de 44 px só com ícone (voltar, fechar, ver o mês). */
export function IconButton({ render, variante, className, rotulo, ...resto }: IconButtonProps) {
  return useRender({
    defaultTagName: 'button',
    render,
    props: mergeProps<'button'>(
      {
        className: cn(botaoIcone({ variante }), className),
        'aria-label': rotulo,
        ...(render ? {} : { type: 'button' }),
      },
      resto,
    ),
  });
}
