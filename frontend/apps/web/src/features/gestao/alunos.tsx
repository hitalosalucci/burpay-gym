'use client';

import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { AlunoNaGestao } from '@burpay/contracts';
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
import { formatarData, formatarHaQuanto } from '@burpay/ui/formatos';
import { PessoaMais, SetaDireita } from '@burpay/ui/icones';
import { useAlunosDaGestao } from '@/data/gestao/gestao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela } from '../aluno/estados';
import { ROTULO_DA_ACAO, SituacaoDoAluno, baixarCsv, destinoDaAcao } from './apresentacao';
import { CabecalhoDaGestao, CascaDaGestao } from './casca';

const FILTROS = ['todos', 'em-dia', 'vencendo', 'atraso', 'cancelou'] as const;
type Filtro = (typeof FILTROS)[number];

const ROTULO_DO_FILTRO: [Filtro, string][] = [
  ['todos', 'Todos'],
  ['em-dia', 'Em dia'],
  ['vencendo', 'Vencendo'],
  ['atraso', 'Em atraso'],
  ['cancelou', 'Cancelaram'],
];

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

function passa(a: AlunoNaGestao, filtro: Filtro, busca: string) {
  const chave = a.situacao.chave;
  const ok =
    filtro === 'todos'
      ? chave !== 'cancelou'
      : filtro === 'atraso'
        ? chave === 'atraso' || chave === 'bloqueado'
        : chave === filtro;
  return ok && (!busca || semAcento(a.nome).includes(semAcento(busca)));
}

/** Barrinhas das 4 semanas: cheia com a meta batida, cinza abaixo, borda sem aula. */
function Semanas({ a }: { a: AlunoNaGestao }) {
  return (
    <span
      className="flex h-6 items-end gap-1"
      role="img"
      aria-label={`Aulas por semana: ${a.semanas.join(', ')}`}
    >
      {a.semanas.map((n, i) => (
        <span
          key={i}
          className={cn(
            'w-2.5 rounded-[1px]',
            n === 0 ? 'bg-border' : n >= a.meta.alvo ? 'bg-accent' : 'bg-text-muted',
          )}
          style={{ height: `${Math.max(3, Math.min(1, n / Math.max(4, a.meta.alvo)) * 24)}px` }}
        />
      ))}
    </span>
  );
}

