import type { CSSProperties } from 'react';
import { cn } from '../cn';

const TAMANHOS = {
  /** Linha de resultado da busca. */
  pequeno: 'size-10 text-[18px]',
  /** Cabeçalho das telas de acesso. */
  medio: 'size-11 text-[18px] rounded-ctl',
  /** Abertura do app. */
  grande: 'size-28 text-[60px] tracking-[-1px] rounded-card',
} as const;

export interface BrandMarkProps {
  /** Sigla da academia ("UB"). */
  sigla: string;
  tamanho?: keyof typeof TAMANHOS;
  /** Cores invertidas, sobre a cor da marca (abertura). */
  invertido?: boolean;
  /**
   * Variáveis de outra academia (`calcularMarca(marca).variaveis`), para mostrar a sigla de cada
   * academia na busca da plataforma. Sem elas, usa a marca da página.
   */
  variaveis?: Record<string, string>;
  className?: string;
}

/** Símbolo da academia: a sigla na cor da marca. Decorativo; o nome vem escrito ao lado. */
export function BrandMark({
  sigla,
  tamanho = 'pequeno',
  invertido,
  variaveis,
  className,
}: BrandMarkProps) {
  return (
    <span
      aria-hidden
      style={variaveis as CSSProperties | undefined}
      className={cn(
        'flex shrink-0 items-center justify-center font-display leading-none font-extrabold',
        invertido ? 'bg-on-accent text-accent' : 'bg-accent text-on-accent',
        TAMANHOS[tamanho],
        className,
      )}
    >
      {sigla}
    </span>
  );
}
