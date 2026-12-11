'use client';

import type { MapaDeOcupacao, PainelDoDono } from '@burpay/contracts';
import { Avatar, Button, Carregando, EmptyState, Skeleton, cn, useToast } from '@burpay/ui';
import {
  formatarData,
  formatarDiaDaSemana,
  formatarHora,
  formatarMesAno,
} from '@burpay/ui/formatos';
import { Megafone, SetaDireita } from '@burpay/ui/icones';
import { usePainelDoDono, useReenviarPix } from '@/data/gestao/gestao.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import {
  ROTULO_DA_ACAO,
  SituacaoDoAluno,
  TOM,
  baixarCsv,
  decimal,
  destinoDaAcao,
  Indicador,
  reais,
} from './apresentacao';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

/** /dashboard: números do mês, o que precisa de atenção, ocupação, atraso e alunos em risco. */
export function PainelDoDonoTela() {
  const painel = usePainelDoDono();
  const avisa = usePode('avisos:publicar');
  const p = painel.data;

  const botaoAviso = avisa ? (
    <Button
      variante="secundario"
      tamanho="pequeno"
      icone={<Megafone tamanho={18} />}
      render={<LinkAcademia href="/dashboard/notices/new" />}
    >
      Aviso
    </Button>
  ) : null;

  return (
    <CascaDaGestao secao="painel" acaoNoCelular={botaoAviso}>
      {painel.isPending ? (
        <EsqueletoDoPainel />
      ) : painel.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o painel"
          erro={painel.error}
          refazer={() => void painel.refetch()}
        />
      ) : p ? (
        <Conteudo p={p} />
      ) : null}
    </CascaDaGestao>
  );
}

