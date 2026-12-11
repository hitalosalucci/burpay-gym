import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';
import { AberturaDoApp } from '@/features/abertura/abertura-do-app';
import { NavegacaoDaEquipe } from '@/features/equipe/casca';

export default async function LayoutEquipe({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  // A abertura do app fica nas áreas com sessão: no cadastro, as boas-vindas esperam o fim do fluxo.
  return (
    <>
      <GuardaDeArea slug={(await params).academia} area="equipe">
        {children}
        <NavegacaoDaEquipe />
      </GuardaDeArea>
      <AberturaDoApp />
    </>
  );
}
