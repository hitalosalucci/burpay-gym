'use client';

import type { ReactNode } from 'react';
import { Banner, Button, IconButton } from '@burpay/ui';
import { Voltar } from '@burpay/ui/icones';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';

/** Erro de carregamento com o que fazer (tentar de novo). */
export function ErroDaTela({
  titulo,
  erro,
  refazer,
}: {
  titulo: string;
  erro: unknown;
  refazer: () => void;
}) {
  return (
    <Banner
      tom="perigo"
      titulo={titulo}
      acao={
        <Button variante="secundario" tamanho="pequeno" onClick={refazer}>
          Tentar de novo
        </Button>
      }
    >
      {textoDoErro(erro)}
    </Banner>
  );
}

/** Topo das telas internas: voltar, sobretítulo, título e uma ação à direita. */
export function TopoDaTela({
  voltar,
  rotuloVoltar,
  sobre,
  titulo,
  acao,
}: {
  voltar: string;
  rotuloVoltar: string;
  sobre?: ReactNode;
  titulo: ReactNode;
  acao?: ReactNode;
}) {
  return (
    <header className="flex items-center gap-3">
      <IconButton rotulo={rotuloVoltar} render={<LinkAcademia href={voltar} data-voltar />}>
        <Voltar tamanho={22} />
      </IconButton>
      <span className="flex min-w-0 flex-1 flex-col">
        {sobre ? (
          <span className="truncate text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            {sobre}
          </span>
        ) : null}
        <h1 className="m-0 truncate font-display text-[28px] leading-none font-extrabold uppercase">
          {titulo}
        </h1>
      </span>
      {acao}
    </header>
  );
}

/**
 * Página interna (sai de uma aba): coluna central com respiro. A barra de abas vem do layout da
 * área; quando ela aparece, o CSS global reserva o espaço dela no fim (`data-tela-interna`).
 */
export function TelaInterna({ children }: { children: ReactNode }) {
  return (
    <main
      data-tela
      data-tela-interna
      className="mx-auto flex min-h-dvh w-full max-w-md flex-col gap-4 px-4 pt-5 pb-8"
    >
      {children}
    </main>
  );
}
