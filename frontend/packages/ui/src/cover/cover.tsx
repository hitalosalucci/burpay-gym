import type { ReactNode } from 'react';
import { cn } from '../cn';

/** 6 semanas × 7 dias recortadas da placa da cor da marca: 1 = treinou, 0 = não. */
const SEMANAS = [
  [1, 0, 1, 0, 1, 0, 0],
  [1, 1, 0, 1, 0, 0, 0],
  [1, 0, 1, 1, 1, 0, 0],
  [0, 1, 1, 0, 1, 1, 0],
  [1, 1, 0, 1, 1, 0, 0],
  [1, 0, 1, 1, 0, 1, 0],
];

export interface CoverProps {
  /** Nome em duas linhas ("Burpay", "Gym"). */
  linhas: [string, string?];
  frase?: ReactNode;
  className?: string;
}

/**
 * Capa sem foto: placa na cor da marca com a semana recortada e anilhas olímpicas, como numa barra
 * carregada. Para telas de abertura e divulgação, quando a academia não tem foto.
 */
export function Cover({ linhas, frase, className }: CoverProps) {
  return (
    <div
      className={cn('@container relative aspect-[960/340] w-full overflow-hidden bg-bg', className)}
    >
      <svg
        aria-hidden
        viewBox="0 0 960 340"
        preserveAspectRatio="xMaxYMid slice"
        className="absolute inset-0 size-full"
      >
        <rect className="fill-accent" x="500" y="0" width="200" height="340" />
        <rect className="fill-plate-red" x="716" y="40" width="48" height="260" />
        <rect className="fill-plate-blue" x="772" y="60" width="40" height="220" />
        <rect className="fill-plate-yellow" x="820" y="80" width="32" height="180" />
        <rect className="fill-text" x="860" y="142" width="16" height="56" />
        {SEMANAS.flatMap((semana, col) =>
          semana.map((d, lin) => (
            <rect
              key={`${col}-${lin}`}
              x={532 + col * 24 + (d ? 0 : 1)}
              y={148 + lin * 24 + (d ? 0 : 1)}
              width={d ? 16 : 14}
              height={d ? 16 : 14}
              className={d ? 'fill-bg' : 'fill-none stroke-bg stroke-2'}
            />
          )),
        )}
      </svg>
      <div className="absolute bottom-[10%] left-[4%] max-w-[48%]">
        <p className="m-0 font-display text-[10.5cqw] leading-[.92] font-extrabold tracking-[-1px] text-text uppercase italic">
          {linhas[0]}
          {linhas[1] ? (
            <>
              <br />
              {linhas[1]}
            </>
          ) : null}
        </p>
        {frase ? (
          <p className="m-0 mt-[1.2cqw] text-[max(11px,1.5cqw)] leading-[1.4] text-text-muted">
            {frase}
          </p>
        ) : null}
      </div>
    </div>
  );
}