/** /dashboard/students: todos os alunos com situação, frequência, meta e próxima cobrança. */
export function AlunosDaGestaoTela() {
  const alunos = useAlunosDaGestao();
  const cadastra = usePode('alunos:editar');
  const t = useAgora();
  const [{ busca, situacao }, setFiltros] = useQueryStates(
    {
      busca: parseAsString.withDefault(''),
      situacao: literalNaUrl(FILTROS).withDefault('todos'),
    },
    { urlKeys: { busca: 'search', situacao: 'status' } },
  );
  const todos = alunos.data ?? [];
  const lista = todos.filter((a) => passa(a, situacao, busca));
  const ativos = todos.filter((a) => a.situacao.chave !== 'cancelou');
  const novos = ativos.filter((a) => a.novo).length;
  const ultima = (a: AlunoNaGestao) =>
    a.ultimaPresenca ? formatarHaQuanto(a.ultimaPresenca, t) : 'Ainda não treinou';

  const exportar = () =>
    baixarCsv('alunos.csv', [
      ['Nome', 'Plano', 'Situação', 'Última presença', 'Aulas nas 4 semanas', 'Próxima cobrança'],
      ...lista.map((a) => [
        a.nome,
        a.plano ?? '',
        a.situacao.texto,
        a.ultimaPresenca ? formatarData(a.ultimaPresenca) : '',
        a.semanas.join(' '),
        a.proximaCobranca.texto,
      ]),
    ]);

  return (
    <CascaDaGestao secao="alunos">
      <CabecalhoDaGestao
        sobre={
          alunos.data
            ? `${ativos.length} ativos · ${novos} ${novos === 1 ? 'novo' : 'novos'} no mês`
            : 'Alunos'
        }
        titulo="Alunos"
        acoes={
          <>
            <Button
              variante="secundario"
              tamanho="pequeno"
              className="hidden lg:inline-flex"
              disabled={!lista.length}
              onClick={exportar}
            >
              Exportar CSV
            </Button>
            {cadastra ? (
              <Button
                tamanho="pequeno"
                icone={<PessoaMais tamanho={18} />}
                render={<LinkAcademia href="/front-desk/sign-up" />}
              >
                NOVO ALUNO
              </Button>
            ) : null}
          </>
        }
      />
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
        <SearchField
          rotulo="Buscar aluno"
          placeholder="Nome do aluno"
          className="lg:max-w-sm lg:flex-1"
          value={busca}
          onValueChange={(v) => void setFiltros({ busca: v || null })}
        />
        <Segmented
          rotulo="Situação"
          className="hidden lg:flex lg:w-auto"
          valor={situacao}
          aoMudar={(v) => void setFiltros({ situacao: v === 'todos' ? null : v })}
          opcoes={ROTULO_DO_FILTRO.map(([valor, rotulo]) => ({ valor, rotulo }))}
        />
        <div
          role="group"
          aria-label="Situação"
          className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 lg:hidden"
        >
          {ROTULO_DO_FILTRO.map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={situacao === valor}
              onClick={() => void setFiltros({ situacao: valor === 'todos' ? null : valor })}
              className={cn(
                'h-11 shrink-0 rounded-ctl border border-solid px-4 text-[15px] font-semibold whitespace-nowrap transition-colors',
                situacao === valor
                  ? 'border-text bg-text text-bg'
                  : 'border-border-strong bg-transparent text-text-muted',
              )}
            >
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      {alunos.isPending ? (
        <Carregando rotulo="Carregando os alunos">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </Carregando>
      ) : alunos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os alunos"
          erro={alunos.error}
          refazer={() => void alunos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          objeto="anilha"
          tamanho="bloco"
          titulo={todos.length ? 'Ninguém com esse filtro' : 'Nenhum aluno ainda'}
          texto={
            todos.length
              ? 'Mude a busca ou a situação para ver mais gente.'
              : 'Cadastre quem já treina com você.'
          }
          acao={
            todos.length ? (
              <Button variante="secundario" onClick={() => void setFiltros(null)}>
                Limpar filtros
              </Button>
            ) : cadastra ? (
              <Button render={<LinkAcademia href="/front-desk/sign-up" />}>CADASTRAR ALUNO</Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* Celular: cartões. */}
          <ul className="m-0 flex list-none flex-col gap-2 p-0 lg:hidden">
            {lista.map((a) => (
              <li key={a.contaId}>
                <LinkAcademia
                  href={destinoDaAcao(a)}
                  className="flex items-center gap-3 rounded-card border border-solid border-border bg-surface p-3 text-text no-underline active:bg-surface-raised"
                >
                  <Avatar nome={a.nome} iniciais={a.iniciais} cor={a.corAvatar} tamanho={44} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-[16px] font-semibold">{a.nome}</span>
                    <SituacaoDoAluno a={a} className="text-[13px]" />
                    <span className="truncate text-[13px] text-text-muted">
                      {a.proximaCobranca.texto}
                    </span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <Semanas a={a} />
                    <span className="text-[12px] text-text-muted tabular-nums">
                      {a.meta.feitas}/{a.meta.alvo}
                    </span>
                  </span>
                  <SetaDireita tamanho={18} className="shrink-0 text-text-muted" />
                </LinkAcademia>
              </li>
            ))}
          </ul>

          {/* Desktop: tabela. */}
          <div className="hidden overflow-x-auto rounded-card border border-solid border-border bg-surface lg:block">
            <table className="w-full border-collapse text-left text-[15px]">
              <thead>
                <tr className="text-[12px] tracking-[1px] text-text-muted uppercase">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Aluno
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Plano
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Situação
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Última presença
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    4 semanas
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Meta
                  </th>
                  <th scope="col" className="px-3 py-3 font-semibold">
                    Próxima cobrança
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    <span className="sr-only">Ação</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {lista.map((a) => (
                  <tr
                    key={a.contaId}
                    className="border-t border-solid border-border transition-colors hover:bg-surface-raised"
                  >
                    <td className="px-4 py-2.5">
                      <span className="flex items-center gap-2.5">
                        <Avatar
                          nome={a.nome}
                          iniciais={a.iniciais}
                          cor={a.corAvatar}
                          tamanho={32}
                        />
                        <span className="font-semibold">{a.nome}</span>
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-text-muted">{a.plano ?? '—'}</td>
                    <td className="px-3 py-2.5">
                      <SituacaoDoAluno a={a} />
                    </td>
                    <td className="px-3 py-2.5 text-text-muted">{ultima(a)}</td>
                    <td className="px-3 py-2.5">
                      <Semanas a={a} />
                    </td>
                    <td className="px-3 py-2.5 tabular-nums">
                      {a.meta.feitas}/{a.meta.alvo}
                    </td>
                    <td className="px-3 py-2.5 text-text-muted tabular-nums">
                      {a.proximaCobranca.texto}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <LinkAcademia
                        href={destinoDaAcao(a)}
                        className={cn(
                          'inline-flex h-11 items-center rounded-ctl border border-solid px-3 text-[14px] font-semibold no-underline hover:bg-surface-raised',
                          a.acao === 'cobrar'
                            ? 'border-danger text-danger'
                            : 'border-border text-text',
                        )}
                      >
                        {ROTULO_DA_ACAO[a.acao]}
                      </LinkAcademia>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="m-0 text-[13px] text-text-muted">
            Mostrando {lista.length} de {ativos.length} alunos ativos
          </p>
        </>
      )}
    </CascaDaGestao>
  );
}
