import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';

export default async function LayoutEquipe({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  return (
    <GuardaDeArea slug={(await params).academia} area="equipe">
      {children}
    </GuardaDeArea>
  );
}
