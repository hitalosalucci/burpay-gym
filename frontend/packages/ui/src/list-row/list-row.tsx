import type { ReactNode } from 'react';
import type { CorAvatar } from '@burpay/contracts';
import { Avatar } from '../avatar';
import { cn } from '../cn';

export interface ListRowProps {
  nome: string;
  iniciais: string;
  /** Sem cor, o avatar fica neutro (como na chamada). */
  cor?: CorAvatar;
  foto?: string;
  /** Linha de contexto. Use `tom` quando importa para a aula (atraso, 1ª aula, restrição). */
  etiqueta?: ReactNode;
  tom?: 'neutro' | 'perigo' | 'atencao' | 'info' | 'sucesso';
  /** Uma ação só, à direita: presença, cobrar, mandar aviso. */
  acao?: ReactNode;
  className?: string;
}

const TONS = {
  neutro: 'text-text-muted',
  perigo: 'text-danger',
  atencao: 'text-warning',
  info: 'text-info',
  sucesso: 'text-success',
} as const;

/** Linha de pessoa: avatar, nome, etiqueta de contexto e uma ação. */
export function ListRow({
  nome,
  iniciais,
  cor,
  foto,
  etiqueta,
  tom = 'neutro',
  acao,
  className,
}: ListRowProps) {
  return (
    <div
      className={cn(
        'flex min-h-14 items-center gap-2.5 border-t border-solid border-border py-1.5',
        className,
      )}
    >
      <Avatar nome={nome} iniciais={iniciais} cor={cor} foto={foto} tamanho={34} />
      <div className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[14px] font-semibold">{nome}</span>
        {etiqueta ? (
          <span className={cn('truncate text-[12px]', TONS[tom])}>{etiqueta}</span>
        ) : null}
      </div>
      {acao}
    </div>
  );
}
