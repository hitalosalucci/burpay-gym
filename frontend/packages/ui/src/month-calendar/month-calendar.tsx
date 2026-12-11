'use client';

import { cn } from '../cn';
import { MARCAS_DO_DIA, type MarcaDoDia } from '../day-picker';

export interface DiaDoCalendario {
  /** "2026-12-09" */
  data: string;
  marca: MarcaDoDia;
  /** Feriado ou fechamento ("Natal"). */
  motivo?: string | null;
  /** Fora da faixa que a agenda mostra: aparece, mas não abre. */
  foraDaFaixa?: boolean;
}

export interface MonthCalendarProps {
  /** "DEZEMBRO 2026" */
  titulo: string;
  /** Dias do mês, em ordem, a partir do dia 1. */
  dias: readonly DiaDoCalendario[];
  hoje: string;
  selecionado: string;
  aoEscolher: (data: string) => void;
  /** Nome do mês para leitores de tela ("dezembro"). */
  nomeDoMes: string;
  className?: string;
}

const SEMANA = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
const LEGENDA: { marca: MarcaDoDia; texto: string }[] = [
  { marca: 'treinou', texto: 'Treinou' },
  { marca: 'check', texto: 'Check-in feito' },
  { marca: 'aula', texto: 'Tem aula' },
  { marca: 'fechado', texto: 'Fechado' },
];
const NOME_DA_MARCA: Record<MarcaDoDia, string> = {
  treinou: 'treinou',
  check: 'check-in feito',
  aula: 'tem aula',
  fechado: 'fechado',
};

/** Dia da semana com segunda = 0. */
function colunaDe(data: string): number {
  const [a, m, d] = data.split('-').map(Number) as [number, number, number];
  return (new Date(Date.UTC(a, m - 1, d)).getUTCDay() + 6) % 7;
}

/** Calendário do mês com a marca de cada dia e a legenda. Começa na segunda. */
export function MonthCalendar({
  titulo,
  dias,
  hoje,
  selecionado,
  aoEscolher,
  nomeDoMes,
  className,
}: MonthCalendarProps) {
  const vazios = dias[0] ? colunaDe(dias[0].data) : 0;
  return (
    <div className={cn('flex flex-col gap-3', className)}>
      <h3 className="m-0 font-display text-[30px] leading-none font-extrabold uppercase">
        {titulo}
      </h3>
      <div role="group" aria-label={titulo} className="grid grid-cols-7 gap-1">
        {SEMANA.map((s, i) => (
          <span key={i} aria-hidden className="text-center text-[11px] font-bold text-text-muted">
            {s}
          </span>
        ))}
        {Array.from({ length: vazios }, (_, i) => (
          <span key={`v${i}`} aria-hidden data-vazio />
        ))}
        {dias.map((d) => {
          const n = Number(d.data.slice(8));
          const escolhido = d.data === selecionado;
          const m = MARCAS_DO_DIA[d.marca];
          return (
            <button
              key={d.data}
              type="button"
              disabled={d.foraDaFaixa}
              aria-pressed={escolhido}
              aria-label={`${n} de ${nomeDoMes}, ${d.motivo ? `${d.motivo}, ` : ''}${NOME_DA_MARCA[d.marca]}${d.data === hoje ? ', hoje' : ''}`}
              onClick={() => aoEscolher(d.data)}
              className={cn(
                'flex h-[50px] cursor-pointer flex-col items-center gap-0.5 rounded-card border border-solid pt-1 pb-0.5 font-body disabled:cursor-default disabled:opacity-45',
                escolhido
                  ? 'border-text bg-text text-bg'
                  : cn(
                      'bg-transparent text-text',
                      d.data === hoje ? 'border-accent' : 'border-border',
                    ),
              )}
            >
              <span className="font-display text-[18px] leading-none font-extrabold tabular-nums">
                {n}
              </span>
              <span
                className={cn(
                  'flex h-3.5 items-center',
                  escolhido && d.marca !== 'treinou' ? 'text-bg' : m.cor,
                )}
              >
                <m.icone tamanho={13} espessura={2.2} />
              </span>
            </button>
          );
        })}
      </div>
      <ul className="m-0 flex list-none flex-wrap gap-3 p-0 text-[12px] text-text-muted">
        {LEGENDA.map((l) => {
          const m = MARCAS_DO_DIA[l.marca];
          return (
            <li key={l.marca} className="flex items-center gap-1.5">
              <m.icone tamanho={14} espessura={2.2} className={m.cor} />
              {l.texto}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
