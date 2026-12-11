'use client';

import { useState } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';
import type { ExecucaoDaFicha, FichaCompleta } from '@burpay/contracts';
import { diaISO } from '@burpay/contracts/regras';
import { Button, Carregando, EmptyState, IconButton, Skeleton, cn } from '@burpay/ui';
import { Check, Fechar, Mais, Menos } from '@burpay/ui/icones';
import { formatarKg, formatarTempo, plural } from '@burpay/ui/formatos';
import {
  useExecucaoDaFicha,
  useFichaCompleta,
  useSalvarExecucao,
} from '@/data/treinos/treinos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela, TelaInterna } from '../aluno/estados';

/** /workout/program: ficha em execução, um exercício por vez, com descanso entre séries. */
export function FichaEmExecucao() {
  const ficha = useFichaCompleta();
  const execucao = useExecucaoDaFicha();
  if (ficha.isPending || execucao.isPending) {
    return (
      <TelaInterna>
        <Carregando rotulo="Carregando o treino">
          <Skeleton className="h-12 w-2/3" />
          <Skeleton className="h-72 w-full rounded-card" />
        </Carregando>
      </TelaInterna>
    );
  }
  if (ficha.isError || execucao.isError) {
    return (
      <TelaInterna>
        <ErroDaTela
          titulo="Não deu para abrir o treino."
          erro={ficha.error ?? execucao.error}
          refazer={() => {
            void ficha.refetch();
            void execucao.refetch();
          }}
        />
      </TelaInterna>
    );
  }
  if (!ficha.data) {
    return (
      <TelaInterna>
        <EmptyState
          tamanho="tela"
          objeto="kettlebell"
          titulo="Sem ficha por enquanto"
          texto="O professor monta a ficha depois da avaliação."
          acao={<Button render={<LinkAcademia href="/workout" />}>VOLTAR</Button>}
        />
      </TelaInterna>
    );
  }
  return <Execucao ficha={ficha.data} execucao={execucao.data} />;
}

