'use client';

import type { ReactNode } from 'react';
import {
  BrandMark,
  Button,
  Carregando,
  EmptyState,
  ListRow,
  Skeleton,
  StatTile,
  StatTiles,
  cn,
} from '@burpay/ui';
import { formatarData, formatarDiaDaSemana, formatarHora } from '@burpay/ui/formatos';
import { Carteira, PessoaMais, Pessoas, type Icone } from '@burpay/ui/icones';
import { useHojeDaRecepcao } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode, useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela } from '../aluno/estados';
import { CascaDaEquipe } from './casca';
import { TOM_NO_BALCAO } from './apresentacao';

/** /front-desk: o balcão do dia, quem está chegando e o que resolver (quadro recepcao/Hoje). */
export function HojeDaRecepcaoTela() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao().data;
  const agora = useAgora();
  const hoje = useHojeDaRecepcao();
  const cadastra = usePode('alunos:editar');
  const recebe = usePode('pagamentos:baixar');
  const encaixa = usePode('checkin:encaixar');
  const proxima = hoje.data?.proxima;

  return (
    <CascaDaEquipe aba="hoje">
      <header className="flex items-center gap-3">
        <BrandMark sigla={academia.marca.sigla} tamanho="medio" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            Recepção · {formatarDiaDaSemana(agora)}, {formatarData(agora)}
          </span>
          <h1 className="m-0 truncate font-display text-[30px] leading-none font-extrabold uppercase">
            Oi, {sessao?.apelido}
          </h1>
        </span>
      </header>

      {hoje.isPending ? (
        <Carregando rotulo="Carregando o balcão">
          <Skeleton className="h-[74px] w-full" />
          <Skeleton className="h-20 w-full rounded-card" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </Carregando>
      ) : hoje.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o balcão."
          erro={hoje.error}
          refazer={() => void hoje.refetch()}
        />
      ) : (
        <>
          <StatTiles>
            <StatTile valor={hoje.data.checkinsHoje} rotulo="check-ins hoje" />
            <StatTile valor={hoje.data.primeiras} rotulo="primeiras aulas" />
            <StatTile valor={hoje.data.bloqueados} rotulo="bloqueados" />
          </StatTiles>

          <nav aria-label="Ações do balcão" className="grid grid-cols-3 gap-2">
            {cadastra ? (
              <Atalho para="/front-desk/sign-up" icone={PessoaMais} destaque>
                Novo aluno
              </Atalho>
            ) : null}
            {recebe ? (
              <Atalho para="/front-desk/payment" icone={Carteira}>
                Receber
              </Atalho>
            ) : null}
            {encaixa && proxima ? (
              <Atalho para={`/coach/classes/${proxima.aulaId}?sheet=walk-in`} icone={Pessoas}>
                Encaixar
              </Atalho>
            ) : null}
          </nav>

          {proxima ? (
            <section
              aria-label={`Chegando para as ${formatarHora(proxima.inicio)}`}
              className="flex flex-col"
            >
              <div className="flex items-baseline justify-between pb-1">
                <h2 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
                  Chegando · {formatarHora(proxima.inicio)}
                </h2>
                <LinkAcademia
                  href={`/coach/classes/${proxima.aulaId}`}
                  className="flex min-h-11 items-center text-[13px] font-semibold text-accent-ink"
                >
                  {proxima.ocupadas}
                  {proxima.capacidade !== null ? ` de ${proxima.capacidade}` : ''} · ver lista
                </LinkAcademia>
              </div>
              {hoje.data.chegando.length ? (
                <ul className="m-0 list-none p-0">
                  {hoje.data.chegando.map((p) => (
                    <li key={p.contaId}>
                      <ListRow
                        nome={p.nome}
                        iniciais={p.iniciais}
                        cor={p.corAvatar}
                        etiqueta={p.texto}
                        tom={TOM_NO_BALCAO[p.situacao]}
                        acao={
                          p.situacao === 'bloqueado' && recebe ? (
                            <Button
                              variante="perigo"
                              contorno
                              tamanho="pequeno"
                              render={
                                <LinkAcademia href={`/front-desk/payment?student=${p.contaId}`} />
                              }
                            >
                              Receber
                            </Button>
                          ) : p.situacao === 'termo' ? (
                            <Button
                              variante="secundario"
                              tamanho="pequeno"
                              render={<LinkAcademia href={`/coach/students/${p.contaId}`} />}
                            >
                              Ver
                            </Button>
                          ) : undefined
                        }
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="m-0 text-[13px] text-text-muted">Ninguém reservou ainda.</p>
              )}
            </section>
          ) : (
            <EmptyState
              tamanho="bloco"
              objeto="kettlebell"
              titulo="Sem mais aulas hoje"
              texto="O balcão fecha o dia. Amanhã a lista começa cedo."
              acao={
                recebe ? (
                  <Button
                    variante="secundario"
                    render={<LinkAcademia href="/front-desk/payment" />}
                  >
                    Ver cobranças
                  </Button>
                ) : undefined
              }
            />
          )}
        </>
      )}
    </CascaDaEquipe>
  );
}

function Atalho({
  para,
  icone: I,
  destaque,
  children,
}: {
  para: string;
  icone: Icone;
  destaque?: boolean;
  children: ReactNode;
}) {
  return (
    <LinkAcademia
      href={para}
      className={cn(
        'flex min-h-20 flex-col items-start justify-between gap-2 rounded-card border border-solid p-3 font-display text-[15px] leading-none font-bold uppercase no-underline',
        destaque ? 'border-accent bg-accent text-on-accent' : 'border-border bg-surface text-text',
      )}
    >
      <I tamanho={22} />
      {children}
    </LinkAcademia>
  );
}
