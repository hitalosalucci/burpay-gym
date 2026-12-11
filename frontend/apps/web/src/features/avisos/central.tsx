'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { CategoriaAviso } from '@burpay/contracts';
import {
  Button,
  CATEGORIAS_DE_AVISO,
  Carregando,
  ChipGroup,
  EmptyState,
  SeloDeAviso,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { formatarHaQuanto } from '@burpay/ui/formatos';
import { useAvisos, useMarcarTodosLidos } from '@/data/avisos/avisos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';

const TIPOS = ['todos', 'geral', 'aula', 'evento', 'pagamento', 'treino', 'lembrete'] as const;

/** /notices: central de avisos, com filtro por tipo na URL. */
export function CentralDeAvisos() {
  const { academia } = useAcademiaAtual();
  const avisos = useAvisos();
  const marcar = useMarcarTodosLidos();
  const agora = useAgora();
  const { mostrar } = useToast();
  const [tipo, setTipo] = useQueryState('type', literalNaUrl(TIPOS).withDefault('todos'));
  const lista = (avisos.data ?? []).filter((a) => tipo === 'todos' || a.categoria === tipo);
  const naoLidos = (avisos.data ?? []).filter((a) => !a.lido).length;

  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/"
        rotuloVoltar="Voltar ao início"
        titulo="Avisos"
        acao={
          naoLidos ? (
            <Button
              tamanho="pequeno"
              variante="fantasma"
              carregando={marcar.isPending}
              onClick={() =>
                marcar.mutate(undefined, {
                  onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                })
              }
            >
              Marcar lidos
            </Button>
          ) : undefined
        }
      />
      <ChipGroup
        rotulo="Filtrar por tipo"
        valor={tipo}
        aoMudar={(t) => void setTipo(t === 'todos' ? null : t)}
        opcoes={TIPOS.map((t) => ({
          valor: t,
          rotulo: t === 'todos' ? 'Todos' : CATEGORIAS_DE_AVISO[t as CategoriaAviso].rotulo,
        }))}
      />
      {avisos.isPending ? (
        <Carregando rotulo="Carregando os avisos">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </Carregando>
      ) : avisos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os avisos."
          erro={avisos.error}
          refazer={() => void avisos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          objeto="cone"
          titulo={tipo === 'todos' ? 'Nenhum aviso por aqui' : 'Nada deste tipo'}
          texto={`Quando a ${academia.marca.nomeCurto} mandar, aparece aqui.`}
          acao={
            tipo === 'todos' ? (
              <Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>
            ) : (
              <Button onClick={() => void setTipo(null)}>VER TODOS</Button>
            )
          }
        />
      ) : (
        <ul data-entrada className="m-0 flex list-none flex-col p-0">
          {lista.map((a) => (
            <li key={a.id}>
              <LinkAcademia
                href={`/notices/${a.id}`}
                className="flex gap-3 border-b border-solid border-border py-3.5 text-text no-underline"
              >
                <SeloDeAviso categoria={a.categoria} tamanho={36} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="flex justify-between gap-2 text-[11px] font-semibold tracking-[1px] text-text-muted">
                    <span>{CATEGORIAS_DE_AVISO[a.categoria].rotulo.toUpperCase()}</span>
                    <span className="font-normal tracking-normal">
                      {formatarHaQuanto(a.publicadoEm, agora)}
                    </span>
                  </span>
                  <span
                    className={cn(
                      'text-[15px] leading-[1.3]',
                      a.lido ? 'font-medium' : 'font-bold',
                    )}
                  >
                    {a.titulo}
                  </span>
                  <span className="truncate text-[13px] text-text-muted">{a.resumo}</span>
                  {a.pedeConfirmacao && !a.confirmadoEm ? (
                    <span className="text-[12px] font-semibold text-accent-ink">
                      Pede confirmação de leitura
                    </span>
                  ) : null}
                </span>
                {!a.lido ? (
                  <span
                    aria-label="Não lido"
                    role="img"
                    className="mt-1.5 size-2.5 shrink-0 rounded-full bg-accent"
                  />
                ) : null}
              </LinkAcademia>
            </li>
          ))}
        </ul>
      )}
    </TelaInterna>
  );
}
