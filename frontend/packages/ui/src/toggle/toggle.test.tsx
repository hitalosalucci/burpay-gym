import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Toggle } from './index';

describe('Toggle', () => {
  it('é um switch com o rótulo como nome e muda ao tocar no rótulo', async () => {
    const aoMudar = vi.fn();
    render(<Toggle rotulo="Lembrete 2 h antes" aoMudar={aoMudar} />);
    const chave = screen.getByRole('switch', { name: 'Lembrete 2 h antes' });
    expect(chave).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(screen.getByText('Lembrete 2 h antes'));
    expect(aoMudar).toHaveBeenLastCalledWith(true);
    expect(chave).toHaveAttribute('aria-checked', 'true');
  });

  it('liga com espaço pelo teclado', async () => {
    render(<Toggle rotulo="Ranking para todos" defaultChecked />);
    const chave = screen.getByRole('switch', { name: 'Ranking para todos' });
    chave.focus();
    await userEvent.keyboard(' ');
    expect(chave).toHaveAttribute('aria-checked', 'false');
  });
});
