import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Carregando, SkeletonDeAula } from '../skeleton';
import { ProvedorDaMarca } from './contexto';
import { MARCA_BOX_PRATA, MARCA_SEM_CAMADAS } from './marca.exemplo';

afterEach(() => vi.useRealTimers());

describe('carregando da marca', () => {
  it('mostra o símbolo só no primeiro carregando, e só depois de 400 ms', () => {
    vi.useFakeTimers();
    const { container } = render(
      <ProvedorDaMarca marca={MARCA_BOX_PRATA}>
        <Carregando rotulo="Carregando a agenda">
          <SkeletonDeAula />
        </Carregando>
        <Carregando rotulo="Carregando os avisos">
          <SkeletonDeAula />
        </Carregando>
      </ProvedorDaMarca>,
    );
    expect(container.querySelectorAll('[data-carregando-da-marca]')).toHaveLength(0);
    act(() => {
      vi.advanceTimersByTime(450);
    });
    expect(container.querySelectorAll('[data-carregando-da-marca]')).toHaveLength(1);
  });

  it('sem as camadas do símbolo, fica o esqueleto padrão', () => {
    vi.useFakeTimers();
    const { container } = render(
      <ProvedorDaMarca marca={MARCA_SEM_CAMADAS}>
        <Carregando rotulo="Carregando a agenda">
          <SkeletonDeAula />
        </Carregando>
      </ProvedorDaMarca>,
    );
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(container.querySelectorAll('[data-carregando-da-marca]')).toHaveLength(0);
    expect(screen.getByRole('status')).toBeTruthy();
  });
});