function Execucao({ ficha, execucao }: { ficha: FichaCompleta; execucao: ExecucaoDaFicha | null }) {
  const agora = useAgora({ segundos: true });
  const salvar = useSalvarExecucao();
  const [numero, setNumero] = useQueryState('exercise', parseAsInteger.withDefault(1));
  const [descansoAte, setDescansoAte] = useState<number | null>(null);
  const indice = Math.min(Math.max(numero, 1), ficha.itens.length) - 1;
  const ex = ficha.itens[indice]!;
  const base: ExecucaoDaFicha = execucao ?? {
    fichaId: ficha.id,
    data: diaISO(agora),
    comecouEm: agora.toISOString(),
    feitas: {},
    cargas: {},
    concluidaEm: null,
  };
  const feitas = base.feitas[ex.id] ?? 0;
  const carga = base.cargas[ex.id] ?? ex.cargaKg;
  const minutos = execucao
    ? Math.max(0, Math.floor((agora.getTime() - Date.parse(execucao.comecouEm)) / 60_000))
    : 0;
  const restante = descansoAte ? Math.max(0, Math.ceil((descansoAte - agora.getTime()) / 1000)) : 0;
  const ultimo = indice === ficha.itens.length - 1;

  if (base.concluidaEm) return <Concluido ficha={ficha} execucao={base} />;

  function gravar(e: ExecucaoDaFicha) {
    salvar.mutate(e);
  }

  function marcarSerie(i: number) {
    const novo = i < feitas ? i : i + 1;
    gravar({ ...base, feitas: { ...base.feitas, [ex.id]: novo } });
    setDescansoAte(
      novo > feitas && novo < ex.series ? agora.getTime() + ex.descansoSeg * 1000 : null,
    );
  }

  function mudarCarga(delta: number) {
    if (carga === null) return;
    gravar({ ...base, cargas: { ...base.cargas, [ex.id]: Math.max(0.5, carga + delta) } });
  }

  return (
    <TelaInterna>
      <header className="flex items-center gap-3">
        <IconButton rotulo="Sair do treino" render={<LinkAcademia href="/workout" />}>
          <Fechar tamanho={22} />
        </IconButton>
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-display text-[20px] leading-tight font-bold uppercase">
            {ficha.nome} · {ficha.foco}
          </span>
          <span className="text-[13px] text-text-muted">
            Exercício {indice + 1} de {ficha.itens.length} · {minutos} min
          </span>
        </span>
      </header>
      <div
        aria-hidden
        className="grid gap-1"
        style={{ gridTemplateColumns: `repeat(${ficha.itens.length}, 1fr)` }}
      >
        {ficha.itens.map((x, i) => (
          <span
            key={x.id}
            className={cn(
              'h-1.5 rounded-full',
              (base.feitas[x.id] ?? 0) >= x.series
                ? 'bg-accent'
                : i === indice
                  ? 'bg-accent-ink'
                  : 'bg-border',
            )}
          />
        ))}
      </div>

      <section aria-label="Exercício atual" className="flex flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <span className="flex flex-col gap-1">
            <h1 className="m-0 font-display text-[34px] leading-[.95] font-extrabold uppercase">
              {ex.nome}
            </h1>
            {ex.dica ? <span className="text-[14px] text-text-muted">{ex.dica}</span> : null}
          </span>
        </div>
        {carga !== null ? (
          <div className="flex items-center justify-between rounded-card border border-solid border-border bg-surface px-3 py-2">
            <IconButton rotulo="Menos 2,5 kg" onClick={() => mudarCarga(-2.5)}>
              <Menos tamanho={20} />
            </IconButton>
            <span className="flex flex-col items-center">
              <span
                className="font-display text-[40px] leading-none font-extrabold tabular-nums"
                aria-live="polite"
              >
                {formatarKg(carga)}
              </span>
              <span className="text-[12px] text-text-muted">carga desta vez</span>
            </span>
            <IconButton rotulo="Mais 2,5 kg" onClick={() => mudarCarga(2.5)}>
              <Mais tamanho={20} />
            </IconButton>
          </div>
        ) : null}
        <ul className="m-0 flex list-none flex-col gap-2 p-0">
          {Array.from({ length: ex.series }, (_, i) => {
            const feita = i < feitas;
            const atual = i === feitas;
            return (
              <li key={i}>
                <button
                  type="button"
                  aria-pressed={feita}
                  onClick={() => marcarSerie(i)}
                  className={cn(
                    'flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-ctl border-solid px-3.5 text-left font-body text-text',
                    atual ? 'border-2 border-accent' : 'border border-border',
                    feita ? 'bg-accent-soft' : 'bg-bg',
                  )}
                >
                  <span className="font-display text-[18px] font-bold">SÉRIE {i + 1}</span>
                  <span className="flex-1 text-[14px] text-text-muted">
                    {ex.repeticoes === 'até a falha'
                      ? 'até a falha'
                      : `${ex.repeticoes} repetições`}
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      'flex size-7 items-center justify-center rounded-full border-2 border-solid',
                      feita ? 'border-accent bg-accent text-on-accent' : 'border-border-strong',
                    )}
                  >
                    {feita ? <Check tamanho={16} espessura={3} /> : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      {restante > 0 ? (
        <section
          aria-label="Descanso"
          className="flex items-center justify-between rounded-card bg-text px-4 py-3 text-bg"
        >
          <span className="flex flex-col">
            <span className="text-[12px] font-semibold tracking-[1px] opacity-70">DESCANSO</span>
            <span
              role="timer"
              className="font-display text-[36px] leading-none font-extrabold tabular-nums"
            >
              {formatarTempo(restante)}
            </span>
          </span>
          <span className="flex gap-2">
            <Button
              tamanho="pequeno"
              variante="secundario"
              className="border-bg text-bg"
              onClick={() => setDescansoAte((d) => (d ?? agora.getTime()) + 15_000)}
            >
              +15 s
            </Button>
            <Button
              tamanho="pequeno"
              variante="secundario"
              className="border-bg text-bg"
              onClick={() => setDescansoAte(null)}
            >
              Pular
            </Button>
          </span>
        </section>
      ) : null}

      {!ultimo ? (
        <section aria-label="Próximos" className="flex flex-col gap-1">
          <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">DEPOIS</span>
          {ficha.itens.slice(indice + 1, indice + 4).map((x) => (
            <div key={x.id} className="flex justify-between gap-3 text-[14px]">
              <span>{x.nome}</span>
              <span className="text-text-muted">
                {x.series} × {x.repeticoes}
                {x.cargaKg ? ` · ${formatarKg(x.cargaKg)}` : ''}
              </span>
            </div>
          ))}
        </section>
      ) : null}

      <div className="mt-auto flex gap-2">
        {indice > 0 ? (
          <Button variante="secundario" onClick={() => void setNumero(indice)}>
            Anterior
          </Button>
        ) : null}
        {ultimo ? (
          <Button
            bloco
            className="flex-1"
            onClick={() => gravar({ ...base, concluidaEm: agora.toISOString() })}
          >
            CONCLUIR TREINO
          </Button>
        ) : (
          <Button
            bloco
            className="flex-1"
            onClick={() => {
              setDescansoAte(null);
              void setNumero(indice + 2);
            }}
          >
            PRÓXIMO: {ficha.itens[indice + 1]!.nome.toUpperCase()}
          </Button>
        )}
      </div>
    </TelaInterna>
  );
}

function Concluido({ ficha, execucao }: { ficha: FichaCompleta; execucao: ExecucaoDaFicha }) {
  const series = Object.values(execucao.feitas).reduce((a, b) => a + b, 0);
  const total = ficha.itens.reduce((a, x) => a + x.series, 0);
  const minutos = execucao.concluidaEm
    ? Math.max(
        1,
        Math.round((Date.parse(execucao.concluidaEm) - Date.parse(execucao.comecouEm)) / 60_000),
      )
    : 0;
  return (
    <TelaInterna>
      <div className="flex flex-1 flex-col justify-center gap-4">
        <span className="flex size-[88px] -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent">
          <Check tamanho={48} espessura={3} />
        </span>
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold">TREINO FEITO.</h1>
        <p className="m-0 text-[16px] leading-[1.45] text-text-muted">
          {ficha.nome} · {ficha.foco}: {plural(series, 'série', 'séries')} de {total} em{' '}
          {plural(minutos, 'minuto', 'minutos')}. As cargas ficam guardadas para a próxima.
        </p>
      </div>
      <Button bloco render={<LinkAcademia href="/" />}>
        VOLTAR AO INÍCIO
      </Button>
      <Button bloco variante="fantasma" render={<LinkAcademia href="/progress" />}>
        Ver minha evolução
      </Button>
    </TelaInterna>
  );
}
