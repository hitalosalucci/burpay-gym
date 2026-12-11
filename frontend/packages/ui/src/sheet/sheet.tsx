'use client';

import { Drawer } from '@base-ui/react/drawer';
import type { ReactElement, ReactNode } from 'react';
import { IconButton } from '../button';
import { cn } from '../cn';
import { Fechar } from '../icones';

export interface SheetProps {
  aberta?: boolean;
  aoMudar?: (aberta: boolean) => void;
  /** Elemento que abre a folha (uso sem estado controlado). */
  gatilho?: ReactElement;
  /** Título visível, em caixa alta. */
  titulo?: ReactNode;
  /** Nome acessível quando não há título visível ("Aula das 18:00"). */
  rotulo?: string;
  /** Uma frase com a consequência. */
  descricao?: ReactNode;
  children?: ReactNode;
  /** No máximo duas ações, no rodapé. */
  acoes?: ReactNode;
  /** Mostra o X de fechar. Padrão: sim. */
  comFechar?: boolean;
  className?: string;
}

/** Painel visual da folha. Usado pela `Sheet` e, sozinho, em vitrines estáticas. */
export function PainelDeFolha({
  className,
  children,
  ...resto
}: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3.5 rounded-t-card border-t border-solid border-border bg-surface px-4.5 pt-2.5 pb-[calc(24px+env(safe-area-inset-bottom,0px))] text-text shadow-sheet',
        className,
      )}
      {...resto}
    >
      {children}
    </div>
  );
}

export function AlcaDeFolha() {
  return <span aria-hidden className="h-1 w-10 self-center rounded-[2px] bg-border-strong" />;
}

export const tituloDeFolha = 'm-0 font-display text-[30px] leading-none font-extrabold uppercase';

/**
 * Folha que sobe de baixo para decisões curtas (entrar na fila, confirmar, pagar).
 * Arrastar para baixo fecha (Drawer do Base UI, ADR 0008). Única peça com sombra.
 */
export function Sheet({
  aberta,
  aoMudar,
  gatilho,
  titulo,
  rotulo,
  descricao,
  children,
  acoes,
  comFechar = true,
  className,
}: SheetProps) {
  return (
    <Drawer.Root open={aberta} onOpenChange={(v) => aoMudar?.(v)}>
      {gatilho ? <Drawer.Trigger render={gatilho} /> : null}
      <Drawer.Portal>
        <Drawer.Backdrop
          className={cn(
            'fixed inset-0 z-40 min-h-dvh bg-scrim opacity-[calc(1-var(--drawer-swipe-progress,0))]',
            'transition-opacity duration-(--dur-lenta) ease-saida data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0',
          )}
        />
        <Drawer.Viewport className="fixed inset-0 z-40 flex items-end justify-center">
          <Drawer.Popup
            aria-label={titulo ? undefined : rotulo}
            className={cn(
              'w-full max-w-[640px] outline-none',
              '[transform:translateY(var(--drawer-swipe-movement-y,0px))] transition-[transform,opacity] duration-(--dur-lenta) ease-saida',
              'data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)] data-swiping:select-none',
              // movimento reduzido: só opacidade (ADR 0010)
              'motion-reduce:data-ending-style:[transform:none] motion-reduce:data-ending-style:opacity-0 motion-reduce:data-starting-style:[transform:none] motion-reduce:data-starting-style:opacity-0',
            )}
          >
            <PainelDeFolha
              className={cn('max-h-[92dvh] overflow-y-auto overscroll-contain', className)}
            >
              <div className="relative flex h-9 items-center justify-center">
                <AlcaDeFolha />
                {comFechar ? (
                  <Drawer.Close
                    render={<IconButton rotulo="Fechar" variante="limpo" />}
                    className="absolute -top-1 right-[-10px]"
                  >
                    <Fechar tamanho={20} />
                  </Drawer.Close>
                ) : null}
              </div>
              <Drawer.Content className="flex flex-col gap-3.5">
                {titulo ? <Drawer.Title className={tituloDeFolha}>{titulo}</Drawer.Title> : null}
                {descricao ? (
                  <Drawer.Description className="m-0 text-[14px] leading-[1.4] text-text-muted">
                    {descricao}
                  </Drawer.Description>
                ) : null}
                {children}
                {acoes ? <div className="flex flex-col gap-2">{acoes}</div> : null}
              </Drawer.Content>
            </PainelDeFolha>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

/** Botão que fecha a folha, com o visual que for passado em `render`. */
export const FecharFolha = Drawer.Close;
