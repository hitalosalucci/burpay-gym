import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { ChipGroup } from './index';

function Exemplo() {
  const [v, setV] = useState('todas');
  return (
    <ChipGroup
      rotulo="Tipo de aula"
      valor={v}
      aoMudar={setV}
      opcoes={[
        { valor: 'todas', rotulo: 'Todas' },
        { valor: 'crossfit', rotulo: 'CrossFit', cor: 'accent' },
        { valor: 'lpo', rotulo: 'LPO', cor: 'secondary' },
      ]}
    />
  );
}

describe('ChipGroup', () => {
  it('filtra por um só e nunca fica vazio', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByRole('button', { name: 'LPO' }));
    expect(screen.getByRole('button', { name: 'LPO' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'LPO' }));
    expect(screen.getByRole('button', { name: 'LPO' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'false');
  });
});
