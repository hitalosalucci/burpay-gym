import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmptyState } from './index';

describe('EmptyState', () => {
  it('tem título como cabeçalho, texto e ação; o objeto é decorativo', () => {
    const { container } = render(
      <EmptyState
        objeto="cone"
        titulo="Financeiro fechado para você"
        texto="Só o dono da Usina libera esta área."
        acao={<button type="button">Pedir acesso ao dono</button>}
      />,
    );
    expect(
      screen.getByRole('heading', { name: 'Financeiro fechado para você' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Só o dono da Usina libera esta área.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pedir acesso ao dono' })).toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
