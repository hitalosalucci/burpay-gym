'use client';

import { useState } from 'react';
import { parseAsString, useQueryStates } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { AulaNaGrade, ExcecaoDaAgenda, GradeDaSemana, TipoDeExcecao } from '@burpay/contracts';
import { diaISO, inicioDaSemana } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  IconButton,
  OptionPills,
  Segmented,
  Sheet,
  Skeleton,
  Stepper,
  cn,
  useToast,
  type CorDaModalidade,
} from '@burpay/ui';
import { formatarData, formatarDiaCurto } from '@burpay/ui/formatos';
import { Avancar, Fechar, Mais, Voltar } from '@burpay/ui/icones';
import {
  useEditarAulaDaGrade,
  useGradeDaSemana,
  useNovaAulaNaGrade,
  useNovaExcecao,
  useRemoverExcecao,
} from '@/data/gestao/gestao.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Alternaveis } from './apresentacao';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const FOLHAS = ['nova', 'excecao'] as const;
const PONTO: Record<CorDaModalidade, string> = {
  accent: 'bg-accent',
  secondary: 'bg-secondary',
  info: 'bg-info',
};
const DIAS_DA_SEMANA = [
  { valor: '1', rotulo: 'SEG' },
  { valor: '2', rotulo: 'TER' },
  { valor: '3', rotulo: 'QUA' },
  { valor: '4', rotulo: 'QUI' },
  { valor: '5', rotulo: 'SEX' },
  { valor: '6', rotulo: 'SÁB' },
  { valor: '7', rotulo: 'DOM' },
] as const;

const somarDias = (dia: string, n: number) => {
  const [a, m, d] = dia.split('-').map(Number) as [number, number, number];
  const t = Date.UTC(a, m - 1, d) + n * 86_400_000;
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'UTC' }).format(t);
};
const meioDia = (dia: string) => `${dia}T12:00:00-03:00`;

/** /dashboard/schedule: grade da semana, mudanças por aula, aula nova e exceções (dias fechados). */
export function AgendaDaGestaoTela() {
  const t = useAgora();
  const hoje = diaISO(t);
  const [{ semana, aula, folha }, setUrl] = useQueryStates(
    {
      semana: parseAsString,
      aula: parseAsString,
      folha: literalNaUrl(FOLHAS),
    },
    { urlKeys: { semana: 'week', aula: 'class', folha: 'sheet' } },
  );
  const segunda = semana ?? diaISO(inicioDaSemana(t));
  const grade = useGradeDaSemana(segunda);
  const g = grade.data;
  const aberta = g?.aulas.find((a) => a.id === aula) ?? null;

  return (
    <CascaDaGestao secao="agenda">
      <CabecalhoDaGestao
        sobre={g ? `${g.aulasPorSemana} aulas por semana` : 'Agenda'}
        titulo="Agenda"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            onClick={() => void setUrl({ folha: 'nova' })}
          >
            NOVA AULA
          </Button>
        }
      />
      {grade.isPending ? (
        <Carregando rotulo="Carregando a grade" className="gap-3">
          <Skeleton className="h-12 w-64" />
          <Skeleton className="h-96" />
        </Carregando>
      ) : grade.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a grade"
          erro={grade.error}
          refazer={() => void grade.refetch()}
        />
      ) : g ? (
        <>
          <Grade
            g={g}
            hoje={hoje}
            aoAbrir={(id) => void setUrl({ aula: id })}
            aoMudarSemana={(n) => {
              const nova = somarDias(g.segunda, n * 7);
              void setUrl({ semana: nova === diaISO(inicioDaSemana(t)) ? null : nova });
            }}
          />
          <Excecoes g={g} aoCriar={() => void setUrl({ folha: 'excecao' })} />
          <EditarAula g={g} aula={aberta} aoFechar={() => void setUrl({ aula: null })} />
          <NovaAula g={g} aberta={folha === 'nova'} aoFechar={() => void setUrl({ folha: null })} />
          <NovaExcecaoFolha
            g={g}
            hoje={hoje}
            aberta={folha === 'excecao'}
            aoFechar={() => void setUrl({ folha: null })}
          />
        </>
      ) : null}
    </CascaDaGestao>
  );
}

