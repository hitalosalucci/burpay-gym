import type { CSSProperties } from 'react';
import type { AnimacaoDaAbertura } from '@burpay/contracts';
import { cn } from '../cn';

export interface AnimacaoFitnessProps {
  tipo: AnimacaoDaAbertura;
  /** Tempo de uma volta completa, em ms (o mesmo da abertura). */
  duracaoMs?: number;
  className?: string;
}

/** Atrasos em fração da duração, para escalonar peças (anilhas, brasas). */
const atraso = (fracao: number): CSSProperties => ({
  animationDelay: `calc(var(--abertura-duracao) * ${fracao})`,
});

/**
 * Animação de carregamento da abertura, em traço na cor da tinta (`currentColor`).
 * Só CSS: as peças partem do vazio e chegam ao desenho final, que é o que fica com
 * "reduzir movimento" ligado. Decorativa: a tela diz em texto o que está acontecendo.
 */
export function AnimacaoFitness({ tipo, duracaoMs = 1800, className }: AnimacaoFitnessProps) {
  if (tipo === 'nenhuma') return null;
  const estilo = { '--abertura-duracao': `${duracaoMs}ms` } as CSSProperties;
  const comum = cn('block overflow-visible', className);
  const traco = {
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 4,
    strokeLinecap: 'square',
    strokeLinejoin: 'miter',
  } as const;

  switch (tipo) {
    case 'chama':
      return (
        <svg
          aria-hidden
          data-animacao="chama"
          viewBox="0 0 120 72"
          className={comum}
          style={estilo}
        >
          <line x1="20" y1="70" x2="100" y2="70" {...traco} />
          <g className="origin-[60px_70px] animate-chama-subir motion-reduce:animate-none">
            <g className="origin-[60px_70px] animate-chama-tremer motion-reduce:animate-none">
              <path
                d="M60 8c4 14 18 18 18 38a18 18 0 0 1-36 0c0-8 4-14 8-18 1 8 6 12 10 12 0-12-4-22 0-32z"
                fill="currentColor"
              />
            </g>
          </g>
          {[0.15, 0.45, 0.75].map((f, i) => (
            <rect
              key={f}
              x={44 + i * 14}
              y={52}
              width={4}
              height={4}
              fill="currentColor"
              className="animate-brasa opacity-0 motion-reduce:hidden"
              style={atraso(f)}
            />
          ))}
        </svg>
      );
    case 'anilhas':
      return (
        <svg
          aria-hidden
          data-animacao="anilhas"
          viewBox="0 0 160 72"
          className={comum}
          style={estilo}
        >
          <line x1="4" y1="36" x2="156" y2="36" {...traco} />
          {[
            { x: 34, h: 56, f: 0 },
            { x: 26, h: 44, f: 0.22 },
            { x: 18, h: 32, f: 0.44 },
          ].map((p) => (
            <g key={p.x}>
              <rect
                x={p.x - 3}
                y={36 - p.h / 2}
                width={7}
                height={p.h}
                fill="currentColor"
                className="animate-anilha-esquerda motion-reduce:animate-none"
                style={atraso(p.f)}
              />
              <rect
                x={160 - p.x - 4}
                y={36 - p.h / 2}
                width={7}
                height={p.h}
                fill="currentColor"
                className="animate-anilha-direita motion-reduce:animate-none"
                style={atraso(p.f)}
              />
            </g>
          ))}
        </svg>
      );
    case 'pulso':
      return (
        <svg
          aria-hidden
          data-animacao="pulso"
          viewBox="0 0 160 72"
          className={comum}
          style={estilo}
        >
          <polyline
            points="0,40 46,40 56,40 64,14 74,62 84,26 92,40 112,40 160,40"
            pathLength={1}
            strokeDasharray="1"
            {...traco}
            className="animate-pulso-tracar motion-reduce:animate-none"
          />
        </svg>
      );
    case 'cronometro':
      return (
        <svg
          aria-hidden
          data-animacao="cronometro"
          viewBox="0 0 120 120"
          className={comum}
          style={estilo}
        >
          {Array.from({ length: 12 }, (_, i) => (
            <line
              key={i}
              x1="60"
              y1="6"
              x2="60"
              y2={i % 3 === 0 ? 16 : 12}
              {...traco}
              strokeWidth={i % 3 === 0 ? 4 : 2}
              transform={`rotate(${i * 30} 60 60)`}
            />
          ))}
          <circle
            cx="60"
            cy="60"
            r="50"
            pathLength={1}
            strokeDasharray="1"
            transform="rotate(-90 60 60)"
            {...traco}
            className="animate-cronometro-volta motion-reduce:animate-none"
          />
        </svg>
      );
    case 'kettlebell':
      return (
        <svg
          aria-hidden
          data-animacao="kettlebell"
          viewBox="0 0 120 96"
          className={comum}
          style={estilo}
        >
          <line x1="40" y1="4" x2="80" y2="4" {...traco} />
          <g className="origin-[60px_4px] animate-kettlebell-balanco motion-reduce:animate-none">
            <line x1="60" y1="4" x2="60" y2="30" {...traco} strokeWidth={2} />
            <path d="M48 46a12 12 0 0 1 24 0" {...traco} />
            <circle cx="60" cy="66" r="22" fill="currentColor" />
          </g>
        </svg>
      );
  }
}
