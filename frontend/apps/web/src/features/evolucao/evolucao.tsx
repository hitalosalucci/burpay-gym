'use client';

import {
  AchievementBadge,
  ActivityGrid,
  Carregando,
  RankList,
  Skeleton,
  StatTile,
  StatTiles,
} from '@burpay/ui';
import { diaISO } from '@burpay/contracts/regras';
import { formatarMesAno } from '@burpay/ui/formatos';
import { Avancar } from '@burpay/ui/icones';
import { useEvolucao } from '@/data/evolucao/evolucao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { CascaDoAluno } from '../aluno/casca';
import { ErroDaTela } from '../aluno/estados';

/** /progress: sequência, aulas no ano, mapa de 6 meses, conquistas, recordes e ranking. */
export function Evolucao() {
  const evolucao = useEvolucao();
  return (
    <CascaDoAluno entrada aba="evolucao" className="gap-4">
      <h1 className="m-0 font-display text-[36px] leading-none font-extrabold">EVOLUÇÃO</h1>
      {evolucao.isPending ? (
        <Carregando rotulo="Carregando sua evolução">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-32 w-full rounded-card" />
          <Skeleton className="h-24 w-full rounded-card" />
        </Carregando>
      ) : evolucao.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir sua evolução."
          erro={evolucao.error}
          refazer={() => void evolucao.refetch()}
        />
      ) : (
        <Conteudo e={evolucao.data} />
      )}
    </CascaDoAluno>
  );
}

function Conteudo({ e }: { e: NonNullable<ReturnType<typeof useEvolucao>['data']> }) {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const mes = formatarMesAno(agora).split(' ')[0]!.toLowerCase();
  const desbloqueadas = e.conquistas?.filter((c) => c.desbloqueada).length ?? 0;
  return (
    <>
      <StatTiles>
        <StatTile
          valor={e.sequencia}
          rotulo={
            <>
              {e.sequencia === 1 ? 'semana seguida' : 'semanas seguidas'}
              <br />
              recorde: {e.recordeDeSequencia}
            </>
          }
        />
        <StatTile
          valor={e.aulasNoAno}
          rotulo={
            <>
              aulas em {e.ano}
              <br />
              desde jan
            </>
          }
        />
        <StatTile
          destaque
          valor={`${e.mes.feitos}/${e.mes.meta}`}
          rotulo={
            <>
              {mes}
              <br />
              contra a meta
            </>
          }
        />
      </StatTiles>

      <section aria-label="Dias treinados nos últimos 6 meses" className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between">
          <h2 className="m-0 font-display text-[18px] font-bold">ÚLTIMOS 6 MESES</h2>
          <span className="text-[12px] text-text-muted">cada quadrado é um dia</span>
        </div>
        <ActivityGrid dias={e.diasTreinados} hoje={diaISO(agora)} />
        {e.horarios.length ? (
          <p className="m-0 text-[13px] text-text-muted">
            Você mais treina às {e.horarios.join(' e ')}.
          </p>
        ) : null}
      </section>

      {e.conquistas ? (
        <section aria-label="Conquistas" className="flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <h2 className="m-0 font-display text-[18px] font-bold">CONQUISTAS</h2>
            <span className="text-[12px] text-text-muted">
              {desbloqueadas} de {e.conquistas.length}
            </span>
          </div>
          <ul className="relative m-0 -mx-4 flex [scrollbar-width:none] list-none gap-3 overflow-x-auto px-4 pb-1">
            {e.conquistas.map((c) => (
              <li key={c.id} className="shrink-0">
                <LinkAcademia
                  href={`/progress/achievements/${c.id}`}
                  className="block w-[68px] text-text no-underline"
                >
                  <AchievementBadge
                    marco={c.marco}
                    nivel={c.nivel}
                    rotulo={c.rotulo}
                    bloqueada={!c.desbloqueada}
                    tamanho={56}
                  />
                </LinkAcademia>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <LinkAcademia
        href="/progress/records"
        className="flex min-h-14 items-center gap-3 rounded-card border border-solid border-border bg-surface px-4 text-text no-underline"
      >
        <span className="flex flex-1 flex-col">
          <span className="font-display text-[18px] font-bold">RECORDES PESSOAIS</span>
          <span className="text-[13px] text-text-muted">
            {e.recordes ? `${e.recordes} movimentos registrados` : 'Registre o seu primeiro'}
          </span>
        </span>
        <Avancar tamanho={20} className="text-text-muted" />
      </LinkAcademia>

      {e.ranking ? (
        <section
          aria-label={`Ranking de presença de ${mes}`}
          className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface px-4 py-3"
        >
          <div className="flex items-baseline justify-between">
            <h2 className="m-0 font-display text-[18px] font-bold uppercase">Ranking de {mes}</h2>
            <span className="text-[12px] text-text-muted">
              presenças · {academia.marca.unidade}
            </span>
          </div>
          <RankList
            rotulo={`Ranking de ${mes}`}
            linhas={[...e.ranking.filter((l) => l.posicao <= 3 || l.voce)].map((l) => ({
              posicao: l.posicao,
              nome: l.nome,
              valor: l.presencas,
              voce: l.voce,
            }))}
          />
        </section>
      ) : null}
    </>
  );
}
