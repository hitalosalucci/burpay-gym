'use client';

import { Tabs as BaseTabs } from '@base-ui/react/tabs';
import type { ReactNode } from 'react';
import { cn } from '../cn';

export interface Aba<V extends string> {
  valor: V;
  rotulo: string;
  conteudo: ReactNode;
}

export interface TabsProps<V extends string> {
  abas: readonly Aba<V>[];
  valor?: V;
  padrao?: V;
  aoMudar?: (valor: V) => void;
  className?: string;
}

/** Abas internas de uma tela (ex.: Recordes por movimento). */
export function Tabs<V extends string>({ abas, valor, padrao, aoMudar, className }: TabsProps<V>) {
  return (
    <BaseTabs.Root
      value={valor}
      defaultValue={padrao ?? abas[0]?.valor}
      onValueChange={(v) => aoMudar?.(v as V)}
      className={cn('flex flex-col gap-3', className)}
    >
      <BaseTabs.List className="relative flex gap-1 overflow-x-auto border-b border-solid border-border [scrollbar-width:none]">
        {abas.map((a) => (
          <BaseTabs.Tab
            key={a.valor}
            value={a.valor}
            className="h-11 shrink-0 cursor-pointer border-0 bg-transparent px-3 font-body text-body-strong text-text-muted data-active:text-text"
          >
            {a.rotulo}
          </BaseTabs.Tab>
        ))}
        <BaseTabs.Indicator className="absolute bottom-0 left-(--active-tab-left) h-0.5 w-(--active-tab-width) bg-text transition-[left,width] duration-(--dur-media) ease-saida motion-reduce:transition-none" />
      </BaseTabs.List>
      {abas.map((a) => (
        <BaseTabs.Panel key={a.valor} value={a.valor} className="outline-none">
          {a.conteudo}
        </BaseTabs.Panel>
      ))}
    </BaseTabs.Root>
  );
}
