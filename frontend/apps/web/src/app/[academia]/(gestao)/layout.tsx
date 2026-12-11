import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';
import { AberturaDoApp } from '@/features/abertura/abertura-do-app';

export default async function LayoutGestao({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  // A abertura do app fica nas áreas com sessão: no cadastro, as boas-vindas esperam o fim do fluxo.
  return (
    <>
      <GuardaDeArea slug={(await params).academia} area="gestao">
        {children}
      </GuardaDeArea>
      <AberturaDoApp />
    </>
  );
}
