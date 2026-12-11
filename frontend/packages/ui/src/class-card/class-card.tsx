'use client';

import type { ReactNode } from 'react';
import { AvatarStack, type PessoaNaAula } from '../avatar-stack';
import { cn } from '../cn';
import { Ampulheta, Chama, CheckCirculo, Encerrada, Pessoas, Relogio, type Icone } from '../icones';
import { SlotsMeter } from '../meter';

export type EstadoDaAula =
  'aberta' | 'feito' | 'treinou' | 'encerrada' | 'lotada' | 'fila' | 'abre';
export type CorDaModalidade = 'accent' | 'secondary' | 'info';
export type ModoQuemVai = 'fotos' | 'numero' | 'oculto';

const PONTOS: Record<CorDaModalidade, string> = {
  accent: 'bg-accent',
  secondary: 'bg-secondary',
  info: 'bg-info',
};

const ESTADOS: Record<
  Exclude<EstadoDaAula, 'aberta'>,
  { icone: Icone; rotulo: string; cor: string; cartao: string; hora?: string }
> = {
  feito: {
    icone: CheckCirculo,
    rotulo: 'Check-in feito',
    cor: 'text-accent-ink',
    cartao: 'border-2 border-accent bg-accent-soft [--anel:var(--accent-soft)]',
  },
  treinou: {
    icone: Chama,
    rotulo: 'Treinou',
    cor: 'text-streak',
    cartao: 'border-border bg-transparent [--anel:var(--bg)]',
    hora: 'text-text-muted',
  },
  encerrada: {
    icone: Encerrada,
    rotulo: 'Encerrada',
    // ícone apagado; o rótulo fica legível (4,5:1)
    cor: 'text-text-muted [&>svg]:text-text-disabled',
    cartao: 'border-border bg-transparent [--anel:var(--bg)]',
    hora: 'text-text-disabled',
  },
  lotada: {
    icone: Ampulheta,
    rotulo: 'Lotada',
    cor: 'text-warning',
    cartao: 'border-border bg-surface',
  },
  fila: {
    icone: Ampulheta,
    rotulo: 'Na fila',
    cor: 'text-warning',
    cartao: 'border-warning bg-surface',
  },
  abre: {
    icone: Relogio,
    rotulo: 'Abre depois',
    cor: 'text-text-muted',
    cartao: 'border-border bg-surface',
  },
};

export interface ClassCardProps {
  /** "18:00" */
  hora: string;
  /** "60 min" */
  duracao: string;
  /** "CROSSFIT" */
  nome: string;
  cor: CorDaModalidade;
  /** "Bia" */
  coach: string;
  estado: EstadoDaAula;
  /** Rótulo curto do estado, quando depende de dados: "Abre amanhã 17:00", "Lotada · fila 3", "4º na fila". */
  rotuloEstado?: string;
  /** Regra "Quem vai na aula" da academia. */
  quemVai: { modo: ModoQuemVai; pessoas: readonly PessoaNaAula[]; total: number };
  vagas: { ocupadas: number; total: number };
  /** Rostos visíveis no card. Padrão 3 (Design System). */
  rostos?: number;
  /** O card inteiro abre o detalhe. */
  aoAbrir: () => void;
  /** Atalho do botão CHECK-IN (só no estado aberta). */
  aoFazerCheckin?: () => void;
  className?: string;
}

function textoDasVagas(estado: EstadoDaAula, ocupadas: number, total: number, modo: ModoQuemVai) {
  const passada = estado === 'treinou' || estado === 'encerrada';
  if (passada) return modo === 'oculto' ? '' : `${ocupadas}/${total}`;
  const livres = total - ocupadas;
  if (livres <= 0) return 'Sem vagas';
  return `${livres} ${livres === 1 ? 'vaga' : 'vagas'}`;
}

/**
 * Card de aula da agenda: quando, o quê e quem vai, o que dá para fazer agora.
 * O card todo abre o detalhe; o CHECK-IN é um atalho.
 */
