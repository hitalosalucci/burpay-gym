import type { ReactElement, ReactNode } from 'react';
import { IconButton } from '../button';
import { cn } from '../cn';
import { Voltar } from '../icones';

export interface TopBarProps {
  /** Para onde volta: um link (`<LinkAcademia href="…" />`) ou um botão com onClick. */
  voltar?: ReactElement;
  /** Linha pequena acima do título ("CHAMADA · CROSSFIT"). */
  sobretitulo?: ReactNode;
  titulo?: ReactNode;
  /** Substitui o título (ex.: `Steps` no cadastro). */
  centro?: ReactNode;
  /** Uma ação opcional à direita. */
  acao?: ReactNode;
  /** Nível do título. Padrão h1. */
  nivel?: 'h1' | 'h2';
  className?: string;
}

/** Topo de tela interna: voltar, sobretítulo + título e uma ação opcional. */
export function TopBar({
  voltar,
  sobretitulo,
  titulo,
  centro,
  acao,
  nivel: Titulo = 'h1',
  className,
}: TopBarProps) {
  return (
    <header className={cn('flex min-h-11 items-center gap-2.5', className)}>
      {voltar ? (
        <IconButton rotulo="Voltar" render={voltar}>
          <Voltar tamanho={20} />
        </IconButton>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        {centro ?? (
          <>
            {sobretitulo ? (
              <span className="truncate text-[11px] font-semibold tracking-[1px] text-text-muted uppercase">
                {sobretitulo}
              </span>
            ) : null}
            {titulo ? (
              <Titulo className="m-0 truncate font-display text-[24px] leading-none font-extrabold uppercase">
                {titulo}
              </Titulo>
            ) : null}
          </>
        )}
      </div>
      {acao}
    </header>
  );
}
