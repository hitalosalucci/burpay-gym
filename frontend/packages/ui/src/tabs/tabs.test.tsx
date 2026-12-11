import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tabs } from './index';

const ABAS = [
  { valor: 'lpo', rotulo: 'LPO', conteudo: <p>Snatch 60 kg</p> },
  { valor: 'ginastica', rotulo: 'Ginástica', conteudo: <p>12 pull-ups</p> },
];

describe('Tabs', () => {
  it('troca o painel ao tocar e com as setas', async () => {
    render(<Tabs abas={ABAS} />);
    expect(screen.getByRole('tab', { name: 'LPO' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Snatch 60 kg');
    await userEvent.click(screen.getByRole('tab', { name: 'Ginástica' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('12 pull-ups');
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'LPO' })).toHaveFocus();
  });
});
