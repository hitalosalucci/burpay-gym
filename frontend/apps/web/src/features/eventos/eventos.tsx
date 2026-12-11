'use client';

import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { Evento } from '@burpay/contracts';
import { Button, Carregando, EmptyState, Segmented, Skeleton, StatusChip, cn } from '@burpay/ui';
import { formatarData, formatarDiaCurto, formatarHora, formatarMesAno } from '@burpay/ui/formatos';
import { useEventos } from '@/data/eventos/eventos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { inscricaoAberta, precoDoEvento, vagasRestantes } from './apresentacao';

const ABAS = ['proximos', 'minhas'] as const;

/** /events: próximos eventos e as inscrições do aluno. */
export function Eventos() {
  const { academia } = useAcademiaAtual();
  const eventos = useEventos();
  const [aba, setAba] = useQueryState('tab', literalNaUrl(ABAS).withDefault('proximos'));
  const lista = (eventos.data ?? []).filter((e) => aba === 'proximos' || e.minhaInscricao);

  return (
    <TelaInterna>
      <TopoDaTela voltar="/" rotuloVoltar="Voltar ao início" titulo="Eventos" />
      <Segmented
        rotulo="Eventos"
        valor={aba}
        aoMudar={(v) => void setAba(v === 'proximos' ? null : v)}
        opcoes={[
          { valor: 'proximos', rotulo: 'Próximos' },
          { valor: 'minhas', rotulo: 'Minhas inscrições' },
        ]}
      />
      {eventos.isPending ? (
        <Carregando rotulo="Carregando os eventos">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-card" />
          ))}
        </Carregando>
      ) : eventos.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir os eventos."
          erro={eventos.error}
          refazer={() => void eventos.refetch()}
        />
      ) : !lista.length ? (
        <EmptyState
          objeto="cone"
          titulo={aba === 'minhas' ? 'Você ainda não se inscreveu' : 'Nenhum evento marcado'}
          texto={
            aba === 'minhas'
              ? 'Escolha um evento em Próximos.'
              : `Quando a ${academia.marca.nomeCurto} marcar um, ele aparece aqui.`
          }
          acao={
            aba === 'minhas' ? (
              <Button onClick={() => void setAba(null)}>VER PRÓXIMOS</Button>
            ) : (
              <Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>
            )
          }
        />
      ) : (
        <ul data-entrada className="m-0 flex list-none flex-col gap-2.5 p-0">
          {lista.map((e) => (
            <li key={e.id}>
              <CartaoDoEvento e={e} />
            </li>
          ))}
        </ul>
      )}
    </TelaInterna>
  );
}

function CartaoDoEvento({ e }: { e: Evento }) {
  const agora = useAgora();
  const minha = e.minhaInscricao;
  const vagas = vagasRestantes(e);
  return (
    <LinkAcademia
      href={`/events/${e.id}`}
      className={cn(
        'flex gap-3.5 rounded-card border border-solid bg-surface p-3 text-text no-underline',
        minha ? 'border-accent' : 'border-border',
      )}
    >
      <span
        className={cn(
          'flex w-14 shrink-0 flex-col items-center justify-center rounded-ctl py-1.5',
          minha ? 'bg-accent text-on-accent' : 'bg-surface-raised',
        )}
      >
        <span className="text-[11px] font-semibold tracking-[1px]">
          {formatarDiaCurto(e.inicio)}
        </span>
        <span className="font-display text-[30px] leading-none font-extrabold">
          {formatarData(e.inicio).slice(0, 2)}
        </span>
        <span className="text-[11px] font-semibold tracking-[1px]">
          {formatarMesAno(e.inicio).slice(0, 3)}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="font-display text-[20px] leading-tight font-bold uppercase">
          {e.titulo}
        </span>
        <span className="text-[13px] leading-[1.35] text-text-muted">
          {formatarHora(e.inicio)} · {e.resumo}
        </span>
        <span className="flex items-center gap-2 pt-0.5">
          <span className="text-[14px] font-semibold">{precoDoEvento(e)}</span>
          {minha ? (
            <StatusChip tom={minha.status === 'confirmada' ? 'sucesso' : 'atencao'}>
              {minha.status === 'confirmada' ? 'Inscrito' : 'Falta pagar'}
            </StatusChip>
          ) : !inscricaoAberta(e, agora) ? (
            <StatusChip tom="neutro">Encerrado</StatusChip>
          ) : vagas === 0 ? (
            <StatusChip tom="perigo">Esgotado</StatusChip>
          ) : vagas !== null ? (
            <span
              className={cn(
                'text-[13px]',
                vagas <= 5 ? 'font-semibold text-warning' : 'text-text-muted',
              )}
            >
              {vagas === 1 ? '1 vaga' : `${vagas} vagas`}
            </span>
          ) : null}
        </span>
      </span>
    </LinkAcademia>
  );
}
