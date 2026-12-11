'use client';

import type { CorAvatar } from '@burpay/contracts';
import { Avatar } from '../avatar';
import { cn } from '../cn';
import { nomeCurto } from '../formatos';
import { Voltar } from '../icones';
import { Sheet, tituloDeFolha } from '../sheet';

export interface PessoaPresente {
  id: string;
  nome: string;
  iniciais: string;
  cor: CorAvatar;
  foto?: string;
  voce?: boolean;
  primeiraAula?: boolean;
}

export interface QuemVaiProps {
  /** Total de check-ins (inclui quem não aparece na lista). */
  total: number;
  /** Em ordem de check-in. "Você" sobe para o topo. */
  pessoas: readonly PessoaPresente[];
  passada?: boolean;
  /** Volta para a aula ("18:00 · CROSSFIT"). */
  voltar?: { rotulo: string; aoVoltar: () => void };
  className?: string;
}

/** Conteúdo da lista de quem vai: usado dentro da folha da aula e na `AttendeesSheet`. */
export function QuemVai({ total, pessoas, passada = false, voltar, className }: QuemVaiProps) {
  const ordenadas = [...pessoas.filter((p) => p.voce), ...pessoas.filter((p) => !p.voce)];
  const fora = total - pessoas.length;
  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      {voltar ? (
        <button
          type="button"
          onClick={voltar.aoVoltar}
          className="flex h-11 cursor-pointer items-center gap-1 self-start border-0 bg-transparent p-0 font-body text-[14px] font-semibold text-accent-ink"
        >
          <Voltar tamanho={16} />
          {voltar.rotulo}
        </button>
      ) : null}
      <span className={tituloDeFolha}>
        {passada ? 'Quem foi' : 'Quem vai'} · {total}
      </span>
      <ul className="m-0 flex list-none flex-col p-0">
        {ordenadas.map((p) => (
          <li
            key={p.id}
            className="flex items-center gap-3 border-t border-solid border-border py-2"
          >
            <Avatar
              nome={p.nome}
              iniciais={p.iniciais}
              cor={p.cor}
              foto={p.foto}
              tamanho={38}
              destaque={p.voce}
            />
            <span className={cn('flex-1 text-[15px]', p.voce ? 'font-bold' : 'font-medium')}>
              {nomeCurto(p.nome)}
            </span>
            {p.voce ? <Marca cor="text-accent-ink">Você</Marca> : null}
            {!p.voce && p.primeiraAula ? <Marca cor="text-info">1ª aula</Marca> : null}
          </li>
        ))}
      </ul>
      {fora > 0 ? (
        <span className="text-caption text-text-muted">
          {fora === 1
            ? 'Mais 1 pessoa, sem nome na lista.'
            : `Mais ${fora} pessoas, sem nome na lista.`}
        </span>
      ) : null}
    </div>
  );
}

function Marca({ cor, children }: { cor: string; children: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-ctl border border-solid border-current px-2 text-[11px] font-bold',
        cor,
      )}
    >
      {children}
    </span>
  );
}

export interface AttendeesSheetProps extends Omit<QuemVaiProps, 'className'> {
  aberta: boolean;
  aoMudar: (aberta: boolean) => void;
}

/** Folha com todos que fizeram check-in. Abre pelo AvatarStack ou por "Ver quem vai". */
export function AttendeesSheet({ aberta, aoMudar, ...quemVai }: AttendeesSheetProps) {
  return (
    <Sheet
      aberta={aberta}
      aoMudar={aoMudar}
      rotulo={`${quemVai.passada ? 'Quem foi' : 'Quem vai'}: ${quemVai.total} pessoas`}
    >
      <QuemVai {...quemVai} />
    </Sheet>
  );
}
