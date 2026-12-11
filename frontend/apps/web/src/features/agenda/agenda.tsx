'use client';

import { useMemo, useRef, useState } from 'react';
import { parseAsBoolean, parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl, chavesNaUrl } from '@/lib/url/parametros';
import type { AulaParaAluno, DiaDaAgenda, MarcaDoDia } from '@burpay/contracts';
import { diaISO, diasDaSemana, inicioDaSemana } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  ChipGroup,
  ClassCard,
  DayPicker,
  EmptyState,
  IconButton,
  MonthCalendar,
  Sheet,
  Skeleton,
  type DiaDoSeletor,
} from '@burpay/ui';
import { AgendaMes, Chama, SemSinal } from '@burpay/ui/icones';
import { TransicaoDeMarca } from '@burpay/ui';
import { useSemMovimento } from '@/lib/movimento';
import {
  formatarDiaCurto,
  formatarData,
  formatarHora,
  formatarMesAno,
  plural,
  tituloDoDia,
} from '@burpay/ui/formatos';
import { useAula, useDiasDaAgenda, useMesDaAgenda, useSemana } from '@/data/agenda/agenda.hooks';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { noRelogioDoApp } from '@/data/relogio';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useDeslizeHorizontal } from '@/lib/gestos';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useAcaoDeCheckin } from './acoes';
import {
  estadoDoCard,
  minutosDa,
  modalidadeDa,
  pessoaNaAula,
  rotuloDoEstado,
} from './apresentacao';
import { DetalheDaAula } from './detalhe-da-aula';
import { CascaDoAluno } from '../aluno/casca';

/** Dias na faixa: esta semana e a próxima. */
const DIAS_NA_FAIXA = 14;
const PERIODOS = [
  { rotulo: 'MANHÃ', ate: 12 },
  { rotulo: 'TARDE', ate: 18 },
  { rotulo: 'NOITE', ate: 24 },
] as const;
const TODAS = 'todas';

const parametros = {
  dia: parseAsString,
  modalidade: parseAsString.withDefault(TODAS),
  aula: parseAsString,
  folha: literalNaUrl(['quem', 'mes'] as const),
  feito: parseAsBoolean.withDefault(false),
};

function marcaDoDia(d: DiaDaAgenda): MarcaDoDia {
  if (d.fechado) return 'fechado';
  if (d.aulas.some((a) => a.estado === 'treinou')) return 'treinou';
  if (d.aulas.some((a) => a.estado === 'checkin_feito' || a.estado === 'na_fila')) return 'check';
  return 'aula';
}

function horaDe(aula: AulaParaAluno): number {
  return Number(formatarHora(aula.inicio).slice(0, 2));
}

