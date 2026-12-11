import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { CodeField } from './index';

function Teste({ erro }: { erro?: string }) {
  const [v, setV] = useState('');
  return (
    <CodeField rotulo="Código do box" value={v} onValueChange={setV} maxLength={6} erro={erro} />
  );
}

describe('CodeField', () => {
  it('guarda só letras e números, em maiúsculas, até o limite', async () => {
    render(<Teste />);
    const campo = screen.getByRole('textbox', { name: 'Código do box' });
    await userEvent.type(campo, 'ma-ré 12345');
    expect(campo).toHaveValue('MARE12');
  });

  it('erro fica ligado ao campo', () => {
    render(<Teste erro="Nenhum box com esse código." />);
    const campo = screen.getByRole('textbox', { name: 'Código do box' });
    expect(campo).toHaveAttribute('aria-invalid', 'true');
    expect(campo).toHaveAccessibleDescription('Nenhum box com esse código.');
  });
});
