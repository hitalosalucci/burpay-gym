import { cn } from '../cn';

export type NivelDeConquista = 'verde' | 'amarelo' | 'azul' | 'vermelho';

const ANEIS: Record<NivelDeConquista, string> = {
  verde: 'border-plate-green',
  amarelo: 'border-plate-yellow',
  azul: 'border-plate-blue',
  vermelho: 'border-plate-red',
};

const PESOS: Record<NivelDeConquista, string> = {
  verde: '10 kg',
  amarelo: '15 kg',
  azul: '20 kg',
  vermelho: '25 kg',
};

export interface AchievementBadgeProps {
  /** Número do marco, no centro ("50"). */
  marco: string;
  nivel: NivelDeConquista;
  /** Legenda abaixo ("50 aulas"). */
  rotulo: string;
  bloqueada?: boolean;
  /** Lado em px. Padrão 64. */
  tamanho?: number;
  className?: string;
}

/** Conquista em forma de anilha: anel na cor do nível, marco no centro. */
export function AchievementBadge({
  marco,
  nivel,
  rotulo,
  bloqueada,
  tamanho = 64,
  className,
}: AchievementBadgeProps) {
  return (
    <figure className={cn('m-0 flex flex-col items-center gap-1', className)}>
      <span
        aria-hidden
        className="relative flex items-center justify-center font-display font-extrabold tabular-nums"
        style={{ width: tamanho, height: tamanho, fontSize: Math.round(tamanho * 0.32) }}
      >
        {/* Só o anel apaga na bloqueada; o marco continua legível. */}
        <span
          className={cn(
            'absolute inset-0 rounded-full border-solid',
            bloqueada ? 'border-border opacity-50' : ANEIS[nivel],
          )}
          style={{ borderWidth: Math.round(tamanho / 8) }}
        />
        <span className={bloqueada ? 'text-text-muted' : 'text-text'}>{marco}</span>
      </span>
      <figcaption className="text-center text-[11px] text-text-muted">
        {rotulo}
        <span className="sr-only">
          {bloqueada ? ', ainda não conquistada' : `, conquistada, anilha de ${PESOS[nivel]}`}
        </span>
      </figcaption>
    </figure>
  );
}
