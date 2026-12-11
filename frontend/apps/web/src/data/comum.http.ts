/**
 * Serviço HTTP ainda sem backend: todo método falha com uma mensagem clara (fase 2 do roteiro).
 * Os adaptadores reais substituem este stub um recurso por vez (ADR 0011).
 */
export function semBackend<T extends object>(recurso: string): T {
  return new Proxy({} as T, {
    get: (_, metodo) => () => {
      throw new Error(`${recurso}.${String(metodo)} via HTTP chega na fase 2 (backend).`);
    },
  });
}
