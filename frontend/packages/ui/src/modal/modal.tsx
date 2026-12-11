'use client';

import { AlertDialog } from '@base-ui/react/alert-dialog';
import type { ReactNode } from 'react';
import { Button } from '../button';
import { cn } from '../cn';

export interface ModalProps {
  aberto: boolean;
  /** Chamado ao confirmar; o modal fecha junto. Não fecha tocando fora: a confirmação é o objetivo. */
  aoConfirmar: () => void;
  titulo: ReactNode;
  /** Linha acima do título ("AVISO DA USINA · HOJE, 18:12"), com o selo da categoria. */
  sobretitulo?: ReactNode;
  /** Selo à esquerda do sobretítulo (quadrado colorido da categoria). */
  selo?: ReactNode;
  /** Classe da faixa colorida no topo (ex.: `bg-notice-general`). */
  faixa?: string;
  children: ReactNode;
  /** Texto do botão, que diz a ação ("LI E ENTENDI"). */
  confirmar: string;
  /** Linha de apoio abaixo do botão. */
  nota?: ReactNode;
}

/** Aviso com confirmação de leitura (AlertDialog do Base UI): só fecha pelo botão. */
export function Modal({
  aberto,
  aoConfirmar,
  titulo,
  sobretitulo,
  selo,
  faixa,
  children,
  confirmar,
  nota,
}: ModalProps) {
  return (
    <AlertDialog.Root open={aberto}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-40 bg-scrim transition-opacity duration-(--dur-media) data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <AlertDialog.Popup
          className={cn(
            'fixed inset-x-4 top-24 z-50 mx-auto flex max-h-[calc(100dvh-120px)] max-w-[480px] flex-col overflow-hidden rounded-card border border-solid border-border bg-surface text-text shadow-sheet outline-none',
            'transition-[transform,opacity] duration-(--dur-media) ease-saida data-ending-style:opacity-0 data-starting-style:scale-[.97] data-starting-style:opacity-0',
            'motion-reduce:data-starting-style:scale-100',
          )}
        >
          {faixa ? <div aria-hidden className={cn('h-2 shrink-0', faixa)} /> : null}
          <div className="flex flex-col gap-3.5 overflow-y-auto p-5">
            {sobretitulo ? (
              <span className="flex items-center gap-2 text-overline font-semibold tracking-[1px] text-text-muted uppercase">
                {selo}
                {sobretitulo}
              </span>
            ) : null}
            <AlertDialog.Title className="m-0 font-display text-[40px] leading-[.95] font-extrabold uppercase">
              {titulo}
            </AlertDialog.Title>
            <AlertDialog.Description
              render={<div />}
              className="flex flex-col gap-2.5 text-[15px] leading-normal"
            >
              {children}
            </AlertDialog.Description>
            <AlertDialog.Close render={<Button bloco />} onClick={aoConfirmar}>
              {confirmar}
            </AlertDialog.Close>
            {nota ? (
              <span className="text-center text-[12px] leading-[1.4] text-text-muted">{nota}</span>
            ) : null}
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
