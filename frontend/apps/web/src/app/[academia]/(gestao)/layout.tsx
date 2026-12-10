import type { ReactNode } from 'react';
import { GuardaDeArea } from '@/componentes/guarda-de-area';

export default async function LayoutGestao({
  params,
  children,
}: {
  params: Promise<{ academia: string }>;
  children: ReactNode;
}) {
  return (
    <GuardaDeArea slug={(await params).academia} area="gestao">
      {children}
    </GuardaDeArea>
  );
}