/** Agenda do aluno: faixa de dias, filtro por modalidade, aulas do dia e a folha da aula. */
export function Agenda() {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const hoje = diaISO(agora);
  const segunda = diaISO(inicioDaSemana(agora));
  const [q, setQ] = useQueryStates(parametros, {
    history: 'push',
    urlKeys: chavesNaUrl(parametros),
  });
  const dias = useDiasDaAgenda(segunda, DIAS_NA_FAIXA);
  const semana = useSemana();
  const semInternet = useSemInternet();
  const acao = useAcaoDeCheckin();

  // Comemoração da marca depois do check-in (ADR 0023), só se a academia configurou.
  const [comemorar, setComemorar] = useState<AulaParaAluno | null>(null);
  const semMovimento = useSemMovimento();
  const celebrar = (a: AulaParaAluno | null) => {
    if (a && academia.marca.transicao?.momentos.depoisDoCheckin) setComemorar(a);
  };

  const diaEscolhido = q.dia ?? hoje;
  const doDia = dias.data?.find((d) => d.data === diaEscolhido);

  // Deslizar o dedo para o lado troca de dia, como num calendário (só no toque).
  const areaDoDia = useRef<HTMLDivElement>(null);
  useDeslizeHorizontal(areaDoDia, (sentido) => {
    const lista = dias.data ?? [];
    const i = lista.findIndex((d) => d.data === diaEscolhido);
    const vizinho = lista[sentido === 'esquerda' ? i + 1 : i - 1];
    if (i < 0 || !vizinho) return;
    void setQ({ dia: vizinho.data === hoje ? null : vizinho.data }, { history: 'replace' });
  });
  const aulaAberta = useMemo(
    () => dias.data?.flatMap((d) => d.aulas).find((a) => a.id === q.aula) ?? null,
    [dias.data, q.aula],
  );

  const salvaAs = dias.dataUpdatedAt ? formatarHora(noRelogioDoApp(dias.dataUpdatedAt)) : null;
  const semanaDe = diasDaSemana(agora);
  const titulo = `${formatarMesAno(agora).split(' ')[0]?.toUpperCase()} · SEMANA DE ${semanaDe[0]?.slice(8)} A ${semanaDe[6]?.slice(8)}`;

  const seletor: DiaDoSeletor[] = (dias.data ?? []).map((d) => {
    const m = `${d.data}T12:00:00-03:00`;
    const marca = marcaDoDia(d);
    return {
      data: d.data,
      semana: formatarDiaCurto(m).toUpperCase(),
      numero: Number(d.data.slice(8)),
      hoje: d.data === hoje,
      marca,
      detalhe: [
        `de ${formatarMesAno(m).split(' ')[0]?.toLowerCase()}`,
        d.fechado ? 'sem aulas' : plural(d.aulas.length, 'aula', 'aulas'),
        marca === 'treinou' ? 'você treinou' : marca === 'check' ? 'check-in feito' : null,
      ]
        .filter(Boolean)
        .join(', '),
    };
  });

  const modalidades = academia.modalidades;
  const filtradas = (doDia?.aulas ?? []).filter(
    (a) => q.modalidade === TODAS || a.modalidadeId === q.modalidade,
  );

  return (
    <CascaDoAluno
      className="gap-2.5 pt-[18px]"
      avisoSemInternet={
        <Banner tom="atencao" icone={SemSinal}>
          Sem internet. {salvaAs ? `Agenda salva às ${salvaAs}.` : 'Mostrando o que ficou salvo.'} O
          check-in vai quando a conexão voltar.
        </Banner>
      }
    >
      <header className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5">
          <div className="flex flex-1 flex-col">
            <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
              {titulo}
            </span>
            <h1 className="m-0 font-display text-[36px] leading-none font-extrabold">AGENDA</h1>
          </div>
          {semana.data?.sequencia ? (
            <span
              className="inline-flex h-8 items-center gap-1.5 rounded-ctl bg-streak-soft px-2.5 text-[13px] font-bold text-streak"
              aria-label={`${plural(semana.data.sequencia, 'semana', 'semanas')} seguidas na meta`}
            >
              <span className="flex animate-acender motion-reduce:animate-none">
                <Chama tamanho={16} espessura={2.2} />
              </span>
              {semana.data.sequencia}
            </span>
          ) : null}
          <IconButton rotulo="Ver o mês" onClick={() => void setQ({ folha: 'mes', aula: null })}>
            <AgendaMes tamanho={22} />
          </IconButton>
        </div>
        {dias.isPending ? (
          <Carregando rotulo="Carregando os dias">
            <Skeleton className="h-[74px] w-full rounded-card" />
          </Carregando>
        ) : seletor.length ? (
          <DayPicker
            dias={seletor}
            selecionado={diaEscolhido}
            aoEscolher={(d) => void setQ({ dia: d === hoje ? null : d }, { history: 'replace' })}
          />
        ) : null}
        {modalidades.length > 1 ? (
          <ChipGroup
            rotulo="Tipo de aula"
            valor={q.modalidade}
            aoMudar={(v) =>
              void setQ({ modalidade: v === TODAS ? null : v }, { history: 'replace' })
            }
            opcoes={[
              { valor: TODAS, rotulo: 'Todas' },
              ...modalidades.map((m) => ({ valor: m.id, rotulo: m.nome, cor: m.cor })),
            ]}
          />
        ) : null}
      </header>

      <div ref={areaDoDia} className="flex flex-1 flex-col">
        <div
          key={diaEscolhido}
          className="flex flex-1 animate-tela flex-col gap-2.5 motion-reduce:animate-none"
        >
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="m-0 font-display text-[20px] font-bold">
              {tituloDoDia(`${diaEscolhido}T12:00:00-03:00`, agora)}
            </h2>
            <span className="text-[13px] text-text-muted">{subtitulo(doDia)}</span>
          </div>

          {dias.isPending ? (
            <Carregando rotulo="Carregando as aulas">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-[92px] w-full rounded-card" />
              ))}
            </Carregando>
          ) : dias.isError && !dias.data ? (
            <Banner
              tom="perigo"
              titulo="Não deu para carregar a agenda."
              acao={
                <Button variante="secundario" tamanho="pequeno" onClick={() => dias.refetch()}>
                  Tentar de novo
                </Button>
              }
            >
              {semInternet
                ? 'Sem internet e nada salvo ainda. Conecte e tente de novo.'
                : 'Tente de novo em instantes.'}
            </Banner>
          ) : !doDia ? (
            <EmptyState
              objeto="cone"
              titulo="Fora da agenda"
              texto="A agenda mostra esta semana e a próxima."
              acao={
                <Button variante="secundario" onClick={() => void setQ({ dia: null })}>
                  Voltar para hoje
                </Button>
              }
            />
          ) : doDia.abreEm ? (
            <EmptyState
              objeto="kettlebell"
              titulo="Agenda ainda fechada"
              texto={`As aulas deste dia aparecem em ${formatarData(`${doDia.abreEm}T12:00:00-03:00`)}.`}
              acao={
                <Button variante="fantasma" onClick={() => void setQ({ dia: null })}>
                  Voltar para hoje
                </Button>
              }
            />
          ) : doDia.fechado || doDia.aulas.length === 0 ? (
            <EmptyState
              objeto="anilha"
              titulo="Sem aulas neste dia"
              texto={
                doDia.motivo ? `${doDia.motivo}. Descanso também conta.` : 'Descanso também conta.'
              }
              acao={
                diaEscolhido !== hoje ? (
                  <Button variante="fantasma" onClick={() => void setQ({ dia: null })}>
                    Voltar para hoje
                  </Button>
                ) : undefined
              }
            />
          ) : filtradas.length === 0 ? (
            <EmptyState
              objeto="kettlebell"
              titulo="Nenhuma aula desse tipo"
              texto={`Sem ${modalidades.find((m) => m.id === q.modalidade)?.nome ?? 'aulas'} neste dia.`}
              acao={
                <Button variante="secundario" onClick={() => void setQ({ modalidade: null })}>
                  Ver todas
                </Button>
              }
            />
          ) : (
            PERIODOS.map((p, i) => {
              const de = i === 0 ? 0 : PERIODOS[i - 1]!.ate;
              const aulas = filtradas.filter((a) => horaDe(a) >= de && horaDe(a) < p.ate);
              if (!aulas.length) return null;
              return (
                <section
                  key={p.rotulo}
                  aria-label={p.rotulo}
                  data-entrada
                  className="flex flex-col gap-2"
                >
                  <span className="text-[11px] font-bold tracking-[1px] text-text-muted">
                    {p.rotulo}
                  </span>
                  {aulas.map((a) => {
                    const mod = modalidadeDa(academia, a);
                    return (
                      <ClassCard
                        key={a.id}
                        hora={formatarHora(a.inicio)}
                        duracao={`${minutosDa(a)} min`}
                        nome={mod.nome.toUpperCase()}
                        cor={mod.cor}
                        coach={a.coach.apelido}
                        estado={estadoDoCard(a)}
                        rotuloEstado={rotuloDoEstado(a, agora)}
                        quemVai={{
                          modo: a.quemVai.modo,
                          pessoas: a.quemVai.pessoas.map(pessoaNaAula),
                          total: a.quemVai.total,
                        }}
                        vagas={{
                          ocupadas: a.ocupadas,
                          total: a.capacidade ?? Math.max(a.ocupadas, 1),
                        }}
                        aoAbrir={() => void setQ({ aula: a.id, folha: null, feito: false })}
                        aoFazerCheckin={async () => {
                          const r = await acao.fazer(a.id);
                          if (r === 'feito' || r === 'guardado') {
                            void setQ({ aula: a.id, feito: true });
                            if (r === 'feito') celebrar(a);
                          }
                        }}
                      />
                    );
                  })}
                </section>
              );
            })
          )}
        </div>
      </div>

      <FolhaDaAula
        aula={aulaAberta}
        recemFeito={q.feito}
        vendoQuemVai={q.folha === 'quem'}
        aoMudar={(abrir) => {
          if (!abrir) void setQ({ aula: null, folha: null, feito: false });
        }}
        aoVerQuemVai={(ver) => void setQ({ folha: ver ? 'quem' : null })}
        aoFazerCheckin={() => {
          void setQ({ feito: true }, { history: 'replace' });
          celebrar(aulaAberta);
        }}
      />
      {comemorar ? (
        <TransicaoDeMarca
          marca={academia.marca}
          titulo="CHECK-IN FEITO"
          detalhe={`${diaISO(comemorar.inicio) === hoje ? 'Hoje' : formatarDiaCurto(comemorar.inicio)}, ${formatarHora(comemorar.inicio)} · Coach ${comemorar.coach.apelido}`}
          semMovimento={semMovimento}
          aoTerminar={() => setComemorar(null)}
        />
      ) : null}

      <FolhaDoMes
        aberta={q.folha === 'mes'}
        selecionado={diaEscolhido}
        faixa={seletor.map((d) => d.data)}
        aoMudar={(abrir) => {
          if (!abrir) void setQ({ folha: null });
        }}
        aoEscolher={(d) => void setQ({ dia: d === hoje ? null : d, folha: null })}
      />
    </CascaDoAluno>
  );
}

