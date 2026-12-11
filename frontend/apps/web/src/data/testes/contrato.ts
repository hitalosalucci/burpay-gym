import { describe } from 'vitest';

/**
 * Suíte de contrato (ADR 0015): a mesma suíte roda contra o mock e contra o HTTP.
 * O HTTP chega com o backend (fase 2); até lá a variante fica registrada e pulada.
 */
export function suiteDeContrato<S>(
  nome: string,
  implementacoes: { mock: S; http: S },
  suite: (servico: S) => void,
): void {
  describe(`${nome} · mock`, () => suite(implementacoes.mock));
  describe.skip(`${nome} · http (fase 2, backend)`, () => suite(implementacoes.http));
}
