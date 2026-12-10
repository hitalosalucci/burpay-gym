import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';

export default async function LayoutAluno({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  return (
    <GuardaDeArea slug={(await params).academia} area="aluno">
      {children}
    </GuardaDeArea>
  );
}
