'use client';

import { IconButton } from '@burpay/ui';
import { Voltar } from '@burpay/ui/icones';
import { LinkAcademia } from '@/lib/endereco/link-academia';

/** Topo das telas da aula: voltar para a agenda, sobretítulo e título. */
export function TopoDaAula({
  sobre,
  titulo,
  voltar = '/schedule',
}: {
  sobre?: string;
  titulo: string;
  voltar?: string;
}) {
  return (
    <header className="flex items-center gap-3">
      <IconButton rotulo="Voltar para a agenda" render={<LinkAcademia href={voltar} data-voltar />}>
        <Voltar tamanho={22} />
      </IconButton>
      <span className="flex min-w-0 flex-1 flex-col">
        {sobre ? (
          <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">{sobre}</span>
        ) : null}
        <span className="truncate font-display text-[28px] leading-none font-extrabold uppercase">
          {titulo}
        </span>
      </span>
    </header>
  );
}