function Conteudo({ p }: { p: PainelDoDono }) {
  const recebidoPct = p.previstoCentavos
    ? Math.round((p.recebidoCentavos / p.previstoCentavos) * 100)
    : 0;
  const variacao = p.recorrenteCentavos - p.recorrenteAnteriorCentavos;
  const cancelouPct = p.alunos.ativos
    ? decimal((p.alunos.cancelaram / (p.alunos.ativos + p.alunos.cancelaram)) * 100)
    : '0,0';
  const mesAnterior = formatarMesAno(
    new Date(Date.parse(`${p.mes}T12:00:00-03:00`) - 5 * 24 * 60 * 60 * 1000),
  )
    .split(' ')[0]!
    .toLowerCase();

  if (p.alunos.ativos === 0) {
    return (
      <>
        <CabecalhoDaGestao sobre={formatarMesAno(p.ate)} titulo="Painel" />
        <EmptyState
          objeto="anilha"
          titulo="Nenhum aluno ainda"
          texto="Cadastre quem já treina com você. Os números aparecem aqui no primeiro pagamento."
          acao={
            <Button render={<LinkAcademia href="/front-desk/sign-up" />}>CADASTRAR ALUNO</Button>
          }
        />
      </>
    );
  }

  return (
    <>
      {/* Celular: o mês e o que precisa de atenção. */}
      <div className="flex flex-col gap-0.5 lg:hidden">
        <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">
          {formatarMesAno(p.ate).split(' ')[0]}
        </h1>
        <span className="text-[14px] text-text-muted">até hoje, {formatarHora(p.ate)}</span>
      </div>
      <div className="hidden lg:block">
        <CabecalhoDaGestao
          sobre={`${formatarMesAno(p.ate)} · até ${formatarDiaDaSemana(p.ate)}, ${formatarData(p.ate)}`}
          titulo="Painel gerencial"
          acoes={
            <Button
              variante="secundario"
              tamanho="pequeno"
              onClick={() =>
                baixarCsv(`painel-${p.mes.slice(0, 7)}.csv`, [
                  ['Indicador', 'Valor'],
                  ['Recebido no mês (R$)', (p.recebidoCentavos / 100).toFixed(2)],
                  ['Previsto no mês (R$)', (p.previstoCentavos / 100).toFixed(2)],
                  ['Receita recorrente (R$)', (p.recorrenteCentavos / 100).toFixed(2)],
                  ['Em atraso (R$)', (p.atraso.centavos / 100).toFixed(2)],
                  ['Alunos em atraso', p.atraso.alunos],
                  ['Alunos ativos', p.alunos.ativos],
                  ['Novos no mês', p.alunos.novos],
                  ['Cancelaram no mês', p.alunos.cancelaram],
                  ['Batendo a meta semanal (%)', p.meta.batendoPct],
                ])
              }
            >
              Exportar CSV
            </Button>
          }
        />
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
        <Indicador
          className="col-span-2 lg:col-span-1"
          rotulo="Recebido no mês"
          valor={reais(p.recebidoCentavos)}
          barra={recebidoPct}
          apoio={`${recebidoPct}% de ${reais(p.previstoCentavos)} previstos`}
        />
        <Indicador
          className="hidden lg:flex"
          rotulo="Receita recorrente"
          valor={reais(p.recorrenteCentavos)}
          apoio={
            variacao === 0
              ? `igual a ${mesAnterior}`
              : `${variacao > 0 ? '▲' : '▼'} ${reais(Math.abs(variacao))} sobre ${mesAnterior}`
          }
          tomDoApoio={variacao > 0 ? 'sucesso' : variacao < 0 ? 'perigo' : undefined}
        />
        <Indicador
          rotulo="Em atraso"
          valor={reais(p.atraso.centavos)}
          apoio={
            p.atraso.alunos
              ? `${p.atraso.alunos} ${p.atraso.alunos === 1 ? 'aluno' : 'alunos'}${p.atraso.bloqueados ? ` · ${p.atraso.bloqueados} ${p.atraso.bloqueados === 1 ? 'bloqueado' : 'bloqueados'}` : ''}`
              : 'ninguém em atraso'
          }
          tomDoApoio={p.atraso.alunos ? 'perigo' : 'sucesso'}
        />
        <Indicador
          rotulo="Alunos ativos"
          valor={p.alunos.ativos}
          apoio={
            <>
              +{p.alunos.novos} {p.alunos.novos === 1 ? 'novo' : 'novos'} · {p.alunos.cancelaram}{' '}
              {p.alunos.cancelaram === 1 ? 'cancelou' : 'cancelaram'}
              <span className="hidden lg:inline"> ({cancelouPct}%)</span>
            </>
          }
        />
        <Indicador
          className="hidden lg:flex"
          rotulo="Batendo a meta semanal"
          valor={`${p.meta.batendoPct}%`}
          apoio={`média de ${decimal(p.meta.mediaSemanal)} aulas por aluno`}
        />
      </div>

      <Atencao p={p} />

      <div className="hidden gap-4 lg:grid lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Ocupacao mapa={p.ocupacao} />
        <AtrasoPorFaixa p={p} />
      </div>
      <Risco p={p} />
    </>
  );
}