export function ClassCard({
  hora,
  duracao,
  nome,
  cor,
  coach,
  estado,
  rotuloEstado,
  quemVai,
  vagas,
  rostos = 3,
  aoAbrir,
  aoFazerCheckin,
  className,
}: ClassCardProps) {
  const passada = estado === 'treinou' || estado === 'encerrada';
  const info = estado === 'aberta' ? null : ESTADOS[estado];
  const rotulo = info ? (rotuloEstado ?? info.rotulo) : 'check-in aberto';
  const livres = vagas.total - vagas.ocupadas;
  const vagasEmAlerta = !passada && livres > 0 && livres <= 3;
  const textoVagas = textoDasVagas(estado, vagas.ocupadas, vagas.total, quemVai.modo);
  const mostraGente = quemVai.total > 0;

  return (
    <article
      className={cn(
        'relative flex w-full items-stretch gap-3 rounded-card border border-solid p-3 text-left text-text [--anel:var(--surface)]',
        'transition-transform duration-(--dur-rapida) active:scale-[.99] motion-reduce:active:scale-100',
        info ? info.cartao : 'border-border bg-surface',
        className,
      )}
    >
      <div className="flex w-14 shrink-0 flex-col">
        <span
          className={cn(
            'font-display text-[26px] leading-none font-extrabold tabular-nums',
            info?.hora,
          )}
        >
          {hora}
        </span>
        <span className="text-[11px] text-text-muted">{duracao}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden className={cn('size-2 shrink-0 rounded-full', PONTOS[cor])} />
          {/* Botão que cobre o card todo (o ::after) e abre o detalhe. */}
          <button
            type="button"
            onClick={aoAbrir}
            aria-label={`${hora}, ${nome.toLowerCase()} com ${coach}, ${rotulo.toLowerCase()}`}
            className="cursor-pointer truncate border-0 bg-transparent p-0 font-display text-[17px] leading-none font-bold text-text after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-text"
          >
            {nome}
          </button>
          <span className="text-[12px] whitespace-nowrap text-text-muted">· {coach}</span>
        </span>

        {mostraGente && quemVai.modo === 'fotos' ? (
          <AvatarStack
            pessoas={quemVai.pessoas}
            total={quemVai.total}
            maximo={rostos}
            passada={passada}
          />
        ) : null}
        {mostraGente && quemVai.modo === 'numero' ? (
          <span className="flex items-center gap-1.5 text-[12px] text-text-muted">
            <Pessoas tamanho={14} />
            {quemVai.total} {passada ? 'foram' : 'confirmados'}
          </span>
        ) : null}

        <span className="flex items-center gap-2">
          <SlotsMeter ocupadas={vagas.ocupadas} total={vagas.total} className="flex-1" />
          {textoVagas ? (
            <span
              className={cn(
                'text-[11px] font-semibold whitespace-nowrap',
                vagasEmAlerta ? 'text-warning' : 'text-text-muted',
              )}
            >
              {textoVagas}
            </span>
          ) : null}
        </span>
      </div>

      <div
        className={cn(
          'flex w-[62px] shrink-0 flex-col items-center justify-center gap-1',
          info?.cor,
        )}
      >
        {info ? (
          <>
            <info.icone tamanho={26} />
            <span className="text-center text-[11px] leading-[1.1] font-bold">{rotulo}</span>
          </>
        ) : (
          <BotaoCheckin aoClicar={aoFazerCheckin ?? aoAbrir} hora={hora} />
        )}
      </div>
    </article>
  );
}

function BotaoCheckin({ aoClicar, hora }: { aoClicar: () => void; hora: string }): ReactNode {
  return (
    <button
      type="button"
      onClick={aoClicar}
      aria-label={`Fazer check-in às ${hora}`}
      className="relative z-1 flex h-11 w-[58px] cursor-pointer items-center justify-center rounded-ctl border-0 bg-accent p-0 font-display text-[14px] font-bold tracking-[.3px] whitespace-nowrap text-on-accent"
    >
      CHECK-IN
    </button>
  );
}
