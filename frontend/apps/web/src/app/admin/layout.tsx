import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { DocumentoBase } from '../documento-base';

export const metadata: Metadata = { title: 'Burpay Gym · Super-admin' };
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

/** Root layout do super-admin, com a marca da plataforma. */
export default async function LayoutAdmin({ children }: { children: ReactNode }) {
  const sessao = await sessaoDoServidor(null);
  return (
    <DocumentoBase sessao={sessao} escopo="admin">
      {children}
    </DocumentoBase>
  );
}
