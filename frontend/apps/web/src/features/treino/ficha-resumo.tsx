'use client';

import { Button, Carregando, EmptyState, Skeleton } from '@burpay/ui';
import { formatarData, formatarDiaDaSemana, formatarKg } from '@burpay/ui/formatos';
import { useExecucaoDaFicha, useFichaCompleta } from '@/data/treinos/treinos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela } from '../aluno/estados';

/** /workout na academia sem WOD: a ficha do aluno e o botão para treinar. */
export function FichaDaSemana() {
  const agora = useAgora();
  const ficha = useFichaCompleta();
  const execucao = useExecucaoDaFicha();
  return (
    <>
      <header className="flex flex-col gap-0.5">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
          {formatarDiaDaSemana(agora)} · {formatarData(agora)}
        </span>
        <h1 className="m-0 font-display text-[36px] leading-none font-extrabold">SUA FICHA</h1>
      </header>
      {ficha.isPending ? (
        <Carregando rotulo="Carregando sua ficha">
          <Skeleton className="h-24 w-full rounded-card" />
          <Skeleton className="h-64 w-full rounded-card" />
        </Carregando>
      ) : ficha.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a ficha."
          erro={ficha.error}
          refazer={() => void ficha.refetch()}
        />
      ) : !ficha.data ? (
        <EmptyState
          objeto="kettlebell"
          titulo="Sua ficha ainda não saiu"
          texto="O professor monta a ficha depois da avaliação. Fale com a recepção para agendar."
          acao={<Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>}
        />
      ) : (
        <>
          <section className="flex flex-col gap-1 rounded-card bg-text px-4 py-3.5 text-bg">
            <span className="text-[12px] font-semibold tracking-[1px] opacity-70">
              {ficha.data.itens.length} EXERCÍCIOS · {ficha.data.duracaoMin} MIN
            </span>
            <span className="font-display text-[30px] leading-none font-extrabold uppercase">
              {ficha.data.nome} · {ficha.data.foco}
            </span>
            <span className="text-[13px] opacity-70">{ficha.data.autoria}</span>
          </section>
          <ol className="m-0 flex list-none flex-col p-0">
            {ficha.data.itens.map((ex, i) => {
              const feitas = execucao.data?.feitas[ex.id] ?? 0;
              return (
                <li
                  key={ex.id}
                  className="flex items-center gap-3 border-b border-solid border-border py-3"
                >
                  <span className="w-6 font-display text-[20px] font-bold text-text-muted tabular-nums">
                    {i + 1}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="font-semibold">{ex.nome}</span>
                    <span className="text-[13px] text-text-muted">
                      {ex.series} × {ex.repeticoes}
                      {ex.cargaKg
                        ? ` · ${formatarKg(execucao.data?.cargas[ex.id] ?? ex.cargaKg)}`
                        : ''}
                    </span>
                  </span>
                  {feitas ? (
                    <span className="text-[12px] font-semibold text-accent-ink tabular-nums">
                      {feitas}/{ex.series}
                    </span>
                  ) : null}
                </li>
              );
            })}
          </ol>
          <Button bloco className="mt-auto" render={<LinkAcademia href="/workout/program" />}>
            {execucao.data?.concluidaEm
              ? 'VER O TREINO DE HOJE'
              : execucao.data
                ? 'CONTINUAR TREINO'
                : 'COMEÇAR TREINO'}
          </Button>
        </>
      )}
    </>
  );
}