function CelulaDaAula({ a, aoAbrir }: { a: AulaNaGrade; aoAbrir: () => void }) {
  const { academia } = useAcademiaAtual();
  const m = academia.modalidades.find((x) => x.id === a.modalidadeId);
  const marca = a.extra ? ' · extra' : a.alterada ? ' · mudou' : '';
  return (
    <button
      type="button"
      onClick={aoAbrir}
      aria-label={`${m?.nome ?? 'Aula'} às ${a.hora} com ${a.professor ?? 'professor a definir'}, ${a.capacidade ?? 'sem limite de'} vagas${marca}. Mudar`}
      className={cn(
        'flex min-h-14 w-full flex-col items-start gap-0.5 rounded-ctl border bg-surface px-2 py-1.5 text-left transition-colors hover:bg-surface-raised',
        a.extra || a.alterada ? 'border-dashed border-accent' : 'border-solid border-border',
      )}
    >
      <span className="flex items-center gap-1.5 text-[13px] font-semibold">
        <span aria-hidden className={cn('size-2 rounded-full', PONTO[m?.cor ?? 'accent'])} />
        {m?.nome ?? 'Aula'}
      </span>
      <span className="text-[12px] text-text-muted">
        {a.professor ?? 'A definir'} · {a.capacidade ?? '∞'} vagas{marca}
      </span>
    </button>
  );
}

