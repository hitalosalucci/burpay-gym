import type { RegrasAgenda } from '../academia';
import type { Assinatura, LimiteDoPlano } from '../plano';

export type Bloqueio =
  | { motivo: 'sem_plano' }
  | { motivo: 'atraso'; diasDeAtraso: number; emAbertoCentavos: number }
  | { motivo: 'limite_diario'; noDia: number; limite: number }
  | { motivo: 'limite_semanal'; usadas: number; limite: number };

/**
 * O aluno pode fazer check-in pelo plano? (ADR 0012 · limite.ts)
 * - sem assinatura ativa: precisa escolher um plano (a cancelada vale até `acessoAte`);
 * - atraso além do limite da academia: bloqueado até pagar;
 * - aulas no mesmo dia além do que a academia permite (regra da academia, não do plano);
 * - plano de X aulas por semana: as avulsas não contam.
 */
export function podeFazerCheckin(entrada: {
  assinatura: Pick<Assinatura, 'status' | 'diasDeAtraso' | 'emAbertoCentavos' | 'acessoAte'> | null;
  limite: LimiteDoPlano | null;
  /** Check-ins da semana da aula que contam no limite. */
  usadasNaSemana: number;
  /** Outras reservas do aluno no dia da aula. */
  noDia?: number;
  regras: Pick<RegrasAgenda, 'bloqueioAtrasoDias'> & Partial<Pick<RegrasAgenda, 'aulasPorDia'>>;
  /** Dia da aula: recorrência cancelada ainda vale até o fim do período pago. */
  diaDaAula?: string;
}): { ok: true } | { ok: false; bloqueio: Bloqueio } {
  const { assinatura, limite, usadasNaSemana, regras, diaDaAula, noDia = 0 } = entrada;
  const canceladaComAcesso =
    assinatura?.status === 'cancelada' &&
    !!assinatura.acessoAte &&
    !!diaDaAula &&
    diaDaAula <= assinatura.acessoAte;
  if (
    !assinatura ||
    !limite ||
    (['cancelada', 'encerrada', 'pendente'].includes(assinatura.status) && !canceladaComAcesso)
  ) {
    return { ok: false, bloqueio: { motivo: 'sem_plano' } };
  }
  if (
    assinatura.status === 'bloqueada' ||
    (assinatura.status === 'atrasada' && assinatura.diasDeAtraso >= regras.bloqueioAtrasoDias)
  ) {
    return {
      ok: false,
      bloqueio: {
        motivo: 'atraso',
        diasDeAtraso: assinatura.diasDeAtraso,
        emAbertoCentavos: assinatura.emAbertoCentavos,
      },
    };
  }
  if (regras.aulasPorDia !== undefined && noDia >= regras.aulasPorDia) {
    return {
      ok: false,
      bloqueio: { motivo: 'limite_diario', noDia, limite: regras.aulasPorDia },
    };
  }
  if (limite.tipo === 'semana' && usadasNaSemana >= limite.aulas) {
    return {
      ok: false,
      bloqueio: { motivo: 'limite_semanal', usadas: usadasNaSemana, limite: limite.aulas },
    };
  }
  return { ok: true };
}

/** Meta semanal possível: nunca maior que o limite do plano (PRD · Meta semanal). */
export function metaPermitida(meta: number, limite: LimiteDoPlano | null): number {
  if (limite?.tipo === 'semana') return Math.min(meta, limite.aulas);
  return meta;
}
