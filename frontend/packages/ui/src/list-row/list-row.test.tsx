import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ListRow } from './index';

describe('ListRow', () => {
  it('mostra nome, etiqueta na cor da situação e a ação', () => {
    render(
      <ListRow
        nome="Caio Ribeiro"
        iniciais="CR"
        etiqueta="Em atraso · 6 dias"
        tom="perigo"
        acao={<button type="button">Cobrar</button>}
      />,
    );
    expect(screen.getByText('Caio Ribeiro')).toBeInTheDocument();
    expect(screen.getByText('Em atraso · 6 dias').className).toContain('text-danger');
    expect(screen.getByRole('button', { name: 'Cobrar' })).toBeInTheDocument();
  });
});
