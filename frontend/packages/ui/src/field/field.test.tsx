import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Field } from './index';

describe('Field', () => {
  it('liga rótulo e ajuda ao campo', () => {
    render(<Field rotulo="Celular" ajuda="Mandamos um código por SMS." />);
    const campo = screen.getByRole('textbox', { name: 'Celular' });
    expect(campo).toHaveAccessibleDescription('Mandamos um código por SMS.');
    expect(campo).not.toHaveAttribute('aria-invalid');
  });

  it('com erro, marca aria-invalid e descreve o que fazer', () => {
    render(<Field rotulo="CPF" erro="Falta 1 número no CPF." defaultValue="123.456.789-0" />);
    const campo = screen.getByRole('textbox', { name: 'CPF' });
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('Falta 1 número no CPF.');
  });

  it('recebe o que a pessoa digita', async () => {
    const aoMudar = vi.fn();
    render(<Field rotulo="Nome" onChange={aoMudar} />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Nome' }), 'Rafa');
    expect(screen.getByRole('textbox', { name: 'Nome' })).toHaveValue('Rafa');
    expect(aoMudar).toHaveBeenCalledTimes(4);
  });
});

describe('TextAreaField', () => {
  it('rótulo dá o nome ao texto longo', async () => {
    const { TextAreaField } = await import('./index');
    render(<TextAreaField rotulo="Alguma lesão?" defaultValue="Ombro" />);
    expect(screen.getByRole('textbox', { name: 'Alguma lesão?' })).toHaveValue('Ombro');
  });
});
