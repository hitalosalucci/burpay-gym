import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';
import { AberturaDoApp } from '@/features/abertura/abertura-do-app';
import { ComemoracaoDaMarca } from '@/features/agenda/comemoracao';
import { NavegacaoDoAluno } from '@/features/aluno/navegacao-do-aluno';

export default async function LayoutAluno({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  // A abertura do app fica nas áreas com sessão: no cadastro, as boas-vindas esperam o fim do fluxo.
  return (
    <>
      <GuardaDeArea slug={(await params).academia} area="aluno">
        {children}
        <NavegacaoDoAluno />
        <ComemoracaoDaMarca />
      </GuardaDeArea>
      <AberturaDoApp />
    </>
  );
}
