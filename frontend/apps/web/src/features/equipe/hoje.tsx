'use client';

import type { AulaDaEquipe } from '@burpay/contracts';
import {
  Avatar,
  Banner,
  Button,
  Carregando,
  EmptyState,
  Skeleton,
  SlotsMeter,
  StatTile,
  StatTiles,
  cn,
} from '@burpay/ui';
import {
  formatarData,
  formatarDiaDaSemana,
  formatarHora,
  plural,
  rotuloDoDia,
} from '@burpay/ui/formatos';
import { SetaDireita } from '@burpay/ui/icones';
import { publicacaoDoWod } from '@burpay/contracts/regras';
import { useHojeDoProfessor } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela } from '../aluno/estados';
import { CascaDaEquipe } from './casca';
import { aulaPassou, linhaDaAula, nomeDaModalidade, rotaDaAula } from './apresentacao';

export const maiuscula = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** "Quarta, 09/12". */
export const diaPorExtenso = (m: Date | string) =>
  `${maiuscula(formatarDiaDaSemana(m))}, ${formatarData(m)}`;

/** /professor: o dia do coach, aula por aula (quadro professor/Hoje). */
export function HojeDoProfessor() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao().data;
  const hoje = useHojeDoProfessor();
  const agora = useAgora();
  const modo = academia.regras.presenca;
  const ehBox = academia.tipo === 'box';
  const papel = ehBox ? 'COACH' : 'PROFESSOR';
  const proxima = hoje.data?.aulas.find((a) => !aulaPassou(a, agora));

  return (
    <CascaDaEquipe aba="hoje">
      <header className="flex items-center gap-3">
        {sessao ? (
          <Avatar
            nome={sessao.nome}
            iniciais={sessao.iniciais}
            cor={sessao.corAvatar as 1 | 2 | 3 | 4 | 5 | 6}
            tamanho={40}
          />
        ) : null}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            {papel} · {academia.marca.nomeCurto}
          </span>
          <span className="truncate text-[16px] font-semibold">{sessao?.nome}</span>
        </span>
        {sessao && sessao.perfis.length > 1 ? (
          <LinkAcademia
            href="/equipe/conta"
            className="flex min-h-11 items-center px-1 text-[14px] font-semibold text-accent-ink"
          >
            Trocar perfil
          </LinkAcademia>
        ) : null}
      </header>

      <div className="flex flex-col gap-0.5">
        <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">Hoje</h1>
        <span className="text-[14px] text-text-muted">
          {diaPorExtenso(agora)}
          {hoje.data ? ` · ${plural(hoje.data.aulas.length, 'aula', 'aulas')}` : ''}
        </span>
      </div>

      {hoje.isPending ? (
        <Carregando rotulo="Carregando o seu dia">
          <Skeleton className="h-[74px] w-full" />
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-[76px] w-full rounded-card" />
          ))}
        </Carregando>
      ) : hoje.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o seu dia."
          erro={hoje.error}
          refazer={() => void hoje.refetch()}
        />
      ) : (
        <>
          <StatTiles>
            <StatTile valor={hoje.data.reservas} rotulo="reservas no dia" />
            <StatTile
              valor={hoje.data.primeiras}
              rotulo="primeira aula"
              destaque={hoje.data.primeiras > 0}
            />
            <StatTile
              valor={hoje.data.maiorFila?.pessoas ?? 0}
              rotulo={
                hoje.data.maiorFila
                  ? `na fila das ${hoje.data.maiorFila.hora.replace(':00', 'h')}`
                  : 'na fila'
              }
            />
          </StatTiles>

          {hoje.data.semWod ? (
            <Banner
              tom="atencao"
              titulo={`${maiuscula(formatarDiaDaSemana(`${hoje.data.semWod}T12:00:00-03:00`))} ainda sem WOD.`}
              acao={
                <Button
                  variante="secundario"
                  tamanho="pequeno"
                  render={<LinkAcademia href={`/professor/wod?dia=${hoje.data.semWod}`} />}
                >
                  Montar
                </Button>
              }
            >
              Os alunos veem {rotuloDoDia(publicacaoDoWod(hoje.data.semWod), agora)} às{' '}
              {formatarHora(publicacaoDoWod(hoje.data.semWod))}. Monte antes disso.
            </Banner>
          ) : null}

          {hoje.data.aulas.length ? (
            <ul className="m-0 flex list-none flex-col gap-2 p-0" aria-label="Aulas de hoje">
              {hoje.data.aulas.map((a) => (
                <li key={a.id}>
                  <CartaoDaAula
                    a={a}
                    modo={modo}
                    agora={agora}
                    proxima={a.id === proxima?.id}
                    nome={nomeDaModalidade(academia, a.modalidadeId)}
                  />
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState
              objeto="kettlebell"
              titulo="Sem aulas suas hoje"
              texto="Veja a semana na Agenda ou abra uma aula extra."
              acao={
                <Button render={<LinkAcademia href="/professor/agenda" />}>VER A AGENDA</Button>
              }
            />
          )}
        </>
      )}
    </CascaDaEquipe>
  );
}

/** Card da aula para a equipe: hora, tipo, situação e lotação. */
export function CartaoDaAula({
  a,
  modo,
  agora,
  proxima,
  nome,
}: {
  a: AulaDaEquipe;
  modo: 'checkin' | 'chamada';
  agora: Date;
  proxima?: boolean;
  nome: string;
}) {
  const passou = aulaPassou(a, agora);
  const linha = linhaDaAula(a, agora, modo);
  return (
    <LinkAcademia
      href={rotaDaAula(a, modo)}
      aria-label={`${formatarHora(a.inicio)}, ${nome}. ${linha}. ${a.ocupadas}${a.capacidade !== null ? ` de ${a.capacidade}` : ''} pessoas.`}
      className={cn(
        'flex flex-col gap-2.5 rounded-card border border-solid p-3 text-text no-underline',
        proxima ? 'border-accent bg-surface' : 'border-border bg-transparent',
        a.chamada.situacao === 'nao-feita' && 'border-warning',
      )}
    >
      <span className="flex items-center gap-3">
        <span
          className={cn(
            'font-display text-[26px] leading-none font-extrabold tabular-nums',
            passou && 'text-text-disabled',
          )}
        >
          {formatarHora(a.inicio)}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <span
            className={cn(
              'truncate font-display text-[17px] leading-tight font-bold uppercase',
              passou && 'text-text-muted',
            )}
          >
            {nome}
            {a.extra ? <span className="text-accent-ink"> · extra</span> : null}
          </span>
          <span
            className={cn(
              'truncate text-[13px]',
              a.chamada.situacao === 'nao-feita' ? 'font-semibold text-warning' : 'text-text-muted',
            )}
          >
            {linha}
          </span>
        </span>
        <span className="flex items-center gap-1 text-[15px] font-semibold tabular-nums">
          {a.ocupadas}
          {a.capacidade !== null ? <span className="text-text-muted">/{a.capacidade}</span> : null}
          <SetaDireita tamanho={16} className="text-text-muted" />
        </span>
      </span>
      {a.capacidade !== null ? (
        <SlotsMeter
          ocupadas={a.ocupadas}
          total={a.capacidade}
          className={cn(passou && 'opacity-50')}
        />
      ) : null}
    </LinkAcademia>
  );
}
