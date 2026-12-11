import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { TopBar } from './index';

describe('TopBar', () => {
  it('mostra título como cabeçalho e voltar com rótulo', async () => {
    const voltar = vi.fn();
    render(
      <TopBar
        voltar={<button type="button" onClick={voltar} />}
        sobretitulo="Chamada · CrossFit"
        titulo="Hoje, 18:00"
      />,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Hoje, 18:00' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(voltar).toHaveBeenCalledOnce();
  });

  it('voltar pode ser link', () => {
    render(<TopBar voltar={<a href="/schedule" />} titulo="Aula" />);
    expect(screen.getByRole('link', { name: 'Voltar' })).toHaveAttribute('href', '/schedule');
  });
});
