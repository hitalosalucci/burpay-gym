import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { calcularMarca } from '@burpay/tokens';
import { academiaDoServidor } from '@/data/academias/academias.servidor';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';
import { lerTemaEscolhido, NOME_COOKIE_TEMA } from '@/lib/academia/tema';
import { rotaDaAcademia } from '@/lib/endereco/endereco';
import { DocumentoBase } from '../documento-base';

type Props = { params: Promise<{ academia: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const academia = await academiaDoServidor((await params).academia);
  if (!academia) return {};
  return {
    title: academia.marca.nome,
    description: academia.marca.frase,
    applicationName: academia.marca.nomeCurto,
    manifest: rotaDaAcademia(academia.endereco, '/manifest.webmanifest'),
    icons: {
      icon: rotaDaAcademia(academia.endereco, '/icons/192'),
      apple: rotaDaAcademia(academia.endereco, '/icons/apple'),
    },
    appleWebApp: {
      capable: true,
      title: academia.marca.nomeCurto,
      statusBarStyle: academia.marca.tema === 'escuro' ? 'black-translucent' : 'default',
    },
  };
}

export async function generateViewport({ params }: Props): Promise<Viewport> {
  const academia = await academiaDoServidor((await params).academia);
  return {
    width: 'device-width',
    initialScale: 1,
    viewportFit: 'cover',
    // Android: a tela encolhe com o teclado, e o botão fixo embaixo fica acima dele.
    interactiveWidget: 'resizes-content',
    themeColor: academia ? calcularMarca(academia.marca).cores.accent : undefined,
  };
}

/** Root layout da academia: <html> com marca, tema e cantos já no HTML do servidor (ADR 0006). */
export default async function LayoutAcademia({
  params,
  children,
}: Props & { children: ReactNode }) {
  const { academia: slug } = await params;
  // Academia e cookies em paralelo; a sessão depende do id da academia.
  const [academia, cookiesDoPedido] = await Promise.all([academiaDoServidor(slug), cookies()]);
  if (!academia) notFound();
  const sessao = await sessaoDoServidor(academia.id);
  const tema = lerTemaEscolhido(cookiesDoPedido.get(NOME_COOKIE_TEMA)?.value);
  return (
    <DocumentoBase academia={academia} sessao={sessao} temaEscolhido={tema}>
      {children}
    </DocumentoBase>
  );
}
