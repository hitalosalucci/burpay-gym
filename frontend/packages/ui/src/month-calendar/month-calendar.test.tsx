import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { MonthCalendar } from './index';

describe('MonthCalendar', () => {
  it('começa na coluna do dia da semana, lê marca e feriado e não abre fora da faixa', async () => {
    const aoEscolher = vi.fn();
    render(
      <MonthCalendar
        titulo="Dezembro 2026"
        nomeDoMes="dezembro"
        hoje="2026-12-09"
        selecionado="2026-12-09"
        aoEscolher={aoEscolher}
        dias={[
          { data: '2026-12-01', marca: 'treinou', foraDaFaixa: true },
          { data: '2026-12-09', marca: 'aula' },
          { data: '2026-12-25', marca: 'fechado', motivo: 'Natal' },
        ]}
      />,
    );
    // 01/12/2026 é terça: uma célula vazia antes
    const grade = screen.getByRole('group', { name: 'Dezembro 2026' });
    expect(grade.querySelectorAll('[data-vazio]')).toHaveLength(1);
    expect(screen.getByRole('button', { name: '9 de dezembro, tem aula, hoje' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: '25 de dezembro, Natal, fechado' }));
    expect(aoEscolher).toHaveBeenCalledWith('2026-12-25');
    expect(screen.getByRole('button', { name: /^1 de dezembro/ })).toBeDisabled();
  });
});
