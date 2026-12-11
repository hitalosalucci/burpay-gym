import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BASE } from './fixtures';
import { ClassCard } from './index';

describe('ClassCard', () => {
  it('aberta: o card abre o detalhe e o CHECK-IN é um atalho separado', async () => {
    const aoAbrir = vi.fn();
    const aoFazerCheckin = vi.fn();
    render(<ClassCard {...BASE} aoAbrir={aoAbrir} aoFazerCheckin={aoFazerCheckin} />);
    await userEvent.click(screen.getByRole('button', { name: /18:00, crossfit com Bia/ }));
    expect(aoAbrir).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Fazer check-in às 18:00' }));
    expect(aoFazerCheckin).toHaveBeenCalledOnce();
    expect(aoAbrir).toHaveBeenCalledOnce();
  });

  it('estado sempre com ícone e rótulo, nunca só cor', () => {
    render(
      <ClassCard
        {...BASE}
        estado="lotada"
        rotuloEstado="Lotada · fila 3"
        vagas={{ ocupadas: 16, total: 16 }}
        aoAbrir={() => {}}
      />,
    );
    expect(screen.getByText('Lotada · fila 3')).toBeInTheDocument();
    expect(screen.getByText('Sem vagas')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Fazer check-in/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /lotada · fila 3/ })).toBeInTheDocument();
  });

  it('segue a regra "quem vai": número ou nada', () => {
    const { rerender } = render(
      <ClassCard {...BASE} quemVai={{ ...BASE.quemVai, modo: 'numero' }} aoAbrir={() => {}} />,
    );
    expect(screen.getByText('10 confirmados')).toBeInTheDocument();
    rerender(
      <ClassCard {...BASE} quemVai={{ ...BASE.quemVai, modo: 'oculto' }} aoAbrir={() => {}} />,
    );
    expect(screen.queryByText(/confirmados|vão/)).not.toBeInTheDocument();
  });

  it('aula passada mostra ocupação final e "foram"', () => {
    render(<ClassCard {...BASE} estado="treinou" aoAbrir={() => {}} />);
    expect(screen.getByText('Treinou')).toBeInTheDocument();
    expect(screen.getByText('10/16')).toBeInTheDocument();
    expect(screen.getByText('+7 foram')).toBeInTheDocument();
  });

  it('poucas vagas ficam em destaque', () => {
    render(<ClassCard {...BASE} vagas={{ ocupadas: 14, total: 16 }} aoAbrir={() => {}} />);
    expect(screen.getByText('2 vagas').className).toContain('text-warning');
  });
});
