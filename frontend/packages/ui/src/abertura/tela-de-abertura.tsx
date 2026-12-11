import type { CSSProperties, ReactNode } from 'react';
import type { AnimacaoDaAbertura } from '@burpay/contracts';
import { cn } from '../cn';
import { AnimacaoFitness } from './animacao';

export interface TelaDeAberturaProps {
  nome: string;
  sigla: string;
  frase?: string;
  animacao: AnimacaoDaAbertura;
  mostrarNome?: boolean;
  /** Logo enviada pela academia. Sem ela, o símbolo com a sigla. */
  logoUrl?: string;
  /** `calcularAbertura(...)`: fundo (cor ou gradiente) e tinta legível. */
  fundo: string;
  tinta: string;
  duracaoMs: number;
  /**
   * A abertura "assenta": o símbolo sobe e encolhe, a animação para e o conteúdo
   * (primeira tela do onboarding) entra por baixo, na mesma tela.
   */
  assentada?: boolean;
  children?: ReactNode;
  /** Ocupa a tela inteira (app) ou o contêiner (prévia do painel). */
  modo?: 'tela' | 'previa';
  className?: string;
}

/** Tamanho do nome: cabe na largura pela linha mais longa. */
function tamanhoDoNome(nome: string): string {
  const maior = Math.max(...nome.split(' ').map((l) => l.length), 1);
  return `min(64px, ${(150 / maior).toFixed(1)}cqw)`;
}

/**
 * Abertura do app com a marca da academia: fundo, símbolo (ou logo), nome e a animação
 * escolhida no painel. Minimalista: uma coisa se mexe por vez.
 */
export function TelaDeAbertura({
  nome,
  sigla,
  frase,
  animacao,
  mostrarNome = true,
  logoUrl,
  fundo,
  tinta,
  duracaoMs,
  assentada = false,
  children,
  modo = 'tela',
  className,
}: TelaDeAberturaProps) {
  const anel = animacao === 'cronometro';
  return (
    <div
      data-assentada={assentada ? '' : undefined}
      className={cn(
        'group @container relative flex flex-col overflow-hidden',
        modo === 'tela' ? 'min-h-dvh' : 'h-full',
        className,
      )}
      style={
        {
          background: fundo,
          color: tinta,
          '--abertura-duracao': `${duracaoMs}ms`,
        } as CSSProperties
      }
    >
      <div
        className={cn(
          'flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center group-data-[assentada]:gap-3',
          'transition-[transform,flex-grow] duration-500 ease-saida motion-reduce:transition-none',
          'group-data-[assentada]:flex-none group-data-[assentada]:pt-[max(32px,env(safe-area-inset-top))]',
        )}
      >
        <div
          className={cn(
            'relative flex items-center justify-center transition-[width,height] duration-500 ease-saida motion-reduce:transition-none',
            anel
              ? 'size-44 group-data-[assentada]:size-24'
              : 'size-28 group-data-[assentada]:size-16',
          )}
        >
          {anel ? (
            <AnimacaoFitness
              tipo="cronometro"
              duracaoMs={duracaoMs}
              className="absolute inset-0 size-full"
            />
          ) : null}
          {logoUrl ? (
            // Logo da academia vinda do painel: tamanho livre, sem corte.
            <img
              src={logoUrl}
              alt=""
              className="relative max-h-full max-w-40 animate-abertura-surgir object-contain group-data-[assentada]:max-w-24 motion-reduce:animate-none"
            />
          ) : (
            <span
              aria-hidden
              className={cn(
                'relative flex animate-abertura-surgir items-center justify-center rounded-card border-solid border-current font-display leading-none font-extrabold tracking-[-1px] motion-reduce:animate-none',
                'border-[5px] text-[56px] transition-[font-size,border-width] duration-500 ease-saida group-data-[assentada]:border-[3px] group-data-[assentada]:text-[30px]',
                anel ? 'size-[64%]' : 'size-full',
              )}
            >
              {sigla}
            </span>
          )}
        </div>
        {!anel ? (
          <AnimacaoFitness
            tipo={animacao}
            duracaoMs={duracaoMs}
            className="h-16 w-40 transition-opacity duration-300 group-data-[assentada]:h-0 group-data-[assentada]:opacity-0"
          />
        ) : null}
        {mostrarNome ? (
          <p
            className="m-0 font-display leading-[.86] font-extrabold tracking-[-.5px] uppercase italic transition-[font-size] duration-500 ease-saida motion-reduce:transition-none"
            style={{ fontSize: assentada ? '28px' : tamanhoDoNome(nome) }}
          >
            {nome}
          </p>
        ) : null}
        {frase && !assentada ? (
          <p className="m-0 max-w-[28ch] text-[17px] leading-snug font-semibold opacity-85">
            {frase}
          </p>
        ) : null}
      </div>

      {children ? (
        <div className="flex flex-1 flex-col justify-end">{children}</div>
      ) : (
        <p className="m-0 flex items-center justify-center gap-1.5 pb-[max(24px,env(safe-area-inset-bottom))] text-[12px] font-semibold opacity-80">
          feito com
          <span className="font-display text-[15px] font-extrabold italic">BURPAY</span>
          <span className="border-[1.5px] border-solid border-current px-[3px] font-display text-[10px] font-bold">
            GYM
          </span>
        </p>
      )}
    </div>
  );
}
