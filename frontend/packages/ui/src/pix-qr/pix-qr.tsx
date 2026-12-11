import { cn } from '../cn';

const LADO = 25;

function hash(texto: string): number {
  let h = 2166136261;
  for (const c of texto) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
}

function localizador(l: number, c: number): boolean | null {
  for (const [l0, c0] of [
    [0, 0],
    [0, LADO - 7],
    [LADO - 7, 0],
  ] as const) {
    const y = l - l0;
    const x = c - c0;
    if (y >= 0 && y < 7 && x >= 0 && x < 7) {
      return y === 0 || y === 6 || x === 0 || x === 6 || (y >= 2 && y <= 4 && x >= 2 && x <= 4);
    }
    if (y >= -1 && y <= 7 && x >= -1 && x <= 7) return false;
  }
  return null;
}

/** Módulos do QR a partir do código: os três localizadores e o resto determinístico. */
export function modulosDoQr(codigo: string): boolean[] {
  let semente = hash(codigo) || 1;
  const proximo = () => {
    semente ^= semente << 13;
    semente ^= semente >>> 17;
    semente ^= semente << 5;
    return (semente >>> 0) / 4294967296;
  };
  const m: boolean[] = [];
  for (let l = 0; l < LADO; l++)
    for (let c = 0; c < LADO; c++) {
      const f = localizador(l, c);
      m.push(f ?? proximo() > 0.5);
    }
  return m;
}

export interface PixQrProps {
  /** Código copia e cola. O desenho muda com ele. */
  codigo: string;
  /** Lado em px. */
  tamanho?: number;
  className?: string;
}

/**
 * QR Code do Pix, escuro sobre claro nos dois temas. Com dados simulados, o desenho é ilustrativo;
 * na fase 2 o Mercado Pago devolve a imagem do QR.
 */
export function PixQr({ codigo, tamanho = 184, className }: PixQrProps) {
  const modulos = modulosDoQr(codigo);
  return (
    <svg
      role="img"
      aria-label="QR Code do Pix"
      viewBox={`-2 -2 ${LADO + 4} ${LADO + 4}`}
      width={tamanho}
      height={tamanho}
      shapeRendering="crispEdges"
      className={cn('rounded-ctl bg-qr-paper', className)}
    >
      {modulos.map((on, i) =>
        on ? (
          <rect
            key={i}
            x={i % LADO}
            y={Math.floor(i / LADO)}
            width={1}
            height={1}
            className="fill-qr-ink"
          />
        ) : null,
      )}
    </svg>
  );
}
