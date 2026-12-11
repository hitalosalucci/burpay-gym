import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AttendeesSheet, QuemVai } from './index';
import { PRESENTES } from './fixtures';

describe('QuemVai', () => {
  it('põe você primeiro, encurta nomes e marca a 1ª aula', () => {
    render(<QuemVai total={12} pessoas={PRESENTES} />);
    const itens = screen.getAllByRole('listitem');
    expect(itens[0]).toHaveTextContent('Rafael N.');
    expect(within(itens[0]!).getByText('Você')).toBeInTheDocument();
    expect(screen.getByText('Carla S.').parentElement).toHaveTextContent('1ª aula');
    expect(screen.getByText('Quem vai · 12')).toBeInTheDocument();
    expect(screen.getByText('Mais 2 pessoas, sem nome na lista.')).toBeInTheDocument();
  });

  it('volta para a aula', async () => {
    const aoVoltar = vi.fn();
    render(
      <QuemVai total={10} pessoas={PRESENTES} voltar={{ rotulo: '18:00 · CROSSFIT', aoVoltar }} />,
    );
    await userEvent.click(screen.getByRole('button', { name: '18:00 · CROSSFIT' }));
    expect(aoVoltar).toHaveBeenCalledOnce();
  });
});

describe('AttendeesSheet', () => {
  it('abre como diálogo com o total no nome', async () => {
    render(<AttendeesSheet aberta aoMudar={() => {}} total={10} pessoas={PRESENTES} passada />);
    expect(await screen.findByRole('dialog', { name: 'Quem foi: 10 pessoas' })).toBeInTheDocument();
  });
});
