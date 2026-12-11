import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Modal } from './index';

function Exemplo({ aoConfirmar = vi.fn() }) {
  const [aberto, setAberto] = useState(true);
  return (
    <Modal
      aberto={aberto}
      aoConfirmar={() => {
        aoConfirmar();
        setAberto(false);
      }}
      titulo="Sábado muda de horário"
      confirmar="LI E ENTENDI"
    >
      <p>As aulas de sábado passam a ser às 08:00 e 09:30.</p>
    </Modal>
  );
}

describe('Modal', () => {
  it('é um alertdialog com título e texto', async () => {
    render(<Exemplo />);
    const modal = await screen.findByRole('alertdialog', { name: 'Sábado muda de horário' });
    expect(modal).toHaveAccessibleDescription('As aulas de sábado passam a ser às 08:00 e 09:30.');
  });

  it('não fecha com Esc; fecha ao confirmar', async () => {
    const aoConfirmar = vi.fn();
    render(<Exemplo aoConfirmar={aoConfirmar} />);
    await screen.findByRole('alertdialog');
    await userEvent.keyboard('{Escape}');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'LI E ENTENDI' }));
    expect(aoConfirmar).toHaveBeenCalledOnce();
    await waitFor(() => expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument());
  });
});
