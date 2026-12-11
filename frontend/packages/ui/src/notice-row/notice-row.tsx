'use client';

import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';
import type { CategoriaAviso } from '@burpay/contracts';
import type { ReactNode } from 'react';
import { cn } from '../cn';
import { CATEGORIAS_DE_AVISO } from './categorias';

/** Quadrado colorido da categoria, com o ícone escuro por cima. */
export function SeloDeAviso({
  categoria,
  tamanho = 32,
  className,
}: {
  categoria: CategoriaAviso;
  tamanho?: number;
  className?: string;
}) {
  const c = CATEGORIAS_DE_AVISO[categoria];
  const Icone = c.icone;
  return (
    <span
      aria-hidden
      className={cn(
        'flex shrink-0 items-center justify-center rounded-[calc(var(--r-card)/2)] text-on-notice',
        c.fundo,
        className,
      )}
      style={{ width: tamanho, height: tamanho }}
    >
      <Icone tamanho={Math.round(tamanho / 2)} />
    </span>
  );
}

export interface NoticeRowProps extends Omit<useRender.ComponentProps<'div'>, 'title'> {
  categoria: CategoriaAviso;
  titulo: ReactNode;
  /** Data ou valor ("sáb 19/12, 9h", "R$ 189,90"). */
  contexto?: ReactNode;
  /** Aviso ainda não lido: ponto da marca à direita. */
  novo?: boolean;
}

/**
 * Linha de aviso com o quadrado da categoria. O toque abre o destino do aviso: passe o link do app
 * em `render` (`render={<LinkAcademia href="…" />}`).
 */
export function NoticeRow({
  categoria,
  titulo,
  contexto,
  novo,
  render,
  className,
  ...resto
}: NoticeRowProps) {
  return useRender({
    defaultTagName: 'div',
    render,
    props: mergeProps<'div'>(
      {
        className: cn(
          'flex min-h-13 items-center gap-3 rounded-card border border-solid border-border bg-surface px-3 py-2.5 text-text no-underline',
          className,
        ),
        children: (
          <>
            <SeloDeAviso categoria={categoria} />
            <span className="flex-1 text-[14px] leading-[1.3]">
              <strong className="font-semibold">{titulo}</strong>
              {contexto ? <> · {contexto}</> : null}
              <span className="sr-only">{`, ${CATEGORIAS_DE_AVISO[categoria].rotulo.toLowerCase()}`}</span>
            </span>
            {novo ? (
              <span className="flex items-center">
                <span aria-hidden className="size-2 rounded-full bg-accent" />
                <span className="sr-only">, novo</span>
              </span>
            ) : null}
          </>
        ),
      },
      resto,
    ),
  });
}
