import type { ReactNode } from 'react';
import { cn } from '../cn';
import { Alerta, Check, Info, type Icone } from '../icones';

export type TomDeBanner = 'perigo' | 'atencao' | 'info' | 'sucesso';

const TONS: Record<TomDeBanner, { classe: string; icone: Icone }> = {
  perigo: { classe: 'text-danger bg-danger-soft', icone: Alerta },
  atencao: { classe: 'text-warning bg-warning-soft', icone: Alerta },
  info: { classe: 'text-info bg-info-soft', icone: Info },
  sucesso: { classe: 'text-success bg-success-soft', icone: Check },
};

export interface BannerProps {
  tom: TomDeBanner;
  /** Começo em negrito ("Check-in bloqueado."). */
  titulo?: ReactNode;
  children?: ReactNode;
  /** Troca o ícone padrão do tom (ex.: cadeado no bloqueio, sinal cortado sem internet). */
  icone?: Icone;
  /** Ação logo abaixo do texto (no perigo, sempre a de resolver). */
  acao?: ReactNode;
  /** Anuncia a mudança para leitores de tela (use quando o banner aparece depois de uma ação). */
  anunciar?: boolean;
  className?: string;
}

/** Mensagem de situação dentro da tela, com ícone e texto; nunca só cor. */
export function Banner({ tom, titulo, children, icone, acao, anunciar, className }: BannerProps) {
  const t = TONS[tom];
  const Icone = icone ?? t.icone;
  return (
    <div
      role={anunciar ? (tom === 'perigo' ? 'alert' : 'status') : undefined}
      className={cn(
        'flex flex-col gap-2.5 rounded-card border border-solid border-current px-3.5 py-3',
        t.classe,
        className,
      )}
    >
      <div className="flex items-start gap-2.5">
        <Icone tamanho={18} className="mt-px shrink-0" />
        <span className="text-[14px] leading-[1.4] text-text">
          {titulo ? <strong className="font-semibold">{titulo}</strong> : null}
          {titulo && children ? ' ' : null}
          {children}
        </span>
      </div>
      {acao}
    </div>
  );
}
