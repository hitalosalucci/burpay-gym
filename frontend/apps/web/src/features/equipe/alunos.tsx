'use client';

import { useDeferredValue } from 'react';
import { parseAsString, useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { AlunoDaEquipe } from '@burpay/contracts';
import {
  Avatar,
  Button,
  Carregando,
  EmptyState,
  SearchField,
  Segmented,
  Skeleton,
  cn,
} from '@burpay/ui';
import { plural } from '@burpay/ui/formatos';
import { PessoaMais, SetaDireita } from '@burpay/ui/icones';
import { useAlunosDaEquipe } from '@/data/equipe/equipe.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela } from '../aluno/estados';
import { CascaDaEquipe } from './casca';

const FILTROS = ['todos', 'hoje', 'risco', 'novos'] as const;
type Filtro = (typeof FILTROS)[number];

const TONS = {
  perigo: 'text-danger',
  atencao: 'text-warning',
  info: 'text-info',
  neutro: 'text-text-muted',
} as const;

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** /coach/students: busca, filtros e a frequência das 4 semanas (quadro professor/Alunos). */
export function AlunosDaEquipe() {
  const alunos = useAlunosDaEquipe();
  const cadastra = usePode('alunos:editar');
  const [filtro, setFiltro] = useQueryState('filter', literalNaUrl(FILTROS).withDefault('todos'));
  const [q, setQ] = useQueryState('q', parseAsString.withDefault(''));
  const termo = semAcento(useDeferredValue(q).trim());
  const todos = alunos.data ?? [];
  const lista = todos.filter(
    (a) =>
      (filtro === 'todos' || a.grupos.includes(filtro)) &&
      (!termo || semAcento(a.nome).includes(termo)),
  );
  const contar = (f: Filtro) => todos.filter((a) => f === 'todos' || a.grupos.includes(f)).length;

  return (
    <CascaDaEquipe aba="alunos">
      <header className="flex items-end justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">
            Alunos
          </h1>
          <span className="text-[14px] text-text-muted">
            {alunos.data ? plural(todos.length, 'ativo', 'ativos') : ' '}
          </span>
        </span>
        {cadastra ? (
          <Button tamanho="pequeno" render={<LinkAcademia href="/front-desk/sign-up" />}>
            <PessoaMais tamanho={18} /> NOVO
          </Button>
        ) : null}
      </header>
      <SearchField
        rotulo="Buscar aluno"
        placeholder="Nome do aluno"
        value={q}
        onValueChange={(v) => void setQ(v || null)}
        autoComplete="off"
      />
      <Segmented
        rotulo="Filtrar alunos"
        valor={filtro}
        aoMudar={(v) => void setFiltro(v === 'todos' ? null : v)}
        opcoes={[
          { valor: 'todos', rotulo: 'Todos' },
          { valor: 'hoje', rotulo: 'Hoje' },
          { valor: 'risco', rotulo: alunos.data ? `Em risco · ${contar('risco')}` : 'Em risco' },
          { valor: 'novos', rotulo: 'Novos' },
        ]}
      />

      {alunos.isPending ? (
        <Carregando rotulo="Carregando os alunos">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Carregando>
      ) : alunos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os alunos."
          erro={alunos.error}
          refazer={() => void alunos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          tamanho="bloco"
          objeto="cone"
          titulo={
            termo
              ? `Ninguém com “${q.trim()}”`
              : filtro === 'risco'
                ? 'Ninguém em risco'
                : filtro === 'novos'
                  ? 'Nenhum aluno novo'
                  : filtro === 'hoje'
                    ? 'Ninguém com aula hoje'
                    : 'Nenhum aluno ainda'
          }
          texto={
            termo
              ? 'Confira o nome ou limpe a busca.'
              : filtro === 'risco'
                ? 'Todo mundo treinando no ritmo.'
                : 'Cadastre alguém no balcão para começar.'
          }
          acao={
            termo || filtro !== 'todos' ? (
              <Button
                variante="secundario"
                onClick={() => {
                  void setQ(null);
                  void setFiltro(null);
                }}
              >
                Ver todos
              </Button>
            ) : cadastra ? (
              <Button render={<LinkAcademia href="/front-desk/sign-up" />}>CADASTRAR ALUNO</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ul className="m-0 list-none p-0" aria-label="Alunos">
            {lista.map((a) => (
              <li key={a.contaId}>
                <LinhaDoAluno a={a} />
              </li>
            ))}
          </ul>
          <p className="m-0 text-[12px] text-text-muted">
            Barras: presenças por semana nas últimas 4 semanas.
          </p>
        </>
      )}
    </CascaDaEquipe>
  );
}

function LinhaDoAluno({ a }: { a: AlunoDaEquipe }) {
  const maior = Math.max(4, ...a.semanas);
  return (
    <LinkAcademia
      href={`/coach/students/${a.contaId}`}
      className="flex min-h-14 items-center gap-2.5 border-t border-solid border-border py-2 text-text no-underline"
    >
      <Avatar nome={a.nome} iniciais={a.iniciais} cor={a.corAvatar} tamanho={36} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold">{a.nome}</span>
        <span className={cn('truncate text-[12px]', TONS[a.situacao.tom])}>{a.situacao.texto}</span>
      </span>
      <span
        role="img"
        aria-label={`Presenças por semana: ${a.semanas.join(', ')}`}
        className="flex h-7 items-end gap-[3px]"
      >
        {a.semanas.map((n, i) => (
          <span
            key={i}
            className={cn(
              'w-[6px] rounded-[2px]',
              n === 0 ? 'bg-border' : n >= 3 ? 'bg-accent' : 'bg-text-muted',
            )}
            style={{ height: `${Math.max(3, (n / maior) * 28)}px` }}
          />
        ))}
      </span>
      <SetaDireita tamanho={16} className="text-text-muted" />
    </LinkAcademia>
  );
}
