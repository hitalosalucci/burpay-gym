import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Banner } from './index';

describe('Banner', () => {
  it('mostra título e texto juntos; só anuncia quando pedido', () => {
    const { rerender } = render(
      <Banner tom="perigo" titulo="Check-in bloqueado.">
        Mensalidade em atraso há 6 dias.
      </Banner>,
    );
    expect(screen.getByText('Check-in bloqueado.')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    rerender(
      <Banner tom="perigo" titulo="Check-in bloqueado." anunciar>
        Mensalidade em atraso há 6 dias.
      </Banner>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Check-in bloqueado. Mensalidade em atraso há 6 dias.',
    );
  });

  it('sucesso anunciado é status', () => {
    render(<Banner tom="sucesso" titulo="Pagamento confirmado." anunciar />);
    expect(screen.getByRole('status')).toHaveTextContent('Pagamento confirmado.');
  });
});
