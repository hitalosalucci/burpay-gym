import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PresenceCheck } from './index';

describe('PresenceCheck', () => {
  it('é uma caixa de marcar com o nome do aluno e alterna com toque e espaço', async () => {
    const aoMudar = vi.fn();
    render(<PresenceCheck nome="Rafa Nunes" aoMudar={aoMudar} />);
    const caixa = screen.getByRole('checkbox', { name: 'Rafa Nunes presente' });
    expect(caixa).toHaveAttribute('aria-checked', 'false');
    await userEvent.click(caixa);
    expect(aoMudar).toHaveBeenLastCalledWith(true);
    caixa.focus();
    await userEvent.keyboard(' ');
    expect(aoMudar).toHaveBeenLastCalledWith(false);
  });
});
