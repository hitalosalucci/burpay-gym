import type { Aviso, DestinoDoAviso } from '@burpay/contracts';
import { cn } from '@burpay/ui';

/** Rota do app para onde o aviso leva. */
export function rotaDoDestino(d: DestinoDoAviso | null): string | null {
  if (!d) return null;
  switch (d.tipo) {
    case 'aula':
      return d.id ? `/classes/${d.id}` : '/schedule';
    case 'confirmar':
      return d.id ? `/classes/${d.id}/confirm` : '/schedule';
    case 'agenda':
      return '/schedule';
    case 'evento':
      return d.id ? `/events/${d.id}` : '/events';
    case 'plano':
      return '/plan';
    case 'treino':
      return '/workout';
  }
}

export const ROTULO_DO_DESTINO: Record<DestinoDoAviso['tipo'], string> = {
  aula: 'VER A AULA',
  confirmar: 'CONFIRMAR A AULA',
  agenda: 'VER A AGENDA',
  evento: 'VER O EVENTO',
  plano: 'VER MEU PLANO',
  treino: 'VER O TREINO',
};

/** Texto do aviso: parágrafos separados por linha em branco e trechos em **negrito**. */
export function TextoDoAviso({ texto, className }: { texto: string; className?: string }) {
  return (
    <div className={cn('flex flex-col gap-2.5 text-[16px] leading-[1.5]', className)}>
      {texto.split(/\n\s*\n/).map((p, i) => (
        <p key={i} className="m-0">
          {p.split(/(\*\*[^*]+\*\*)/).map((t, j) =>
            t.startsWith('**') && t.endsWith('**') ? (
              <strong key={j} className="font-semibold text-text">
                {t.slice(2, -2)}
              </strong>
            ) : (
              t
            ),
          )}
        </p>
      ))}
    </div>
  );
}

/** Quadro "antes / novo" da mudança de horário. */
export function Mudancas({ aviso }: { aviso: Aviso }) {
  if (!aviso.mudancas.length) return null;
  return (
    <div className="flex gap-2" aria-label="Mudanças">
      {aviso.mudancas.map((m) => (
        <span
          key={`${m.rotulo}-${m.valor}`}
          className={cn(
            'flex flex-1 flex-col items-center rounded-ctl border border-solid py-2',
            m.novo ? 'border-accent bg-accent-soft' : 'border-border',
          )}
        >
          <span className="text-[11px] font-semibold tracking-[1px] text-text-muted">
            {m.rotulo.toUpperCase()}
          </span>
          <span
            className={cn(
              'font-display text-[24px] leading-none font-bold tabular-nums',
              !m.novo && 'text-text-muted line-through',
            )}
          >
            {m.valor}
          </span>
        </span>
      ))}
    </div>
  );
}
