/** Serviço cujos métodos são todos assíncronos: dá para carregar a implementação depois. */
type Assincrono<T> = {
  [K in keyof T]: T[K] extends (...args: infer A) => Promise<infer R>
    ? (...args: A) => Promise<R>
    : never;
};

/**
 * Implementação carregada na primeira chamada (import dinâmico). Cada método espera o módulo e
 * repassa a chamada; o módulo é pedido uma vez só.
 */
export function sobDemanda<T extends Assincrono<T>>(carregar: () => Promise<T>): T {
  let modulo: Promise<T> | null = null;
  const metodos = new Map<PropertyKey, unknown>();
  return new Proxy({} as T, {
    get(_, nome) {
      if (nome === 'then') return undefined; // não é uma promessa
      let metodo = metodos.get(nome);
      if (!metodo) {
        metodo = async (...args: unknown[]) => {
          modulo ??= carregar();
          const alvo = (await modulo) as Record<PropertyKey, (...a: unknown[]) => unknown>;
          return alvo[nome]!(...args);
        };
        metodos.set(nome, metodo);
      }
      return metodo;
    },
  });
}