function subtitulo(dia: DiaDaAgenda | undefined): string {
  if (!dia) return '';
  if (dia.fechado) return dia.motivo ?? 'Fechado';
  const treinou = dia.aulas.find((a) => a.estado === 'treinou');
  if (treinou) return `Você treinou às ${formatarHora(treinou.inicio)}`;
  const minha = dia.aulas.find((a) => a.estado === 'checkin_feito');
  if (minha) return `Check-in às ${formatarHora(minha.inicio)}`;
  return plural(dia.aulas.length, 'aula', 'aulas');
}

function FolhaDaAula({
  aula,
  recemFeito,
  vendoQuemVai,
  aoMudar,
  aoVerQuemVai,
  aoFazerCheckin,
}: {
  aula: AulaParaAluno | null;
  recemFeito: boolean;
  vendoQuemVai: boolean;
  aoMudar: (aberta: boolean) => void;
  aoVerQuemVai: (ver: boolean) => void;
  aoFazerCheckin: () => void;
}) {
  const detalhe = useAula(aula?.id ?? null);
  return (
    <Sheet
      aberta={!!aula}
      aoMudar={aoMudar}
      rotulo={aula ? (vendoQuemVai ? 'Quem vai' : `Aula das ${formatarHora(aula.inicio)}`) : 'Aula'}
    >
      {aula ? (
        <DetalheDaAula
          aula={detalhe.data ?? aula}
          detalhe={detalhe.isPending ? undefined : (detalhe.data ?? null)}
          recemFeito={recemFeito && (detalhe.data ?? aula).estado === 'checkin_feito'}
          vendoQuemVai={vendoQuemVai}
          aoVerQuemVai={aoVerQuemVai}
          aoFazerCheckin={aoFazerCheckin}
          aoCancelar={() => aoMudar(false)}
        />
      ) : null}
    </Sheet>
  );
}

