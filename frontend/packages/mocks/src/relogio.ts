/**
 * Relógio simulado (ADR 0011). O "agora" do protótipo: quarta, 09/12/2026, 16:50 em São Paulo.
 * A barra de desenvolvimento avança horas e dias; o deslocamento fica no localStorage.
 */
export const AGORA_PADRAO = '2026-12-09T16:50:00-03:00';
const CHAVE = 'burpay:mock:relogio';

let deslocamentoMs: number | null = null;

function lerDeslocamento(): number {
  if (deslocamentoMs !== null) return deslocamentoMs;
  deslocamentoMs = 0;
  try {
    if (typeof window !== 'undefined') {
      const salvo = Number(window.localStorage.getItem(CHAVE));
      if (Number.isFinite(salvo)) deslocamentoMs = salvo;
    }
  } catch {
    // sem localStorage (servidor ou modo privado): fica no padrão
  }
  return deslocamentoMs;
}

function gravar(ms: number) {
  deslocamentoMs = ms;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(CHAVE, String(ms));
      window.dispatchEvent(new Event('burpay:relogio'));
    }
  } catch {
    // ignora
  }
}

/** Agora simulado. */
export function agora(): Date {
  return new Date(Date.parse(AGORA_PADRAO) + lerDeslocamento());
}

export function avancarRelogio(ms: number): void {
  gravar(lerDeslocamento() + ms);
}

export function zerarRelogio(): void {
  gravar(0);
}

export function deslocamentoDoRelogio(): number {
  return lerDeslocamento();
}