/** "Precisa de atenção": no celular é a lista principal; no desktop, uma faixa curta. */
function Atencao({ p }: { p: PainelDoDono }) {
  if (!p.alertas.length) {
    return (
      <Bloco rotulo="Precisa de atenção" className="lg:hidden">
        <TituloDeSecao>Precisa de atenção</TituloDeSecao>
        <p className="m-0 text-[15px] text-text-muted">
          Nada por aqui. Cobranças, aulas e avisos estão em dia.
        </p>
      </Bloco>
    );
  }
  return (
    <section aria-labelledby="atencao" className="flex flex-col gap-2">
      <TituloDeSecao id="atencao">Precisa de atenção</TituloDeSecao>
      <ul data-entrada className="m-0 flex list-none flex-col gap-2 p-0 lg:grid lg:grid-cols-2">
        {p.alertas.map((a) => {
          const Icone = TOM[a.tom].icone;
          return (
            <li
              key={a.id}
              className="flex min-h-14 items-center gap-3 rounded-card border border-solid border-border bg-surface py-2 pr-2 pl-3"
            >
              <span className={cn('shrink-0', TOM[a.tom].texto)}>
                <Icone tamanho={20} />
              </span>
              <span className="min-w-0 flex-1 text-[15px] leading-[1.3]">{a.texto}</span>
              <LinkAcademia
                href={a.destino}
                className="flex h-11 shrink-0 items-center gap-1 rounded-ctl px-3 text-[15px] font-semibold text-accent-ink no-underline hover:bg-surface-raised"
              >
                {a.acao}
                <SetaDireita tamanho={16} />
              </LinkAcademia>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Degraus do mapa de calor: a cor da academia cada vez mais forte. */
const DEGRAUS = [
  'bg-surface-raised text-text',
  'bg-accent/15 text-text',
  'bg-accent/30 text-text',
  'bg-accent/50 text-text',
  'bg-accent/70 text-on-accent',
  'bg-accent/85 text-on-accent',
  'bg-accent text-on-accent',
];

const DIA_POR_EXTENSO: Record<string, string> = {
  SEG: 'Segunda',
  TER: 'Terça',
  QUA: 'Quarta',
  QUI: 'Quinta',
  SEX: 'Sexta',
  SÁB: 'Sábado',
  DOM: 'Domingo',
};

function Ocupacao({ mapa }: { mapa: MapaDeOcupacao }) {
  return (
    <Bloco rotulo="Ocupação por horário">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <TituloDeSecao>Ocupação por horário · últimas 4 semanas</TituloDeSecao>
        <span className="text-[13px] text-text-muted">% das vagas usadas</span>
      </div>
      <table className="w-full border-separate border-spacing-1 text-[15px] tabular-nums">
        <thead>
          <tr>
            <th scope="col" className="w-14">
              <span className="sr-only">Horário</span>
            </th>
            {mapa.dias.map((d) => (
              <th
                key={d}
                scope="col"
                className="text-[12px] font-semibold tracking-[1px] text-text-muted"
              >
                <abbr title={DIA_POR_EXTENSO[d] ?? d} className="no-underline">
                  {d}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {mapa.linhas.map((l) => (
            <tr key={l.hora}>
              <th scope="row" className="text-left text-[14px] font-semibold text-text-muted">
                {l.hora}
              </th>
              {l.celulas.map((v, i) => {
                const dia = DIA_POR_EXTENSO[mapa.dias[i]!] ?? mapa.dias[i];
                if (v === null) {
                  return (
                    <td key={i} className="h-10 rounded-ctl bg-surface text-center">
                      <span className="sr-only">
                        {dia} {l.hora}: sem aula
                      </span>
                    </td>
                  );
                }
                const degrau = Math.min(6, Math.floor((v / 100) * 6.99));
                return (
                  <td
                    key={i}
                    title={`${dia} ${l.hora}: ${v}% das vagas`}
                    className={cn('h-10 rounded-ctl text-center font-semibold', DEGRAUS[degrau])}
                  >
                    {v}%
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center gap-2 text-[12px] text-text-muted" aria-hidden>
        0%
        <span className="flex h-2 flex-1 overflow-hidden rounded-ctl">
          {DEGRAUS.map((d) => (
            <span key={d} className={cn('flex-1', d.split(' ')[0])} />
          ))}
        </span>
        100%
      </div>
      {mapa.leitura ? <p className="m-0 text-[15px] leading-[1.4]">{mapa.leitura}</p> : null}
    </Bloco>
  );
}

function AtrasoPorFaixa({ p }: { p: PainelDoDono }) {
  const reenviar = useReenviarPix();
  const { mostrar } = useToast();
  const maior = Math.max(1, ...p.atraso.faixas.map((f) => f.centavos));
  return (
    <Bloco rotulo="Atraso por faixa">
      <TituloDeSecao>Atraso por faixa</TituloDeSecao>
      <ul className="m-0 flex list-none flex-col gap-3 p-0">
        {p.atraso.faixas.map((f) => (
          <li key={f.rotulo} className="flex flex-col gap-1">
            <span className="flex justify-between gap-2 text-[14px]">
              <span className="text-text-muted">
                {f.rotulo} · {f.alunos} {f.alunos === 1 ? 'aluno' : 'alunos'}
              </span>
              <span className="font-semibold tabular-nums">{reais(f.centavos)}</span>
            </span>
            <span className="block h-2 bg-border">
              <span
                className="block h-full bg-danger transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${(f.centavos / maior) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
      {p.atraso.alunos ? (
        <Button
          variante="secundario"
          bloco
          className="mt-auto"
          carregando={reenviar.isPending}
          onClick={() =>
            reenviar.mutate(null, {
              onSuccess: (n) =>
                mostrar({
                  texto: `Pix reenviado para ${n} ${n === 1 ? 'aluno' : 'alunos'}.`,
                  tom: 'sucesso',
                }),
              onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
            })
          }
        >
          Reenviar Pix para {p.atraso.alunos === 1 ? 'o aluno' : `os ${p.atraso.alunos} alunos`}
        </Button>
      ) : (
        <p className="m-0 text-[14px] text-text-muted">Ninguém em atraso agora.</p>
      )}
    </Bloco>
  );
}

function Risco({ p }: { p: PainelDoDono }) {
  if (!p.risco.length) return null;
  return (
    <Bloco rotulo="Alunos em risco" className="hidden lg:flex">
      <div className="flex flex-col gap-0.5">
        <TituloDeSecao>Alunos em risco</TituloDeSecao>
        <span className="text-[13px] text-text-muted">
          Sem presença há 10+ dias ou frequência 50% abaixo da média de 4 semanas
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[15px]">
          <thead>
            <tr className="text-[12px] tracking-[1px] text-text-muted uppercase">
              <th scope="col" className="py-2 pr-3 font-semibold">
                Aluno
              </th>
              <th scope="col" className="py-2 pr-3 font-semibold">
                Última presença
              </th>
              <th scope="col" className="py-2 pr-3 font-semibold">
                Média 4 sem.
              </th>
              <th scope="col" className="py-2 pr-3 font-semibold">
                Plano
              </th>
              <th scope="col" className="py-2 pr-3 font-semibold">
                Situação
              </th>
              <th scope="col" className="py-2 font-semibold">
                <span className="sr-only">Ação</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {p.risco.map((a) => {
              const media = a.semanas.slice(0, 3).reduce((t, n) => t + n, 0) / 3;
              return (
                <tr key={a.contaId} className="border-t border-solid border-border">
                  <td className="py-2 pr-3">
                    <span className="flex items-center gap-2.5">
                      <Avatar nome={a.nome} iniciais={a.iniciais} cor={a.corAvatar} tamanho={32} />
                      <span className="font-semibold">{a.nome}</span>
                    </span>
                  </td>
                  <td className="py-2 pr-3 text-text-muted tabular-nums">
                    {a.ultimaPresenca ? formatarData(a.ultimaPresenca) : '—'}
                  </td>
                  <td className="py-2 pr-3 tabular-nums">
                    {decimal(media)} → {a.semanas[3]}
                  </td>
                  <td className="py-2 pr-3 text-text-muted">{a.plano ?? '—'}</td>
                  <td className="py-2 pr-3">
                    <SituacaoDoAluno a={a} />
                  </td>
                  <td className="py-2 text-right">
                    <LinkAcademia
                      href={destinoDaAcao(a)}
                      className="inline-flex h-11 items-center rounded-ctl border border-solid border-border px-3 text-[14px] font-semibold text-text no-underline hover:bg-surface-raised"
                    >
                      {ROTULO_DA_ACAO[a.acao]}
                    </LinkAcademia>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Bloco>
  );
}

function EsqueletoDoPainel() {
  return (
    <Carregando rotulo="Carregando o painel" className="gap-4">
      <Skeleton className="h-12 w-48" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Skeleton className="col-span-2 h-28 lg:col-span-1" />
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
        <Skeleton className="hidden h-28 lg:block" />
        <Skeleton className="hidden h-28 lg:block" />
      </div>
      <Skeleton className="h-14" />
      <Skeleton className="h-14" />
      <div className="hidden gap-4 lg:grid lg:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
    </Carregando>
  );
}
