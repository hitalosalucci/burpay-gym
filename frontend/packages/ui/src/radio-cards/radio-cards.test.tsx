import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { RadioCards } from './index';

function Teste() {
  const [v, setV] = useState<'a' | 'b' | null>(null);
  return (
    <RadioCards
      rotulo="Planos"
      valor={v}
      aoMudar={setV}
      opcoes={[
        { valor: 'a', titulo: 'Livre', descricao: 'Aulas sem limite' },
        { valor: 'b', titulo: '2x por semana' },
      ]}
    />
  );
}

describe('RadioCards', () => {
  it('é um grupo de rádio: toque e setas escolhem', async () => {
    render(<Teste />);
    expect(screen.getByRole('radiogroup', { name: 'Planos' })).toBeInTheDocument();
    const livre = screen.getByRole('radio', { name: /Livre/ });
    await userEvent.click(livre);
    expect(livre).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('radio', { name: /2x por semana/ })).toHaveAttribute(
      'aria-checked',
      'true',
    );
  });
});
