import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Stepper } from './index';

function Teste() {
  const [v, setV] = useState(5);
  return (
    <Stepper
      valor={v}
      min={2}
      max={6}
      aoMudar={setV}
      unidade="dias"
      rotuloMenos="Menos um dia"
      rotuloMais="Mais um dia"
    />
  );
}

describe('Stepper', () => {
  it('soma e subtrai dentro do limite e trava os botões nas pontas', async () => {
    render(<Teste />);
    const mais = screen.getByRole('button', { name: 'Mais um dia' });
    await userEvent.click(mais);
    expect(screen.getByRole('status')).toHaveTextContent('6dias');
    expect(mais).toBeDisabled();
    await userEvent.click(screen.getByRole('button', { name: 'Menos um dia' }));
    expect(screen.getByRole('status')).toHaveTextContent('5dias');
  });

  it('compacto mantém a unidade para o leitor de tela', async () => {
    render(
      <Stepper
        compacto
        valor={3}
        min={1}
        max={3}
        aoMudar={() => {}}
        unidade="séries"
        rotuloMenos="Menos séries"
        rotuloMais="Mais séries"
      />,
    );
    expect(screen.getByRole('status')).toHaveTextContent('3 séries');
    expect(screen.getByRole('button', { name: 'Mais séries' })).toBeDisabled();
  });
});
