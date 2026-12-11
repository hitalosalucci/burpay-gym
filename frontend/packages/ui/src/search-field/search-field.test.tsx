import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { SearchField } from './index';

function Teste() {
  const [v, setV] = useState('');
  return (
    <>
      <SearchField rotulo="Ou busque" value={v} onValueChange={setV} />
      <output>{v}</output>
    </>
  );
}

describe('SearchField', () => {
  it('é uma busca com rótulo visível e devolve o texto digitado', async () => {
    render(<Teste />);
    await userEvent.type(screen.getByRole('searchbox', { name: 'Ou busque' }), 'usina');
    expect(screen.getByRole('status')).toHaveTextContent('usina');
  });
});
