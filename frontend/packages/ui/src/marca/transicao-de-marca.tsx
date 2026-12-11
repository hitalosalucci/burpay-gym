'use client';

import { useEffect, type CSSProperties } from 'react';
import { transicaoDaMarca, type Marca } from '@burpay/contracts';
import { calcularPalco } from '@burpay/tokens';
import { cn } from '../cn';
import { LogoAnimada } from './logo-animada';
import { TRANSICAO_MS, TRANSICAO_TEXTO_MS } from './tempo';

export interface TransicaoDeMarcaProps {
  marca: Marca;
  /** "CHECK-IN FEITO". */
  titulo: string;
  /** "Hoje, 18:00 · Coach Yasmin". */
  detalhe?: string;
  /** Some sozinha depois do voo e do texto; um toque segue antes. */
  aoTerminar: () => void;
  /** Com "reduzir movimento": só o texto, com fade. */
  semMovimento?: boolean;
  /** Ocupa a tela inteira (app) ou o contêiner (prévia do painel). */
  modo?: 'tela' | 'previa';
  className?: string;
}

/**
 * Comemoração curta depois de entrar, do check-in ou de salvar um resultado (ADR 0023). É uma
 * sobreposição, não troca de rota: o ADR 0010 continua valendo para as rotas.
 */
export function TransicaoDeMarca({
  marca,
  titulo,
  detalhe,
  aoTerminar,
  semMovimento = false,
  modo = 'tela',
  className,
}: TransicaoDeMarcaProps) {
  const t = transicaoDaMarca(marca);
  const simbolo = marca.logos?.simbolo;
  const estilo =
    semMovimento || !simbolo
      ? 'so-texto'
      : t.estilo === 'simbolo-voando' && !marca.camadasSimbolo
        ? 'so-texto'
        : t.estilo === 'foto' && !t.foto
          ? 'so-texto'
          : t.estilo;
  const duracao = (estilo === 'so-texto' ? 300 : TRANSICAO_MS) + TRANSICAO_TEXTO_MS;

  useEffect(() => {
    const id = setTimeout(aoTerminar, duracao);
    return () => clearTimeout(id);
  }, [aoTerminar, duracao]);

  return (
    <button
      type="button"
      onClick={aoTerminar}
      aria-label={`${titulo}${detalhe ? `. ${detalhe}` : ''}. Toque para continuar.`}
      className={cn(
        'marca-palco @container z-[80] flex cursor-pointer flex-col items-center justify-center gap-6 border-0 p-6 text-center',
        modo === 'tela' ? 'fixed inset-0' : 'absolute inset-0',
        className,
      )}
      style={
        {
          ...calcularPalco(marca.corPrincipal),
          '--atraso-texto': estilo === 'so-texto' ? '150ms' : `${TRANSICAO_MS}ms`,
        } as CSSProperties
      }
    >
      {estilo === 'foto' && t.foto ? (
        <span aria-hidden className="marca-camada">
          <img className="marca-fundo marca-foto-zoom" data-tipo="foto" src={t.foto} alt="" />
          <span className="marca-camada marca-veu" />
        </span>
      ) : null}
      {estilo === 'simbolo-voando' ? (
        <span
          aria-hidden
          className="marca-brilho-transicao absolute top-1/2 left-1/2 -mt-[45cqw] -ml-[60cqw] size-[120cqw] rounded-full bg-[radial-gradient(circle,color-mix(in_srgb,var(--marca-brasa)_55%,transparent)_0%,transparent_65%)]"
        />
      ) : null}
      {estilo !== 'so-texto' && simbolo ? (
        <LogoAnimada
          camadas={marca.camadasSimbolo}
          src={simbolo}
          alt=""
          animacao={estilo === 'foto' ? 'batida' : 'voo'}
          className={estilo === 'foto' ? 'w-[min(60cqw,220px)]' : 'w-[min(80cqw,310px)]'}
        />
      ) : null}
      <span className="marca-entra-texto relative flex flex-col gap-1.5">
        <span className="font-display text-[34px] leading-none font-extrabold tracking-[1px] uppercase">
          {titulo}
        </span>
        {detalhe ? <span className="text-[15px] opacity-80">{detalhe}</span> : null}
      </span>
    </button>
  );
}
