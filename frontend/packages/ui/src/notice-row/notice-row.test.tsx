import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { NoticeRow } from './index';

describe('NoticeRow', () => {
  it('vira link com render e diz a categoria para leitores de tela', () => {
    render(
      <NoticeRow
        categoria="pagamento"
        titulo="Mensalidade vence em 3 dias"
        contexto="R$ 189,90"
        novo
        render={<a href="/plano" />}
      />,
    );
    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/plano');
    expect(link).toHaveAccessibleName(
      /Mensalidade vence em 3 dias · R\$ 189,90 ?, pagamento ?, novo/,
    );
  });
});
