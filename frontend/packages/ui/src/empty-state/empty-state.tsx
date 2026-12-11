import type { ReactNode } from 'react';
import { cn } from '../cn';
import { Anilha, Cadeado, Cone, Kettlebell, SemSinal, type Icone } from '../icones';

/** Objetos de box em traço, um por situação. */
const OBJETOS = {
  /** Sem aula. */
  anilha: Anilha,
  /** Sem treino. */
  kettlebell: Kettlebell,
  /** Sem permissão. */
  cone: Cone,
  /** Bloqueio. */
  cadeado: Cadeado,
  /** Sem internet. */
  'sem-sinal': SemSinal,
} satisfies Record<string, Icone>;

export type ObjetoDeEstado = keyof typeof OBJETOS;

export interface EmptyStateProps {
  objeto: ObjetoDeEstado;
  titulo: ReactNode;
  texto?: ReactNode;
  /** A próxima ação, quando existir. */
  acao?: ReactNode;
  /** `tela` ocupa a área toda; `bloco` cabe dentro de uma lista. */
  tamanho?: 'tela' | 'bloco';
  /** Nível do título. Padrão h2. */
  nivel?: 'h1' | 'h2' | 'h3';
  className?: string;
}

/** Tela ou bloco sem conteúdo: objeto de box, título curto e o que fazer. */
export function EmptyState({
  objeto,
  titulo,
  texto,
  acao,
  tamanho = 'bloco',
  nivel: Titulo = 'h2',
  className,
}: EmptyStateProps) {
  const Objeto = OBJETOS[objeto];
  const tela = tamanho === 'tela';
  return (
    <div
      className={cn(
        'flex flex-col items-center gap-2.5 px-4 text-center',
        tela ? 'flex-1 justify-center gap-3 py-6' : 'py-9',
        className,
      )}
    >
      <Objeto tamanho={tela ? 96 : 72} espessura={1.2} className="text-border-strong" />
      <Titulo
        className={cn(
          'm-0 font-display leading-none font-extrabold uppercase',
          tela ? 'text-[32px]' : 'text-[26px]',
        )}
      >
        {titulo}
      </Titulo>
      {texto ? (
        <p
          className={cn('m-0 text-text-muted', tela ? 'text-[15px] leading-[1.45]' : 'text-[14px]')}
        >
          {texto}
        </p>
      ) : null}
      {acao ? <div className="mt-1.5">{acao}</div> : null}
    </div>
  );
}
