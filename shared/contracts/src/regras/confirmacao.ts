import type { RegrasAgenda } from '../academia';
import { diaISO, emDiaEHora, horaMinuto, vespera } from './tempo';

type Regras = Pick<RegrasAgenda, 'confirmacaoVespera'>;

/** A aula pede confirmação na véspera? Só nos horários que o dono marcou. */
export function exigeConfirmacao(aula: { inicio: string }, regras: Regras): boolean {
  const c = regras.confirmacaoVespera;
  return c.ativa && c.horarios.includes(horaMinuto(aula.inicio));
}

/** Hora em que a confirmação fecha: véspera, no horário de prazo. */
export function prazoDeConfirmacao(aula: { inicio: string }, regras: Regras): Date {
  return emDiaEHora(vespera(diaISO(aula.inicio)), regras.confirmacaoVespera.prazo);
}

/** Hora em que sai o aviso de confirmação: véspera, no horário de aviso. */
export function avisoDeConfirmacao(aula: { inicio: string }, regras: Regras): Date {
  return emDiaEHora(vespera(diaISO(aula.inicio)), regras.confirmacaoVespera.aviso);
}

/** Ainda dá para confirmar (ou liberar a vaga)? Até o prazo da véspera; o aviso só lembra. */
export function podeConfirmar(aula: { inicio: string }, regras: Regras, agora: Date): boolean {
  if (!exigeConfirmacao(aula, regras)) return false;
  const t = agora.getTime();
  return t < prazoDeConfirmacao(aula, regras).getTime();
}
