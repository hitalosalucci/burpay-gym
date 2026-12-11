import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { DocumentoBase } from '../documento-base';

export const metadata: Metadata = {
  title: 'Burpay Gym · Encontre seu box',
  description: 'Menos planilha, mais burpee.',
};

export const viewport: Viewport = {
  viewportFit: 'cover',
  width: 'device-width',
  initialScale: 1,
  interactiveWidget: 'resizes-content',
};

/** Root layout do domínio principal: busca do box, com a marca da plataforma. */
export default function LayoutPlataforma({ children }: { children: ReactNode }) {
  return (
    <DocumentoBase sessao={null} escopo="plataforma">
      {children}
    </DocumentoBase>
  );
}
