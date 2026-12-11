import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { OtpField } from './index';

describe('OtpField', () => {
  it('tem 6 casas com nome acessível e completa ao digitar', async () => {
    const aoCompletar = vi.fn();
    render(<OtpField aoCompletar={aoCompletar} />);
    const primeira = screen.getByRole('textbox', { name: 'Código' });
    expect(screen.getAllByRole('textbox')).toHaveLength(6);
    expect(primeira).toHaveAttribute('autocomplete', 'one-time-code');
    await userEvent.click(primeira);
    await userEvent.keyboard('123456');
    expect(aoCompletar).toHaveBeenCalledWith('123456');
  });

  it('aceita colar o código inteiro', async () => {
    const aoCompletar = vi.fn();
    render(<OtpField aoCompletar={aoCompletar} />);
    await userEvent.click(screen.getByRole('textbox', { name: 'Código' }));
    await userEvent.paste('654321');
    expect(aoCompletar).toHaveBeenCalledWith('654321');
  });

  it('ignora letras', async () => {
    const aoMudar = vi.fn();
    render(<OtpField onValueChange={aoMudar} />);
    await userEvent.click(screen.getByRole('textbox', { name: 'Código' }));
    await userEvent.keyboard('a1');
    expect(aoMudar).toHaveBeenLastCalledWith('1');
  });

  it('mostra o erro e liga às casas', () => {
    render(<OtpField erro="Código errado. Confira o SMS." />);
    expect(screen.getByRole('alert')).toHaveTextContent('Código errado. Confira o SMS.');
    expect(screen.getByRole('textbox', { name: 'Código' })).toHaveAttribute('aria-invalid', 'true');
  });
});