function Grade({
  g,
  hoje,
  aoAbrir,
  aoMudarSemana,
}: {
  g: GradeDaSemana;
  hoje: string;
  aoAbrir: (id: string) => void;
  aoMudarSemana: (n: number) => void;
}) {
  const { academia } = useAcademiaAtual();
  const [diaNoCelular, setDia] = useState(() => (g.dias.includes(hoje) ? hoje : g.dias[0]!));
  const dia = g.dias.includes(diaNoCelular) ? diaNoCelular : g.dias[0]!;
  const doDia = g.aulas.filter((a) => a.data === dia);
  const fim = g.dias[6]!;
  return (
    <Bloco rotulo="Grade semanal">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-center gap-1">
          <IconButton rotulo="Semana anterior" onClick={() => aoMudarSemana(-1)}>
            <Voltar tamanho={20} />
          </IconButton>
          <TituloDeSecao>
            Semana de {formatarData(meioDia(g.segunda)).slice(0, 2)} a {formatarData(meioDia(fim))}
          </TituloDeSecao>
          <IconButton rotulo="Próxima semana" onClick={() => aoMudarSemana(1)}>
            <Avancar tamanho={20} />
          </IconButton>
        </span>
        <span className="flex flex-wrap gap-3 text-[13px] text-text-muted">
          {academia.modalidades.map((m) => (
            <span key={m.id} className="inline-flex items-center gap-1.5">
              <span aria-hidden className={cn('size-2 rounded-full', PONTO[m.cor])} />
              {m.nome}
            </span>
          ))}
        </span>
      </div>

      {/* Celular: um dia por vez. */}
      <div className="flex flex-col gap-3 lg:hidden">
        <div role="group" aria-label="Dia" className="-mx-4 flex gap-1.5 overflow-x-auto px-4">
          {g.dias.map((d) => (
            <button
              key={d}
              type="button"
              aria-pressed={d === dia}
              onClick={() => setDia(d)}
              className={cn(
                'flex h-14 min-w-12 shrink-0 flex-col items-center justify-center rounded-day border border-solid text-[12px] font-semibold',
                d === dia ? 'border-text bg-text text-bg' : 'border-border text-text-muted',
              )}
            >
              {formatarDiaCurto(meioDia(d)).slice(0, 3).toUpperCase()}
              <span className="text-[16px]">{d.slice(8)}</span>
            </button>
          ))}
        </div>
        {doDia.length ? (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {doDia.map((a) => (
              <li key={a.id} className="flex items-center gap-3">
                <span className="w-12 shrink-0 text-[15px] font-semibold tabular-nums">
                  {a.hora}
                </span>
                <CelulaDaAula a={a} aoAbrir={() => aoAbrir(a.id)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 py-4 text-center text-[15px] text-text-muted">Sem aula neste dia.</p>
        )}
      </div>

      {/* Desktop: a semana inteira. */}
      <div className="hidden overflow-x-auto lg:block">
        <table className="w-full min-w-[760px] table-fixed border-separate border-spacing-1">
          <thead>
            <tr>
              <th scope="col" className="w-16">
                <span className="sr-only">Horário</span>
              </th>
              {g.dias.map((d) => (
                <th
                  key={d}
                  scope="col"
                  className={cn(
                    'pb-1 text-[12px] font-semibold tracking-[1px]',
                    d === hoje ? 'text-accent-ink' : 'text-text-muted',
                  )}
                >
                  {formatarDiaCurto(meioDia(d)).slice(0, 3).toUpperCase()} {d.slice(8)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {g.horas.map((h) => (
              <tr key={h}>
                <th
                  scope="row"
                  className="text-left align-top text-[13px] font-semibold text-text-muted"
                >
                  {h}
                </th>
                {g.dias.map((d) => {
                  const a = g.aulas.find((x) => x.data === d && x.hora === h);
                  return (
                    <td key={d} className="align-top">
                      {a ? (
                        <CelulaDaAula a={a} aoAbrir={() => aoAbrir(a.id)} />
                      ) : (
                        <span className="block min-h-14 rounded-ctl border border-dashed border-border" />
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
        Toque numa aula para mudar professor ou vagas. A mudança vale para as próximas semanas; uma
        data só vira exceção.
      </p>
    </Bloco>
  );
}

function textoDaExcecao(e: ExcecaoDaAgenda) {
  if (e.tipo === 'fechado') return 'Sem aulas. A semana não quebra a sequência de ninguém.';
  return `${e.horas.join(', ')} ${e.horas.length === 1 ? 'cancelada' : 'canceladas'}. Quem reservou é avisado.`;
}

function Excecoes({ g, aoCriar }: { g: GradeDaSemana; aoCriar: () => void }) {
  const remover = useRemoverExcecao();
  const { mostrar } = useToast();
  return (
    <Bloco rotulo="Exceções">
      <div className="flex items-center justify-between gap-3">
        <TituloDeSecao>Exceções</TituloDeSecao>
        <Button variante="secundario" tamanho="pequeno" onClick={aoCriar}>
          Nova exceção
        </Button>
      </div>
      {g.excecoes.length ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {g.excecoes.map((e) => (
            <li
              key={e.id}
              className="flex items-center gap-3 border-t border-solid border-border py-2.5 first:border-t-0"
            >
              <span
                className={cn(
                  'flex w-12 shrink-0 flex-col items-center leading-none',
                  e.tipo === 'fechado' ? 'text-danger' : 'text-warning',
                )}
              >
                <span className="text-[11px] font-semibold tracking-[1px]">
                  {formatarDiaCurto(meioDia(e.data)).slice(0, 3).toUpperCase()}
                </span>
                <span className="font-display text-[26px] font-extrabold">{e.data.slice(8)}</span>
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">
                  {e.motivo}
                  {e.tipo === 'fechado' ? ': box fechado' : ''}
                </span>
                <span className="text-[13px] text-text-muted">{textoDaExcecao(e)}</span>
              </span>
              <IconButton
                rotulo={`Desfazer a exceção de ${formatarData(meioDia(e.data))}`}
                disabled={remover.isPending}
                onClick={() =>
                  remover.mutate(e.id, {
                    onSuccess: () =>
                      mostrar({
                        texto: 'Exceção desfeita. A grade volta ao normal.',
                        tom: 'sucesso',
                      }),
                    onError: (erro) => mostrar({ texto: textoDoErro(erro), tom: 'erro' }),
                  })
                }
              >
                <Fechar tamanho={18} />
              </IconButton>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          objeto="cone"
          tamanho="bloco"
          titulo="Nenhuma exceção pela frente"
          texto="Feriado ou manutenção? Feche o dia ou cancele só alguns horários."
        />
      )}
      <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
        Dia fechado avisa os alunos com reserva e não quebra a sequência de quem bate a meta.
      </p>
    </Bloco>
  );
}

function EditarAula({
  g,
  aula,
  aoFechar,
}: {
  g: GradeDaSemana;
  aula: AulaNaGrade | null;
  aoFechar: () => void;
}) {
  const { academia } = useAcademiaAtual();
  const editar = useEditarAulaDaGrade();
  const { mostrar } = useToast();
  const [professor, setProfessor] = useState<string | null>(null);
  const [vagas, setVagas] = useState<number | null>(null);
  const m = academia.modalidades.find((x) => x.id === aula?.modalidadeId);
  const prof = professor ?? aula?.professorId ?? g.professores[0]?.contaId ?? '';
  const cap = vagas ?? aula?.capacidade ?? 16;
  const fechar = () => {
    setProfessor(null);
    setVagas(null);
    editar.reset();
    aoFechar();
  };
  return (
    <Sheet
      aberta={!!aula}
      aoMudar={(a) => (a ? null : fechar())}
      titulo={aula ? `${m?.nome ?? 'Aula'} · ${aula.hora}` : ''}
      descricao={
        aula?.extra
          ? 'Aula extra: a mudança vale só para ela.'
          : aula
            ? `Vale para toda ${formatarDiaCurto(meioDia(aula.data)).toLowerCase()} às ${aula.hora}, a partir desta semana.`
            : undefined
      }
      acoes={
        <Button
          bloco
          carregando={editar.isPending}
          onClick={() =>
            aula &&
            editar.mutate(
              { aulaId: aula.id, professorId: prof || null, capacidade: cap },
              {
                onSuccess: () => {
                  mostrar({
                    texto: 'Aula atualizada. A agenda dos alunos já mostra a mudança.',
                    tom: 'sucesso',
                  });
                  fechar();
                },
              },
            )
          }
        >
          SALVAR AULA
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <OptionPills
          rotulo="Professor"
          opcoes={g.professores.map((p) => ({ valor: p.contaId, rotulo: p.nome }))}
          valor={prof}
          aoMudar={setProfessor}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold">Vagas</span>
          <Stepper
            compacto
            valor={cap}
            min={1}
            max={60}
            aoMudar={setVagas}
            unidade="vagas"
            rotuloMenos="Menos vagas"
            rotuloMais="Mais vagas"
          />
        </div>
        {editar.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(editar.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}

const DURACOES = ['45', '60', '90'] as const;

function NovaAula({
  g,
  aberta,
  aoFechar,
}: {
  g: GradeDaSemana;
  aberta: boolean;
  aoFechar: () => void;
}) {
  const { academia } = useAcademiaAtual();
  const nova = useNovaAulaNaGrade();
  const { mostrar } = useToast();
  const [dias, setDias] = useState<string[]>([]);
  const [hora, setHora] = useState('');
  const [duracao, setDuracao] = useState<(typeof DURACOES)[number]>('60');
  const [modalidade, setModalidade] = useState(academia.modalidades[0]!.id);
  const [professor, setProfessor] = useState(g.professores[0]?.contaId ?? '');
  const [vagas, setVagas] = useState(16);
  const [tentou, setTentou] = useState(false);
  const erroDias = tentou && !dias.length ? 'Escolha pelo menos um dia.' : undefined;
  const erroHora = tentou && !/^\d{2}:\d{2}$/.test(hora) ? 'Escolha o horário.' : undefined;
  const fechar = () => {
    setDias([]);
    setHora('');
    setTentou(false);
    nova.reset();
    aoFechar();
  };
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="NOVA AULA NA GRADE"
      descricao="Entra na agenda dos alunos toda semana, nos dias escolhidos."
      acoes={
        <Button
          bloco
          carregando={nova.isPending}
          onClick={() => {
            setTentou(true);
            if (!dias.length || !/^\d{2}:\d{2}$/.test(hora)) return;
            nova.mutate(
              {
                diasDaSemana: dias.map(Number),
                hora,
                duracaoMin: Number(duracao),
                modalidadeId: modalidade,
                professorId: professor || null,
                capacidade: vagas,
              },
              {
                onSuccess: () => {
                  mostrar({ texto: `Aula das ${hora} criada.`, tom: 'sucesso' });
                  fechar();
                },
              },
            );
          }}
        >
          CRIAR AULA
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <Alternaveis rotulo="Dias" opcoes={DIAS_DA_SEMANA} valores={dias} aoMudar={setDias} />
          {erroDias ? <span className="text-[13px] text-danger">{erroDias}</span> : null}
        </div>
        <Field
          rotulo="Horário"
          type="time"
          step={900}
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          erro={erroHora}
        />
        <OptionPills
          rotulo="Duração"
          opcoes={DURACOES.map((d) => ({ valor: d, rotulo: `${d} min` }))}
          valor={duracao}
          aoMudar={setDuracao}
        />
        <OptionPills
          rotulo="Tipo de aula"
          opcoes={academia.modalidades.map((m) => ({ valor: m.id, rotulo: m.nome }))}
          valor={modalidade}
          aoMudar={setModalidade}
        />
        <OptionPills
          rotulo="Professor"
          opcoes={g.professores.map((p) => ({ valor: p.contaId, rotulo: p.nome }))}
          valor={professor}
          aoMudar={setProfessor}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="text-[15px] font-semibold">Vagas</span>
          <Stepper
            compacto
            valor={vagas}
            min={1}
            max={60}
            aoMudar={setVagas}
            unidade="vagas"
            rotuloMenos="Menos vagas"
            rotuloMais="Mais vagas"
          />
        </div>
        {nova.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(nova.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}

function NovaExcecaoFolha({
  g,
  hoje,
  aberta,
  aoFechar,
}: {
  g: GradeDaSemana;
  hoje: string;
  aberta: boolean;
  aoFechar: () => void;
}) {
  const criar = useNovaExcecao();
  const { mostrar } = useToast();
  const [data, setData] = useState('');
  const [tipo, setTipo] = useState<TipoDeExcecao>('fechado');
  const [motivo, setMotivo] = useState('');
  const [horas, setHoras] = useState<string[]>([]);
  const [tentou, setTentou] = useState(false);
  const erroData =
    tentou && (!data || data < hoje) ? 'Escolha uma data de hoje em diante.' : undefined;
  const erroMotivo =
    tentou && motivo.trim().length < 3 ? 'Diga o motivo, como "Natal".' : undefined;
  const erroHoras =
    tentou && tipo === 'canceladas' && !horas.length ? 'Escolha as aulas canceladas.' : undefined;
  const fechar = () => {
    setData('');
    setMotivo('');
    setHoras([]);
    setTentou(false);
    criar.reset();
    aoFechar();
  };
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="NOVA EXCEÇÃO"
      descricao="Quem tem reserva nesse dia recebe um aviso."
      acoes={
        <Button
          bloco
          carregando={criar.isPending}
          onClick={() => {
            setTentou(true);
            if (!data || data < hoje || motivo.trim().length < 3) return;
            if (tipo === 'canceladas' && !horas.length) return;
            criar.mutate(
              {
                data,
                tipo,
                motivo: motivo.trim(),
                horas: tipo === 'canceladas' ? horas.sort() : [],
              },
              {
                onSuccess: () => {
                  mostrar({
                    texto:
                      tipo === 'fechado'
                        ? `Dia ${formatarData(meioDia(data))} fechado.`
                        : 'Aulas canceladas.',
                    tom: 'sucesso',
                  });
                  fechar();
                },
              },
            );
          }}
        >
          {tipo === 'fechado' ? 'FECHAR O DIA' : 'CANCELAR AULAS'}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Segmented
          rotulo="Tipo de exceção"
          valor={tipo}
          aoMudar={setTipo}
          opcoes={[
            { valor: 'fechado', rotulo: 'Dia fechado' },
            { valor: 'canceladas', rotulo: 'Cancelar horários' },
          ]}
        />
        <Field
          rotulo="Data"
          type="date"
          min={hoje}
          value={data}
          onChange={(e) => setData(e.target.value)}
          erro={erroData}
        />
        <Field
          rotulo="Motivo"
          placeholder="Natal, manutenção do piso…"
          maxLength={60}
          value={motivo}
          onChange={(e) => setMotivo(e.target.value)}
          erro={erroMotivo}
        />
        {tipo === 'canceladas' ? (
          <div className="flex flex-col gap-1">
            <Alternaveis
              rotulo="Horários cancelados"
              opcoes={g.horas.map((h) => ({ valor: h, rotulo: h }))}
              valores={horas}
              aoMudar={setHoras}
            />
            {erroHoras ? <span className="text-[13px] text-danger">{erroHoras}</span> : null}
          </div>
        ) : null}
        {criar.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(criar.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
