import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button';
import { ToastProvider, useToast, type MostrarToast } from './index';

function Disparar(props: MostrarToast) {
  const toast = useToast();
  return <Button onClick={() => toast.mostrar(props)}>Disparar</Button>;
}

describe('Toast', () => {
  it('mostra o texto e desfaz pela ação', async () => {
    const desfazer = vi.fn();
    render(
      <ToastProvider>
        <Disparar
          texto="Check-in das 18:00 cancelado"
          acao={{ rotulo: 'Desfazer', aoClicar: desfazer }}
        />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Disparar' }));
    expect(await screen.findByText('Check-in das 18:00 cancelado')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Desfazer' }));
    expect(desfazer).toHaveBeenCalledOnce();
    await waitFor(() =>
      expect(screen.queryByText('Check-in das 18:00 cancelado')).not.toBeInTheDocument(),
    );
  });

  it('some sozinho depois do tempo', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    render(
      <ToastProvider>
        <Disparar texto="Aviso enviado" duracao={1000} />
      </ToastProvider>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Disparar' }));
    expect(await screen.findByText('Aviso enviado')).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });
    await waitFor(() => expect(screen.queryByText('Aviso enviado')).not.toBeInTheDocument());
    vi.useRealTimers();
  });
});
