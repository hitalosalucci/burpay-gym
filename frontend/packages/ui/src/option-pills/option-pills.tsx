'use client';

import { Toggle } from '@base-ui/react/toggle';
import { ToggleGroup } from '@base-ui/react/toggle-group';
import { cn } from '../cn';

export interface Pilula<V extends string> {
  valor: V;
  rotulo: string;
  /** `atencao` pinta o escolhido de amarelo (resposta "Sim" na saúde). */
  tom?: 'neutro' | 'atencao';
}

export interface OptionPillsProps<V extends string> {
  /** Pergunta. Vira a legenda do grupo. */
  rotulo: string;
  opcoes: readonly Pilula<V>[];
  /** null: ainda sem resposta. */
  valor: V | null;
  aoMudar: (valor: V) => void;
  /** `faixa`: as opções dividem a largura (Não/Sim, tamanhos). */
  layout?: 'quebra' | 'faixa';
  erro?: string;
  className?: string;
}

/** Pergunta de escolha única com respostas em pílulas (formulário do cadastro, saúde). */
export function OptionPills<V extends string>({
  rotulo,
  opcoes,
  valor,
  aoMudar,
  layout = 'quebra',
  erro,
  className,
}: OptionPillsProps<V>) {
  return (
    <fieldset className={cn('m-0 flex min-w-0 flex-col gap-2.5 border-0 p-0', className)}>
      <legend className="float-left mb-2.5 w-full p-0 text-[15px] leading-[1.35] font-semibold text-text">
        {rotulo}
      </legend>
      <ToggleGroup
        value={valor ? [valor] : []}
        onValueChange={(novos) => {
          const novo = novos[0] as V | undefined;
          if (novo) aoMudar(novo);
        }}
        className={cn(
          'flex gap-2',
          layout === 'faixa' ? 'grid auto-cols-fr grid-flow-col' : 'flex-wrap',
        )}
      >
        {opcoes.map((o) => (
          <Toggle
            key={o.valor}
            value={o.valor}
            className={cn(
              'h-11 cursor-pointer rounded-ctl border border-solid border-border-strong bg-transparent px-4 font-body text-[15px] font-semibold text-text',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink',
              o.tom === 'atencao'
                ? 'data-pressed:border-warning data-pressed:bg-warning data-pressed:text-on-notice tema-claro:data-pressed:bg-warning-soft tema-claro:data-pressed:text-warning'
                : 'data-pressed:border-text data-pressed:bg-text data-pressed:text-bg',
            )}
          >
            {o.rotulo}
          </Toggle>
        ))}
      </ToggleGroup>
      {erro ? <p className="m-0 text-caption font-semibold text-danger">{erro}</p> : null}
    </fieldset>
  );
}
