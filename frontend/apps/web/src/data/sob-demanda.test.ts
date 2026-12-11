import { describe, expect, it, vi } from 'vitest';
import { sobDemanda } from './sob-demanda';

describe('sobDemanda', () => {
  it('carrega o módulo uma vez e repassa as chamadas', async () => {
    const real = { somar: async (a: number, b: number) => a + b, nome: async () => 'mock' };
    const carregar = vi.fn(async () => real);
    const servico = sobDemanda(carregar);
    expect(carregar).not.toHaveBeenCalled();
    expect(await servico.somar(2, 3)).toBe(5);
    expect(await servico.nome()).toBe('mock');
    expect(carregar).toHaveBeenCalledTimes(1);
  });

  it('devolve o mesmo método a cada leitura e propaga erros', async () => {
    const servico = sobDemanda(async () => ({
      falhar: async (): Promise<void> => {
        throw new Error('SEM_INTERNET');
      },
    }));
    expect(servico.falhar).toBe(servico.falhar);
    await expect(servico.falhar()).rejects.toThrow('SEM_INTERNET');
  });
});