function FolhaDoMes({
  aberta,
  selecionado,
  faixa,
  aoMudar,
  aoEscolher,
}: {
  aberta: boolean;
  selecionado: string;
  faixa: string[];
  aoMudar: (aberta: boolean) => void;
  aoEscolher: (dia: string) => void;
}) {
  const agora = useAgora();
  const hoje = diaISO(agora);
  const ano = Number(hoje.slice(0, 4));
  const mes = Number(hoje.slice(5, 7));
  const dias = useMesDaAgenda(ano, mes, aberta);
  const nome = formatarMesAno(agora);
  return (
    <Sheet aberta={aberta} aoMudar={aoMudar} rotulo="Calendário do mês">
      {dias.isPending ? (
        <Carregando rotulo="Carregando o mês">
          <Skeleton className="h-[320px] w-full" />
        </Carregando>
      ) : dias.isError ? (
        <Banner tom="perigo" titulo="Não deu para abrir o mês.">
          Tente de novo em instantes.
        </Banner>
      ) : (
        <MonthCalendar
          titulo={nome.toUpperCase()}
          nomeDoMes={nome.split(' ')[0]?.toLowerCase() ?? ''}
          hoje={hoje}
          selecionado={selecionado}
          aoEscolher={aoEscolher}
          dias={dias.data.map((d) => ({
            data: d.data,
            marca: d.marca,
            motivo: d.motivo,
            foraDaFaixa: !faixa.includes(d.data),
          }))}
        />
      )}
    </Sheet>
  );
}
