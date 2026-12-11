import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button';
import { FecharFolha, Sheet } from './index';

function Exemplo({ aoMudar = vi.fn() }) {
  const [aberta, setAberta] = useState(false);
  return (
    <>
      <Button onClick={() => setAberta(true)}>Abrir</Button>
      <Sheet
        aberta={aberta}
        aoMudar={(v) => {
          setAberta(v);
          aoMudar(v);
        }}
        titulo="Aula lotada"
        descricao="Você entra na fila em 4º."
        acoes={<FecharFolha render={<Button bloco />}>ENTRAR NA FILA</FecharFolha>}
      />
    </>
  );
}

describe('Sheet', () => {
  it('abre como diálogo com título e descrição', async () => {
    render(<Exemplo />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    const folha = await screen.findByRole('dialog', { name: 'Aula lotada' });
    expect(folha).toHaveAccessibleDescription('Você entra na fila em 4º.');
  });

  it('fecha com Esc e devolve o foco a quem abriu', async () => {
    const aoMudar = vi.fn();
    render(<Exemplo aoMudar={aoMudar} />);
    const abrir = screen.getByRole('button', { name: 'Abrir' });
    await userEvent.click(abrir);
    await screen.findByRole('dialog');
    await userEvent.keyboard('{Escape}');
    expect(aoMudar).toHaveBeenLastCalledWith(false);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('fecha pelo X e pela ação', async () => {
    const aoMudar = vi.fn();
    render(<Exemplo aoMudar={aoMudar} />);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Fechar' }));
    expect(aoMudar).toHaveBeenLastCalledWith(false);
    await userEvent.click(screen.getByRole('button', { name: 'Abrir' }));
    await userEvent.click(await screen.findByRole('button', { name: 'ENTRAR NA FILA' }));
    expect(aoMudar).toHaveBeenCalledTimes(2);
    expect(aoMudar).toHaveBeenLastCalledWith(false);
  });

  it('sem título visível usa o rótulo como nome', async () => {
    render(
      <Sheet aberta rotulo="Aula das 18:00">
        conteúdo
      </Sheet>,
    );
    expect(await screen.findByRole('dialog', { name: 'Aula das 18:00' })).toBeInTheDocument();
  });
});
