'use client';

import { Toast } from '@base-ui/react/toast';
import { useMemo, type CSSProperties, type ReactNode } from 'react';
import { cn } from '../cn';
import { Alerta, CheckCirculo } from '../icones';

type Tom = 'sucesso' | 'erro' | 'neutro';

export interface MostrarToast {
  texto: ReactNode;
  /** Ação curta, como "Desfazer". */
  acao?: { rotulo: string; aoClicar: () => void };
  /** Em ms. Padrão 5 s; com ação, a barra mostra o tempo que resta. */
  duracao?: number;
  tom?: Tom;
}

/** Gerenciador único, para chamar de qualquer lugar do app. */
const gerenciador = Toast.createToastManager();
/** Um toast por vez: o novo fecha o anterior (o escondido pelo limite continuaria focável). */
let ultimo: string | null = null;

/**
 * Provedor dos toasts. Fica uma vez no layout. `distanciaDoFundo` deixa o toast acima da barra
 * inferior (72 px + respiro).
 */
export function ToastProvider({
  children,
  distanciaDoFundo = 86,
}: {
  children: ReactNode;
  distanciaDoFundo?: number;
}) {
  return (
    <Toast.Provider toastManager={gerenciador}>
      {children}
      <Toast.Portal>
        <Toast.Viewport
          className="fixed inset-x-4 z-50 mx-auto max-w-[480px] outline-none"
          style={{ bottom: `calc(${distanciaDoFundo}px + env(safe-area-inset-bottom, 0px))` }}
        >
          <ListaDeToasts />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}

function ListaDeToasts() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((t) => {
    const tom = (t.data as { tom?: Tom } | undefined)?.tom ?? 'sucesso';
    const Icone = tom === 'erro' ? Alerta : CheckCirculo;
    const duracao = t.timeout ?? 5000;
    return (
      <Toast.Root
        key={t.id}
        toast={t}
        className={cn(
          'absolute inset-x-0 bottom-0 overflow-hidden rounded-card bg-text text-bg shadow-sheet select-none',
          '[transform:translateY(var(--toast-swipe-movement-y,0px))] transition-[transform,opacity] duration-(--dur-media) ease-saida',
          'data-ending-style:opacity-0 data-starting-style:[transform:translateY(16px)] data-starting-style:opacity-0',
          'motion-reduce:data-starting-style:[transform:none]',
        )}
      >
        <Toast.Content className="flex items-center gap-2.5 py-1.5 pr-2 pl-3.5">
          <Icone tamanho={20} espessura={2.5} className={tom === 'erro' ? 'text-danger' : ''} />
          <Toast.Title className="m-0 flex-1 py-1.5 text-[14px] font-semibold" />
          {t.actionProps ? (
            <Toast.Action className="min-h-11 cursor-pointer border-0 bg-transparent px-1.5 font-body text-[13px] font-bold text-bg underline" />
          ) : null}
        </Toast.Content>
        {t.actionProps && duracao > 0 ? (
          <span
            aria-hidden
            className="absolute inset-x-0 bottom-0 block h-[3px] origin-left animate-contagem bg-bg opacity-40"
            style={{ '--duracao': `${duracao}ms` } as CSSProperties}
          />
        ) : null}
      </Toast.Root>
    );
  });
}

/** Mostra um toast. Use com ação "Desfazer" depois de cancelar algo. */
export function useToast() {
  return useMemo(
    () => ({
      mostrar({ texto, acao, duracao = 5000, tom = 'sucesso' }: MostrarToast) {
        if (ultimo) gerenciador.close(ultimo);
        const id = gerenciador.add({
          title: texto,
          timeout: duracao,
          data: { tom },
          actionProps: acao
            ? {
                children: acao.rotulo,
                onClick: () => {
                  gerenciador.close(id);
                  acao.aoClicar();
                },
              }
            : undefined,
        });
        ultimo = id;
        return id;
      },
      fechar(id: string) {
        gerenciador.close(id);
      },
    }),
    [],
  );
}
