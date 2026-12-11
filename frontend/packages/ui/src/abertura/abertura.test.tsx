import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AnimacaoFitness, TelaDeAbertura } from './index';

const base = {
  nome: 'Usina Box',
  sigla: 'UB',
  frase: 'Menos planilha, mais burpee.',
  fundo: 'linear-gradient(135deg, #0B0C0A, #1D3557)',
  tinta: '#FFFFFF',
  duracaoMs: 1000,
} as const;

describe('TelaDeAbertura', () => {
  it('mostra nome, frase e assinatura; a animação é decorativa', () => {
    const { container } = render(<TelaDeAbertura {...base} animacao="anilhas" />);
    expect(screen.getByText('Usina Box')).toBeInTheDocument();
    expect(screen.getByText('Menos planilha, mais burpee.')).toBeInTheDocument();
    expect(screen.getByText('feito com')).toBeInTheDocument();
    const svg = container.querySelector('[data-animacao="anilhas"]');
    expect(svg).toHaveAttribute('aria-hidden');
    expect(container.firstElementChild).toHaveStyle({ color: '#FFFFFF' });
  });

  it('usa a logo enviada no lugar da sigla', () => {
    const { container } = render(
      <TelaDeAbertura {...base} animacao="chama" logoUrl="/api/dev/arquivos/x.png" />,
    );
    expect(container.querySelector('img')).toHaveAttribute('src', '/api/dev/arquivos/x.png');
    expect(screen.queryByText('UB')).not.toBeInTheDocument();
  });

  it('assentada: some a frase e entra o conteúdo do onboarding', () => {
    const { container } = render(
      <TelaDeAbertura {...base} animacao="pulso" assentada>
        <h2>Como a gente te chama?</h2>
      </TelaDeAbertura>,
    );
    expect(container.firstElementChild).toHaveAttribute('data-assentada');
    expect(screen.queryByText('Menos planilha, mais burpee.')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Como a gente te chama?' })).toBeInTheDocument();
    expect(screen.queryByText('feito com')).not.toBeInTheDocument();
  });

  it('sem nome quando a academia desliga', () => {
    render(<TelaDeAbertura {...base} animacao="nenhuma" mostrarNome={false} />);
    expect(screen.queryByText('Usina Box')).not.toBeInTheDocument();
  });

  it.each(['chama', 'anilhas', 'pulso', 'cronometro', 'kettlebell'] as const)(
    'desenha a animação %s',
    (tipo) => {
      const { container } = render(<AnimacaoFitness tipo={tipo} />);
      expect(container.querySelector(`[data-animacao="${tipo}"]`)).toBeInTheDocument();
    },
  );

  it('nenhuma: não desenha nada', () => {
    const { container } = render(<AnimacaoFitness tipo="nenhuma" />);
    expect(container).toBeEmptyDOMElement();
  });
});
