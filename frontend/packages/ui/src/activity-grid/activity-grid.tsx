import { addDays, format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '../cn';

export interface ActivityGridProps {
  /** Dias treinados (ISO "2026-12-07"). */
  dias: readonly string[];
  /** Hoje (ISO): a última coluna é a semana de hoje. */
  hoje: string;
  /** Colunas (semanas). Padrão 26, uns 6 meses. */
  semanas?: number;
  className?: string;
}

const meioDia = (iso: string) => parseISO(`${iso}T12:00:00`);
const iso = (d: Date) => format(d, 'yyyy-MM-dd');

/** Segunda-feira da semana do dia (ISO). */
function segundaDe(dia: string): Date {
  const d = meioDia(dia);
  return addDays(d, -((d.getDay() + 6) % 7));
}

/**
 * Mapa de dias treinados: uma coluna por semana (segunda em cima), um quadrado por dia. Treinou =
 * cor da academia; hoje = contorno forte; fim de semana sem treino fica mais apagado.
 */
export function ActivityGrid({ dias, hoje, semanas = 26, className }: ActivityGridProps) {
  const treinou = new Set(dias);
  const inicio = addDays(segundaDe(hoje), -(semanas - 1) * 7);
  const colunas = Array.from({ length: semanas }, (_, w) =>
    Array.from({ length: 7 }, (_, d) => iso(addDays(inicio, w * 7 + d))),
  );
  const meses = colunas.map((col, i) => {
    const mes = col[0]!.slice(0, 7);
    const anterior = i > 0 ? colunas[i - 1]![0]!.slice(0, 7) : null;
    return mes !== anterior && i < semanas - 2
      ? format(meioDia(col[0]!), 'MMM', { locale: ptBR }).replace('.', '')
      : null;
  });
  const total = colunas.flat().filter((d) => treinou.has(d) && d <= hoje).length;

  return (
    <figure className={cn('m-0 flex flex-col gap-1.5', className)}>
      <div
        role="img"
        aria-label={`${total} dias treinados nas últimas ${semanas} semanas`}
        className="grid grid-flow-col gap-[3px]"
        style={{
          gridTemplateColumns: `repeat(${semanas}, minmax(0, 1fr))`,
          gridTemplateRows: 'repeat(7, 10px)',
        }}
      >
        {colunas.flat().map((d, i) => {
          const futuro = d > hoje;
          const fimDeSemana = i % 7 >= 5;
          return (
            <span
              key={d}
              data-dia={d}
              data-estado={
                futuro ? 'futuro' : treinou.has(d) ? 'treinou' : d === hoje ? 'hoje' : 'vazio'
              }
              // Dias treinados acendem em onda, da semana mais antiga para hoje.
              style={
                treinou.has(d) && !futuro
                  ? { animationDelay: `${Math.floor(i / 7) * 14}ms` }
                  : undefined
              }
              className={cn(
                'rounded-[2px]',
                futuro
                  ? 'bg-transparent'
                  : treinou.has(d)
                    ? 'animate-celula bg-accent motion-reduce:animate-none'
                    : d === hoje
                      ? 'bg-text'
                      : fimDeSemana
                        ? 'bg-surface'
                        : 'bg-surface-raised',
              )}
            />
          );
        })}
      </div>
      <figcaption
        aria-hidden
        className="grid text-[11px] text-text-muted"
        style={{ gridTemplateColumns: `repeat(${semanas}, minmax(0, 1fr))` }}
      >
        {meses.map((m, i) => (
          <span key={i} className="overflow-visible whitespace-nowrap">
            {m}
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
