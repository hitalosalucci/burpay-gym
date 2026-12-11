'use client';

import { useState } from 'react';
import { BrandMark, Button, cn } from '@burpay/ui';
import { useSalvarMeta } from '@/data/cadastro/cadastro.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { Stepper } from '@burpay/ui';
import { TelaDoPasso, useFluxoDoCadastro, usePrecisaDeConta } from './fluxo';

export const META_MIN = 2;
export const META_MAX = 6;
const MIN = META_MIN;
const MAX = META_MAX;
const LETRAS = ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'];
/** Dias de exemplo para cada meta, de segunda (0) a domingo (6). */
const EXEMPLO: Record<number, number[]> = {
  2: [1, 3],
  3: [0, 2, 4],
  4: [0, 1, 3, 4],
  5: [0, 1, 2, 3, 4],
  6: [0, 1, 2, 3, 4, 5],
};

function dica(meta: number, nome: string): string {
  return (
    {
      2: 'Duas vezes por semana já cria rotina. Dá para subir quando quiser.',
      3: `Três treinos por semana é a meta mais comum na ${nome}.`,
      4: 'Quatro dias: lembramos você na quinta se faltar treino para bater a meta.',
      5: 'Cinco dias pede descanso planejado. O coach pode ajustar com você.',
      6: 'Seis dias é ritmo de atleta. Combine o volume com o seu coach.',
    }[meta] ?? ''
  );
}

/** Passo 4: meta da semana. Conta na sequência (chama) e nos lembretes. */
export function Meta() {
  const temConta = usePrecisaDeConta();
  const fluxo = useFluxoDoCadastro();
  return (
    <TelaDoPasso
      passo="meta"
      voltar="/sign-up/details"
      pular={{ href: '/sign-up/health' }}
      carregando={!temConta || fluxo.carregando}
    >
      <EscolherMeta inicial={fluxo.rascunho.meta} />
    </TelaDoPasso>
  );
}

function EscolherMeta({ inicial }: { inicial: number | null }) {
  const { academia } = useAcademiaAtual();
  const fluxo = useFluxoDoCadastro();
  const salvarMeta = useSalvarMeta();
  const minimo = Math.max(MIN, academia.regras.metaMinimaSemanal);
  const [meta, setMeta] = useState(Math.min(MAX, Math.max(minimo, inicial ?? 3)));

  async function continuar() {
    await salvarMeta.mutateAsync(meta);
    await fluxo.seguir({ meta }, 'saude');
  }

  return (
    <div className="flex flex-1 flex-col gap-5">
      <p className="m-0 flex items-center gap-2.5">
        <BrandMark sigla={academia.marca.sigla} className="size-8 text-[15px]" />
        <span className="font-display text-[18px] font-bold tracking-[.5px] uppercase">
          {academia.marca.nome}
        </span>
      </p>
      <div className="flex flex-col gap-2.5">
        <h1 className="m-0 font-display text-[40px] leading-[.95] font-extrabold uppercase">
          Quantos dias por semana você quer treinar?
        </h1>
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">Dá para mudar depois.</p>
      </div>
      <QuadroDaMeta meta={meta} min={minimo} max={MAX} aoMudar={setMeta} />
      <Button
        bloco
        className="mt-auto"
        onClick={() => void continuar()}
        carregando={salvarMeta.isPending || fluxo.salvando}
      >
        CONTINUAR
      </Button>
    </div>
  );
}

/** Stepper da meta com a semana de exemplo e a dica. Usado no cadastro e na conta. */
export function QuadroDaMeta({
  meta,
  min,
  max,
  aoMudar,
}: {
  meta: number;
  min: number;
  max: number;
  aoMudar: (meta: number) => void;
}) {
  const { academia } = useAcademiaAtual();
  const dias = EXEMPLO[meta] ?? [];
  return (
    <>
      <Stepper
        valor={meta}
        min={min}
        max={max}
        aoMudar={aoMudar}
        unidade="dias por semana"
        rotuloMenos="Menos um dia"
        rotuloMais="Mais um dia"
      />
      <div className="flex flex-col gap-2">
        <div aria-hidden className="grid grid-cols-7 gap-1.5">
          {LETRAS.map((l, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <div
                className={cn(
                  'h-10 w-full rounded-ctl border border-solid',
                  dias.includes(i) ? 'border-accent bg-accent' : 'border-border bg-transparent',
                )}
              />
              <span className="text-[12px] font-semibold text-text-muted">{l}</span>
            </div>
          ))}
        </div>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted" aria-live="polite">
          {dica(meta, academia.marca.nomeCurto)}
        </p>
      </div>
    </>
  );
}
