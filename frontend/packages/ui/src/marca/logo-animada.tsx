import type { CSSProperties } from 'react';
import type { CamadasAsas } from '@burpay/contracts';
import { cn } from '../cn';

export type AnimacaoDaLogo =
  'bater-asas' | 'acender' | 'sem-movimento' | 'batida' | 'voo' | 'parada';

export interface LogoAnimadaProps {
  /** Três camadas (asa esquerda, asa direita e corpo). Sem elas, mostra `src` inteira. */
  camadas?: CamadasAsas;
  /** Imagem inteira: usada sem camadas e como texto alternativo da logo. */
  src: string;
  /** Nome da academia, para leitores de tela. Vazio quando o nome já está escrito do lado. */
  alt: string;
  animacao: AnimacaoDaLogo;
  className?: string;
}

/**
 * Logo oficial (ou símbolo) em três camadas que batem asas a partir dos ombros (ADR 0023). As
 * camadas são recortes da logo oficial, nunca um desenho paralelo. Só CSS: com "reduzir
 * movimento", aparece parada.
 */
export function LogoAnimada({ camadas, src, alt, animacao, className }: LogoAnimadaProps) {
  // Sem camadas não há asas para bater: a logo inteira acende.
  const efetiva =
    !camadas && (animacao === 'bater-asas' || animacao === 'batida' || animacao === 'voo')
      ? animacao === 'voo'
        ? 'voo'
        : 'acender'
      : animacao;
  const estilo = {
    '--proporcao': camadas ? `${camadas.proporcao.largura} / ${camadas.proporcao.altura}` : 'auto',
    '--pivo-esq': camadas ? `${camadas.pivoAsaEsquerda.x} ${camadas.pivoAsaEsquerda.y}` : undefined,
    '--pivo-dir': camadas ? `${camadas.pivoAsaDireita.x} ${camadas.pivoAsaDireita.y}` : undefined,
  } as CSSProperties;
  return (
    <div
      role="img"
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      data-animacao={efetiva === 'parada' ? undefined : efetiva}
      className={cn('marca-logo', className)}
      style={estilo}
    >
      {camadas ? (
        <>
          <img className="marca-asa-esq" src={camadas.asaEsquerda} alt="" draggable={false} />
          <img className="marca-asa-dir" src={camadas.asaDireita} alt="" draggable={false} />
          <img src={camadas.corpo} alt="" draggable={false} />
        </>
      ) : (
        <img src={src} alt="" draggable={false} className="marca-inteira" />
      )}
    </div>
  );
}
