import { FalhaApi } from '@burpay/contracts';

/** Falhas ligadas pela barra de desenvolvimento (ADR 0011). */
export interface Falhas {
  proximoCheckin: boolean;
  semInternet: boolean;
  pagamentoRecusado: boolean;
  lento: boolean;
}

const CHAVE_FALHAS = 'burpay:mock:falhas';
const PREFIXO = 'burpay:mock:';
const SEM_FALHAS: Falhas = {
  proximoCheckin: false,
  semInternet: false,
  pagamentoRecusado: false,
  lento: false,
};

const noNavegador = () => typeof window !== 'undefined';

export function lerFalhas(): Falhas {
  if (!noNavegador()) return SEM_FALHAS;
  try {
    return { ...SEM_FALHAS, ...JSON.parse(localStorage.getItem(CHAVE_FALHAS) ?? '{}') };
  } catch {
    return SEM_FALHAS;
  }
}

export function gravarFalhas(falhas: Partial<Falhas>): void {
  if (!noNavegador()) return;
  localStorage.setItem(CHAVE_FALHAS, JSON.stringify({ ...lerFalhas(), ...falhas }));
  window.dispatchEvent(new Event('burpay:falhas'));
}

/** Consome uma falha de uso único (ex.: "falhar o próximo check-in"). */
export function consumirFalha(chave: 'proximoCheckin' | 'pagamentoRecusado'): boolean {
  const falhas = lerFalhas();
  if (!falhas[chave]) return false;
  gravarFalhas({ [chave]: false });
  return true;
}

/** Atraso de 200 a 600 ms no navegador (3 s com "servidor lento"); sem atraso no servidor. */
export async function atrasoSimulado(): Promise<void> {
  if (!noNavegador()) return;
  const falhas = lerFalhas();
  if (falhas.semInternet) throw new FalhaApi('SEM_INTERNET');
  const ms = falhas.lento ? 3000 : 200 + Math.random() * 400;
  await new Promise((r) => setTimeout(r, ms));
}

/** Estado que muda, por academia, persistido no localStorage (`burpay:mock:<slug>`). */
export function lerStore<T>(slug: string, chave: string, inicial: () => T): T {
  if (!noNavegador()) return inicial();
  try {
    const tudo = JSON.parse(localStorage.getItem(PREFIXO + slug) ?? '{}') as Record<
      string,
      unknown
    >;
    if (chave in tudo) return tudo[chave] as T;
  } catch {
    // dado corrompido: volta ao inicial
  }
  return inicial();
}

export function gravarStore<T>(slug: string, chave: string, valor: T): void {
  if (!noNavegador()) return;
  let tudo: Record<string, unknown> = {};
  try {
    tudo = JSON.parse(localStorage.getItem(PREFIXO + slug) ?? '{}') as Record<string, unknown>;
  } catch {
    tudo = {};
  }
  tudo[chave] = valor;
  localStorage.setItem(PREFIXO + slug, JSON.stringify(tudo));
}

/** "Zerar dados simulados": apaga stores, falhas e relógio. */
export function zerarDadosSimulados(): void {
  if (!noNavegador()) return;
  for (const chave of Object.keys(localStorage)) {
    if (chave.startsWith(PREFIXO)) localStorage.removeItem(chave);
  }
}
