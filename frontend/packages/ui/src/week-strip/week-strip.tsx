import { cn } from '../cn';
import { Chama, CheckCirculo, Fechar, Traco } from '../icones';

export type EstadoDoDiaNaSemana = 'treinou' | 'hoje' | 'feito' | 'falta' | 'fechado' | 'vazio';

export interface DiaDaSemana {
  /** "SEG" ou "HOJE" */
  rotulo: string;
  estado: EstadoDoDiaNaSemana;
}

const NOMES: Record<EstadoDoDiaNaSemana, string> = {
  treinou: 'treinou',
  hoje: 'hoje',
  feito: 'check-in feito',
  falta: 'faltou',
  fechado: 'fechado',
  vazio: 'sem treino',
};

export interface WeekStripProps {
  dias: readonly DiaDaSemana[];
  feitos: number;
  meta: number;
  /** Semanas seguidas na meta (selo da chama). */
  sequencia?: number;
  /** Frase do selo ("Falta 1 treino."). */
  frase?: string;
  titulo?: string;
  className?: string;
}

/** A semana do aluno em sete quadrados. Mostra a sequência sem precisar ler. */
export function WeekStrip({
  dias,
  feitos,
  meta,
  sequencia,
  frase,
  titulo = 'Sua semana',
  className,
}: WeekStripProps) {
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div className="flex items-baseline justify-between">
        <span className="font-display text-[20px] font-bold uppercase">{titulo}</span>
        <span className="font-display text-[24px] font-extrabold tabular-nums">
          <span className="text-accent-ink">{feitos}</span> DE {meta}
          <span className="sr-only"> treinos</span>
        </span>
      </div>
      <ol className="m-0 grid list-none grid-cols-7 gap-1.5 p-0">
        {dias.map((d, i) => (
          <li key={i} className="flex flex-col items-center gap-1">
            <span
              className={cn(
                'flex h-9 w-full items-center justify-center rounded-day border border-solid',
                d.estado === 'treinou' && 'border-accent bg-accent text-on-accent',
                d.estado === 'hoje' && 'border-2 border-text',
                d.estado === 'feito' && 'border-dashed border-accent-ink text-accent-ink',
                d.estado === 'falta' && 'border-danger text-danger',
                d.estado === 'fechado' && 'border-transparent bg-surface-raised text-text-disabled',
                d.estado === 'vazio' && 'border-border',
              )}
            >
              {d.estado === 'treinou' ? <Chama tamanho={17} espessura={2.3} /> : null}
              {d.estado === 'feito' ? <CheckCirculo tamanho={17} espessura={2.3} /> : null}
              {d.estado === 'falta' ? <Fechar tamanho={13} espessura={3} /> : null}
              {d.estado === 'fechado' ? <Traco tamanho={17} espessura={2.3} /> : null}
            </span>
            <span
              className={cn(
                'text-[11px] font-semibold',
                d.estado === 'hoje' ? 'text-text' : 'text-text-muted',
              )}
            >
              {d.rotulo}
              <span className="sr-only">{`: ${NOMES[d.estado]}`}</span>
            </span>
          </li>
        ))}
      </ol>
      {sequencia ? (
        <div className="flex items-center gap-2 text-caption text-text-muted">
          <span
            aria-hidden
            className="flex size-6.5 shrink-0 items-center justify-center rounded-full bg-streak-soft text-streak"
          >
            <Chama tamanho={15} espessura={2.2} />
          </span>
          <span>
            <strong className="font-semibold text-text">
              {sequencia} {sequencia === 1 ? 'semana' : 'semanas'}
            </strong>{' '}
            seguidas na meta.{frase ? ` ${frase}` : ''}
          </span>
        </div>
      ) : null}
    </div>
  );
}
