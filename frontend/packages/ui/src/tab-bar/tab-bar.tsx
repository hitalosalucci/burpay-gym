import type { ComponentType, ReactNode } from 'react';
import { cn } from '../cn';
import type { Icone } from '../icones';

export interface ItemDeAba {
  rotulo: string;
  icone: Icone;
  href: string;
  atual?: boolean;
}

export interface PropsDoLink {
  href: string;
  className?: string;
  'aria-current'?: 'page';
  children: ReactNode;
}

export interface TabBarProps {
  /** Nome da navegação ("Navegação principal"). */
  rotulo?: string;
  itens: readonly ItemDeAba[];
  /** Componente de link do app (`LinkAcademia`). Padrão: `<a>`. */
  link?: ComponentType<PropsDoLink>;
  /** `barra` no celular (5 itens embaixo), `lateral` no desktop. */
  variante?: 'barra' | 'lateral';
  className?: string;
}

function LinkSimples({ children, ...props }: PropsDoLink) {
  return <a {...props}>{children}</a>;
}

/** Barra inferior de 5 itens, sempre ícone + rótulo. No desktop vira barra lateral. */
export function TabBar({
  rotulo = 'Navegação principal',
  itens,
  link: Link = LinkSimples,
  variante = 'barra',
  className,
}: TabBarProps) {
  const lateral = variante === 'lateral';
  return (
    <nav
      aria-label={rotulo}
      className={cn(
        lateral
          ? 'flex flex-col gap-1'
          : 'grid h-18 grid-cols-5 border-t border-solid border-border bg-bg pb-[env(safe-area-inset-bottom,0px)]',
        className,
      )}
    >
      {itens.map((item) => {
        const Icone = item.icone;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.atual ? 'page' : undefined}
            className={cn(
              'text-text-muted no-underline aria-[current=page]:text-accent-ink',
              lateral
                ? 'flex h-12 items-center gap-3 rounded-ctl px-3 text-body-strong aria-[current=page]:bg-surface-raised'
                : 'flex flex-col items-center justify-center gap-1 text-tab font-semibold',
            )}
          >
            <Icone tamanho={22} />
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}
