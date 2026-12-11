'use client';

import type { ReactNode } from 'react';
import { animacaoDoLogo, type Marca } from '@burpay/contracts';
import { cn } from '../cn';
import { FundoDeMarca } from './fundo-de-marca';
import { LogoAnimada } from './logo-animada';

export interface AberturaDaAcademiaProps {
  /** Marca com `logos` (logo oficial). */
  marca: Marca;
  /** A abertura "assenta": a logo vai para o topo, parada, e o conteúdo entra por baixo. */
  assentada?: boolean;
  children?: ReactNode;
  /** Ocupa a tela inteira (app) ou o contêiner (prévia do painel). */
  modo?: 'tela' | 'previa';
  className?: string;
}

/**
 * Abertura com a logo oficial da academia (ADR 0023): pedra ou foto, fogo, brasas e a logo
 * batendo asas, com a frase e a barra embaixo. O tempo (quando sai) fica com quem monta.
 */
export function AberturaDaAcademia({
  marca,
  assentada = false,
  children,
  modo = 'tela',
  className,
}: AberturaDaAcademiaProps) {
  const oficial = marca.logos?.oficial;
  return (
    <FundoDeMarca
      marca={marca}
      tipo="abertura"
      className={cn(
        '@container flex flex-col',
        modo === 'tela' ? 'min-h-dvh' : 'h-full',
        className,
      )}
    >
      <div
        className={cn(
          'relative z-10 flex flex-col items-center px-6 text-center',
          assentada ? 'pt-[max(32px,env(safe-area-inset-top))]' : 'flex-1 pt-[26cqh]',
        )}
      >
        {oficial ? (
          <LogoAnimada
            camadas={marca.camadasAsas}
            src={oficial}
            alt={marca.nome}
            animacao={assentada ? 'parada' : animacaoDoLogo(marca)}
            className={cn(
              'transition-[width] duration-500 ease-saida motion-reduce:transition-none',
              assentada ? 'w-40' : 'w-[min(87cqw,360px)]',
            )}
          />
        ) : null}
        {!assentada && marca.frase ? (
          <p className="marca-entra-frase m-0 mt-5 font-display text-[17px] font-bold tracking-[6px] uppercase">
            {marca.frase}
          </p>
        ) : null}
        {!assentada ? (
          <p className="m-0 mt-2 text-[12px] tracking-[4px] uppercase opacity-70">{marca.cidade}</p>
        ) : null}
      </div>
      {children ? (
        <div className="relative z-10 flex flex-1 flex-col justify-end">{children}</div>
      ) : (
        <div className="relative z-10 flex justify-center pb-[max(40px,env(safe-area-inset-bottom))]">
          <span className="block h-[3px] w-[120px] overflow-hidden rounded-full bg-[color-mix(in_srgb,var(--marca-giz)_18%,transparent)]">
            <span className="marca-barra block h-full w-full bg-[var(--marca-brasa)]" />
          </span>
        </div>
      )}
    </FundoDeMarca>
  );
}
