import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Voltar } from '../icones';
import { Button, IconButton } from './index';

describe('Button', () => {
  it('é um botão do tipo button e responde ao clique e ao teclado', async () => {
    const aoClicar = vi.fn();
    render(<Button onClick={aoClicar}>FAZER CHECK-IN</Button>);
    const botao = screen.getByRole('button', { name: 'FAZER CHECK-IN' });
    expect(botao).toHaveAttribute('type', 'button');
    await userEvent.click(botao);
    botao.focus();
    await userEvent.keyboard('{Enter}');
    expect(aoClicar).toHaveBeenCalledTimes(2);
  });

  it('desabilitado não responde', async () => {
    const aoClicar = vi.fn();
    render(
      <Button disabled onClick={aoClicar}>
        FECHADO
      </Button>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'FECHADO' }));
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it('carregando fica ocupado e não aceita outro toque', async () => {
    const aoClicar = vi.fn();
    render(
      <Button carregando onClick={aoClicar}>
        PAGAR COM PIX
      </Button>,
    );
    const botao = screen.getByRole('button', { name: 'PAGAR COM PIX' });
    expect(botao).toHaveAttribute('aria-busy', 'true');
    expect(botao).toBeDisabled();
    await userEvent.click(botao);
    expect(aoClicar).not.toHaveBeenCalled();
  });

  it('vira link com render, mantendo o visual', () => {
    render(
      <Button render={<a href="/workout" />} variante="secundario">
        Ver o treino
      </Button>,
    );
    const link = screen.getByRole('link', { name: 'Ver o treino' });
    expect(link).toHaveAttribute('href', '/workout');
    expect(link).not.toHaveAttribute('type');
    expect(link.className).toContain('border-border-strong');
  });
});

describe('IconButton', () => {
  it('usa o rótulo como nome acessível', () => {
    render(
      <IconButton rotulo="Voltar">
        <Voltar />
      </IconButton>,
    );
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeInTheDocument();
  });
});
