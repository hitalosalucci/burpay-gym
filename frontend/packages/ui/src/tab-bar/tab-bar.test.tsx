import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Agenda, Evolucao, Inicio, Pessoa, Treino } from '../icones';
import { TabBar, type PropsDoLink } from './index';

const ITENS = [
  { rotulo: 'Início', icone: Inicio, href: '/' },
  { rotulo: 'Agenda', icone: Agenda, href: '/schedule', atual: true },
  { rotulo: 'Treino', icone: Treino, href: '/workout' },
  { rotulo: 'Evolução', icone: Evolucao, href: '/progress' },
  { rotulo: 'Conta', icone: Pessoa, href: '/account' },
];

describe('TabBar', () => {
  it('mostra os 5 itens com rótulo e marca o atual', () => {
    render(<TabBar itens={ITENS} />);
    const nav = screen.getByRole('navigation', { name: 'Navegação principal' });
    expect(nav.querySelectorAll('a')).toHaveLength(5);
    expect(screen.getByRole('link', { name: 'Agenda' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Início' })).not.toHaveAttribute('aria-current');
  });

  it('usa o link do app', () => {
    const Link = ({ href, ...p }: PropsDoLink) => <a data-app href={`/usinabox${href}`} {...p} />;
    render(<TabBar itens={ITENS} link={Link} />);
    expect(screen.getByRole('link', { name: 'Treino' })).toHaveAttribute(
      'href',
      '/usinabox/workout',
    );
  });
});
