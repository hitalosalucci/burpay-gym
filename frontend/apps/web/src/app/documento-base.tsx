import type { CSSProperties, ReactNode } from 'react';
import type { Academia, Sessao, Tema } from '@burpay/contracts';
import { calcularMarca, MARCA_PLATAFORMA } from '@burpay/tokens';
import { ProvedorDaMarca, ToastProvider } from '@burpay/ui';
import { BarraDevSobDemanda } from '@/dev/barra-dev-sob-demanda';
import { BannerDeInstalacao } from '@/features/instalacao/banner-de-instalacao';
import { GestoDeVoltar } from '@/lib/gesto-de-voltar';
import { ProvedorPwa } from '@/lib/pwa/atualizacao';
import { ProvedorAcademia, ProvedorSessao } from '@/lib/academia/contexto';
import { AcademiaViva } from './academia-viva';
import { barlow, barlowCondensed } from './fontes';
import { Provedores } from './provedores';
import '@/styles/global.css';

/** Barra de desenvolvimento: com NEXT_PUBLIC_BARRA_DEV=1 e, sem a variável, na prévia da Vercel. */
function barraDevLigada(): boolean {
  const v = process.env.NEXT_PUBLIC_BARRA_DEV;
  return v === '1' || (v === undefined && !!process.env.NEXT_PUBLIC_VERCEL_ENV);
}

interface Props {
  /** Academia do endereço; sem academia = marca neutra da plataforma. */
  academia?: Academia | null;
  sessao: Sessao | null;
  /** Tema que o aluno escolheu neste aparelho; sem escolha, o da academia (ADR 0022). */
  temaEscolhido?: Tema | null;
  /** Escopo do cache persistido: "plataforma" ou "admin" fora das academias. */
  escopo?: string;
  children: ReactNode;
}

/**
 * <html> de cada root layout (ADR 0003): fontes, estilos globais, marca e tema já no HTML do
 * servidor (ADR 0006), provedores de dados e a barra de desenvolvimento.
 */
export function DocumentoBase({
  academia,
  sessao,
  temaEscolhido,
  escopo = 'plataforma',
  children,
}: Props) {
  const m = calcularMarca(
    academia ? { ...academia.marca, tema: temaEscolhido ?? academia.marca.tema } : MARCA_PLATAFORMA,
  );
  const conteudo = (
    <ProvedorSessao academia={academia?.endereco.slug ?? null} sessao={sessao}>
      <Provedores escopo={academia?.endereco.slug ?? escopo}>
        <ProvedorDaMarca marca={academia?.marca ?? null}>
          <ToastProvider>
            <ProvedorPwa>
              {academia ? <AcademiaViva /> : null}
              {academia ? <BannerDeInstalacao /> : null}
              {children}
              <GestoDeVoltar />
              {barraDevLigada() ? <BarraDevSobDemanda /> : null}
            </ProvedorPwa>
          </ToastProvider>
        </ProvedorDaMarca>
      </Provedores>
    </ProvedorSessao>
  );
  return (
    <html
      lang="pt-BR"
      data-theme={m.tema}
      data-corners={m.atributoCantos}
      data-plataforma={academia ? undefined : ''}
      style={m.variaveis as CSSProperties}
      className={`${barlow.variable} ${barlowCondensed.variable}`}
      suppressHydrationWarning
    >
      {/*
        Extensões do navegador (ColorZilla, Grammarly…) escrevem atributos no <body> antes do React.
        Vale só para os atributos do próprio <body>: os filhos continuam checados.
      */}
      <body suppressHydrationWarning>
        {academia ? <ProvedorAcademia academia={academia}>{conteudo}</ProvedorAcademia> : conteudo}
      </body>
    </html>
  );
}
