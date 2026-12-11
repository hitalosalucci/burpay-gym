import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { preload } from 'react-dom';
import { cookies } from 'next/headers';
import { notFound } from 'next/navigation';
import { aberturaDaMarca, texturaDaMarca, TEXTURA_FOGO, type Marca } from '@burpay/contracts';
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
    icons: academia.marca.icones
      ? {
          // Ícones prontos da academia (ADR 0023), sem recorte nem redimensionamento.
          icon: [
            { url: academia.marca.icones.favicon32, sizes: '32x32', type: 'image/png' },
            { url: academia.marca.icones.favicon, sizes: 'any' },
          ],
          apple: rotaDaAcademia(academia.endereco, '/icons/apple'),
        }
      : {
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
  preloadDaAbertura(academia.marca);
  return (
    <DocumentoBase academia={academia} sessao={sessao} temaEscolhido={tema}>
      {children}
    </DocumentoBase>
  );
}

/**
 * Imagens da abertura com a logo oficial (ADR 0023): o navegador já busca enquanto o app monta,
 * para a fênix e o fogo não chegarem depois da animação.
 */
function preloadDaAbertura(marca: Marca) {
  const a = aberturaDaMarca(marca);
  if (a.logo.tipo !== 'oficial' || !marca.logos) return;
  const urls = [
    ...(marca.camadasAsas
      ? [marca.camadasAsas.asaEsquerda, marca.camadasAsas.asaDireita, marca.camadasAsas.corpo]
      : [marca.logos.oficial]),
    a.fundo.tipo === 'textura' ? texturaDaMarca(marca, a.fundo.textura)?.url : undefined,
    a.fogo && a.fogo !== 'desligado' ? texturaDaMarca(marca, TEXTURA_FOGO)?.url : undefined,
  ];
  for (const url of urls) if (url) preload(url, { as: 'image', fetchPriority: 'high' });
}
