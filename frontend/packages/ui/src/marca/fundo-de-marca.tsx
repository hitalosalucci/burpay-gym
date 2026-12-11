'use client';

import type { CSSProperties, ReactNode } from 'react';
import {
  aberturaDaMarca,
  entradaDaMarca,
  TEXTURA_FOGO,
  TEXTURA_PEDRA,
  texturaDaMarca,
  type Marca,
} from '@burpay/contracts';
import { calcularAbertura, calcularPalco } from '@burpay/tokens';
import { cn } from '../cn';
import { usePalcoPausado, useQuantasBrasas } from './pausa';
import { gerarBrasas } from './tempo';

export type TipoDeFundo = 'abertura' | 'entrada' | 'login';

interface Camadas {
  /** Imagem de fundo (textura ou foto) e o tipo dela. */
  imagem: { url: string; tipo: 'textura' | 'foto' } | null;
  /** Cor ou gradiente quando não há imagem. */
  cor: string;
  fogo: 'desligado' | 'baixo' | 'alto';
  fogoParado: boolean;
  brasas: boolean;
}

/** O que cada tela de marca desenha, a partir da marca publicada ou do rascunho do painel. */
export function camadasDoFundo(marca: Marca, tipo: TipoDeFundo): Camadas {
  const url = (id: string) => texturaDaMarca(marca, id)?.url ?? null;
  const temFogo = url(TEXTURA_FOGO) !== null;
  if (tipo === 'abertura') {
    const a = aberturaDaMarca(marca);
    const imagem =
      a.fundo.tipo === 'textura'
        ? { url: url(a.fundo.textura) ?? '', tipo: 'textura' as const }
        : a.fundo.tipo === 'foto'
          ? { url: a.fundo.url, tipo: 'foto' as const }
          : null;
    return {
      imagem: imagem?.url ? imagem : null,
      cor: calcularAbertura(a.fundo, marca.corPrincipal).fundo,
      fogo: temFogo ? (a.fogo ?? 'desligado') : 'desligado',
      fogoParado: false,
      brasas: Boolean(a.brasas),
    };
  }
  const e = entradaDaMarca(marca);
  const textura = url(e.textura ?? TEXTURA_PEDRA);
  const imagem =
    e.fundo === 'foto' && e.foto
      ? { url: e.foto, tipo: 'foto' as const }
      : (e.fundo === 'fogo' || e.fundo === 'pedra') && textura
        ? { url: textura, tipo: 'textura' as const }
        : null;
  const comFogo = e.fundo === 'fogo' && temFogo;
  return {
    imagem,
    cor: 'var(--marca-noite)',
    fogo: comFogo ? 'baixo' : 'desligado',
    // No login nada se move enquanto a pessoa digita.
    fogoParado: tipo === 'login' || !e.fogoEmMovimento,
    brasas: false,
  };
}

/** A entrada usa o palco da marca (não lisa)? Sem isso, a tela fica como na plataforma. */
export const entradaComMarca = (marca: Marca) => entradaDaMarca(marca).fundo !== 'liso';

export interface FundoDeMarcaProps {
  marca: Marca;
  tipo: TipoDeFundo;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

/**
 * Fundo das telas de marca (ADR 0023): textura ou foto, calor, duas chamas em modo tela, véu e
 * brasas. Texto nunca fica direto sobre a chama: há sempre um véu por trás.
 */
export function FundoDeMarca({ marca, tipo, children, className, style }: FundoDeMarcaProps) {
  const c = camadasDoFundo(marca, tipo);
  const pausado = usePalcoPausado();
  const quantas = useQuantasBrasas();
  const fogo = texturaDaMarca(marca, TEXTURA_FOGO)?.url;
  return (
    <div
      data-tipo={tipo}
      data-fogo={c.fogo}
      data-fogo-parado={c.fogoParado ? '' : undefined}
      data-pausado={pausado ? '' : undefined}
      className={cn('marca-palco', className)}
      style={{ ...calcularPalco(marca.corPrincipal), background: c.cor, ...style } as CSSProperties}
    >
      <div aria-hidden className="marca-camada">
        {c.imagem ? (
          <img
            className={cn(
              'marca-fundo',
              c.imagem.tipo === 'foto' && tipo === 'abertura' && 'marca-foto-zoom',
            )}
            data-tipo={c.imagem.tipo}
            src={c.imagem.url}
            alt=""
            draggable={false}
          />
        ) : null}
        <div className="marca-camada marca-veu" />
        {c.fogo !== 'desligado' && fogo ? (
          <>
            <div className="marca-calor" />
            <img className="marca-chama marca-chama-b" src={fogo} alt="" draggable={false} />
            <img className="marca-chama marca-chama-a" src={fogo} alt="" draggable={false} />
          </>
        ) : null}
        {tipo === 'abertura' ? <div className="marca-halo" /> : null}
        {c.brasas
          ? gerarBrasas(quantas).map((b, i) => (
              <span
                key={i}
                className="marca-brasa"
                style={
                  {
                    '--x': b.x,
                    '--sobe': b.sobe,
                    '--desvio': b.desvio,
                    '--dur': b.dur,
                    '--atraso': b.atraso,
                    '--tam': b.tam,
                    '--cor':
                      b.cor === 'neon'
                        ? 'var(--marca-neon)'
                        : b.cor === 'clara'
                          ? 'color-mix(in srgb, var(--marca-fagulha) 70%, var(--marca-giz))'
                          : 'var(--marca-fagulha)',
                  } as CSSProperties
                }
              />
            ))
          : null}
      </div>
      {children}
    </div>
  );
}
