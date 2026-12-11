'use client';

import { useMemo, useState } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { AulaDaEquipe, DiaDoProfessor } from '@burpay/contracts';
import { diaISO, emDiaEHora } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  Field,
  OptionPills,
  Sheet,
  Skeleton,
  Stepper,
  Toggle,
  cn,
  useToast,
} from '@burpay/ui';
import { diasAte, formatarData, formatarDiaCurto, formatarHora, plural } from '@burpay/ui/formatos';
import { Avancar, Mais, Voltar } from '@burpay/ui/icones';
import { useAgendaDoProfessor, useCriarExtra } from '@/data/equipe/equipe.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { CascaDaEquipe } from './casca';
import { maiuscula } from './hoje';
import { aulaPassou, nomeDaModalidade, rotaDaAula } from './apresentacao';

const FOLHAS = ['extra'] as const;
const DIA_MS = 24 * 60 * 60 * 1000;

const somarDias = (dia: string, n: number) =>
  diaISO(new Date(emDiaEHora(dia, '12:00').getTime() + n * DIA_MS));

/** /coach/schedule: suas aulas dia a dia e a aula extra (quadro professor/Extra). */
export function AgendaDoProfessor() {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const hoje = diaISO(agora);
  const [semana, setSemana] = useQueryState('week', parseAsInteger.withDefault(0));
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(FOLHAS));
  const desde = somarDias(hoje, Math.max(0, Math.min(3, semana)) * 7);
  const agenda = useAgendaDoProfessor(desde);
  const criaExtra = usePode('eventos:gerenciar');
  const ate = somarDias(desde, 6);
  const comAulas = agenda.data?.filter((d) => d.aulas.length) ?? [];

  return (
    <CascaDaEquipe aba="agenda">
      <header className="flex items-end justify-between gap-3">
        <span className="flex flex-col gap-0.5">
          <span className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            Suas aulas · {formatarData(`${desde}T12:00:00-03:00`).slice(0, 2)} a{' '}
            {formatarData(`${ate}T12:00:00-03:00`)}
          </span>
          <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">
            Agenda
          </h1>
        </span>
        {criaExtra ? (
          <Button tamanho="pequeno" onClick={() => void setFolha('extra')}>
            <Mais tamanho={18} /> AULA EXTRA
          </Button>
        ) : null}
      </header>

      <nav className="flex items-center justify-between" aria-label="Semanas">
        <Button
          variante="fantasma"
          tamanho="pequeno"
          disabled={semana <= 0}
          onClick={() => void setSemana(semana - 1 <= 0 ? null : semana - 1)}
        >
          <Voltar tamanho={16} /> Anterior
        </Button>
        <span className="text-[13px] text-text-muted">
          {semana <= 0 ? 'Próximos 7 dias' : `Daqui a ${plural(semana, 'semana', 'semanas')}`}
        </span>
        <Button
          variante="fantasma"
          tamanho="pequeno"
          disabled={semana >= 3}
          onClick={() => void setSemana(semana + 1)}
        >
          Próxima <Avancar tamanho={16} />
        </Button>
      </nav>

      {agenda.isPending ? (
        <Carregando rotulo="Carregando a agenda">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-card" />
          ))}
        </Carregando>
      ) : agenda.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a agenda."
          erro={agenda.error}
          refazer={() => void agenda.refetch()}
        />
      ) : !comAulas.length ? (
        <EmptyState
          objeto="kettlebell"
          titulo="Sem aulas suas nestes dias"
          texto={criaExtra ? 'Abra uma aula extra se a turma pedir.' : 'Veja a semana seguinte.'}
          acao={
            criaExtra ? (
              <Button onClick={() => void setFolha('extra')}>CRIAR AULA EXTRA</Button>
            ) : (
              <Button onClick={() => void setSemana(semana + 1)}>VER A PRÓXIMA SEMANA</Button>
            )
          }
        />
      ) : (
        <div className="flex flex-col gap-4">
          {comAulas.map((d) => (
            <DiaDaAgenda key={d.dia} d={d} agora={agora} />
          ))}
        </div>
      )}

      {criaExtra ? (
        <FolhaDaAulaExtra
          aberta={folha === 'extra'}
          aoFechar={() => void setFolha(null)}
          dias={agenda.data ?? []}
          hoje={hoje}
          modalidades={academia.modalidades}
        />
      ) : null}
    </CascaDaEquipe>
  );
}

function DiaDaAgenda({ d, agora }: { d: DiaDoProfessor; agora: Date }) {
  const { academia } = useAcademiaAtual();
  const meio = `${d.dia}T12:00:00-03:00`;
  const ehHoje = diasAte(meio, agora) === 0;
  return (
    <section aria-label={maiuscula(formatarDiaCurto(meio).toLowerCase())} className="flex gap-3">
      <span className="flex w-11 shrink-0 flex-col items-center pt-1">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
          {formatarDiaCurto(meio)}
        </span>
        <span
          className={cn(
            'font-display text-[28px] leading-none font-extrabold',
            ehHoje && 'text-accent-ink',
          )}
        >
          {formatarData(meio).slice(0, 2)}
        </span>
      </span>
      <ul className="m-0 flex flex-1 list-none flex-col gap-2 p-0">
        {d.aulas.map((a) => (
          <li key={a.id}>
            <LinhaDaAgenda a={a} agora={agora} nome={nomeDaModalidade(academia, a.modalidadeId)} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function LinhaDaAgenda({ a, agora, nome }: { a: AulaDaEquipe; agora: Date; nome: string }) {
  const { academia } = useAcademiaAtual();
  const passou = aulaPassou(a, agora);
  const agoraNaAula = a.chamada.situacao === 'aberta' && !passou;
  const lotacao = `${a.ocupadas}${a.capacidade !== null ? ` de ${a.capacidade}` : ''}`;
  const extras = [
    agoraNaAula ? 'agora' : null,
    a.naFila ? `fila ${a.naFila}` : null,
    a.extra && a.ocupadas === 0 ? 'alunos avisados' : null,
  ].filter(Boolean);
  return (
    <LinkAcademia
      href={rotaDaAula(a, academia.regras.presenca)}
      className={cn(
        'flex min-h-14 items-center gap-3 rounded-card border border-solid px-3 py-2.5 text-text no-underline',
        a.extra ? 'border-2 border-accent bg-accent-soft' : 'border-border bg-surface',
        passou && 'opacity-60',
      )}
    >
      <span className="font-display text-[20px] font-extrabold tabular-nums">
        {formatarHora(a.inicio)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold">
          {nome}
          {a.extra ? ' · extra' : ''}
        </span>
        <span
          className={cn('truncate text-[13px]', a.extra ? 'text-accent-ink' : 'text-text-muted')}
        >
          {[lotacao, ...extras].join(' · ')}
        </span>
      </span>
    </LinkAcademia>
  );
}

const DURACOES = ['45', '60', '90'] as const;

function FolhaDaAulaExtra({
  aberta,
  aoFechar,
  dias,
  hoje,
  modalidades,
}: {
  aberta: boolean;
  aoFechar: () => void;
  dias: DiaDoProfessor[];
  hoje: string;
  modalidades: { id: string; nome: string }[];
}) {
  const agora = useAgora();
  const criar = useCriarExtra();
  const { mostrar } = useToast();
  const opcoesDeDia = useMemo(
    () =>
      Array.from({ length: 7 }, (_, k) => somarDias(hoje, k)).map((d) => {
        const meio = `${d}T12:00:00-03:00`;
        return {
          valor: d,
          rotulo: `${maiuscula(formatarDiaCurto(meio).toLowerCase())}, ${formatarData(meio)}`,
        };
      }),
    [hoje],
  );
  const [dia, setDia] = useState<string>(() => somarDias(hoje, 1));
  const [hora, setHora] = useState('19:00');
  const [duracao, setDuracao] = useState<(typeof DURACOES)[number]>('60');
  const [modalidade, setModalidade] = useState(modalidades[0]?.id ?? '');
  const [vagas, setVagas] = useState(12);
  const [avisar, setAvisar] = useState(true);
  const [erroHora, setErroHora] = useState<string | undefined>();

  const maiorFila = dias
    .flatMap((d) => d.aulas)
    .filter((a) => a.naFila > 0 && !aulaPassou(a, agora))
    .sort((a, b) => b.naFila - a.naFila)[0];

  const enviar = () => {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(hora)) {
      setErroHora('Escolha o horário, como 19:00.');
      return;
    }
    if (emDiaEHora(dia, hora) <= agora) {
      setErroHora('Esse horário já passou. Escolha outro.');
      return;
    }
    setErroHora(undefined);
    criar.mutate(
      {
        dia,
        hora,
        duracaoMin: Number(duracao),
        modalidadeId: modalidade,
        capacidade: vagas,
        avisar,
      },
      {
        onSuccess: (a) => {
          mostrar({
            texto: `Aula extra criada: ${formatarDiaCurto(a.inicio).toLowerCase()}, ${formatarHora(a.inicio)}.${avisar ? ' Alunos avisados.' : ''}`,
            tom: 'sucesso',
          });
          criar.reset();
          aoFechar();
        },
      },
    );
  };

  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : aoFechar())}
      titulo="NOVA AULA EXTRA"
      descricao="Entra na agenda dos alunos na hora, com check-in aberto."
      acoes={
        <Button bloco carregando={criar.isPending} onClick={enviar}>
          CRIAR AULA
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <OptionPills rotulo="Dia" opcoes={opcoesDeDia} valor={dia} aoMudar={setDia} />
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
          layout="faixa"
          opcoes={DURACOES.map((d) => ({ valor: d, rotulo: `${d} min` }))}
          valor={duracao}
          aoMudar={setDuracao}
        />
        <OptionPills
          rotulo="Tipo de aula"
          opcoes={modalidades.map((m) => ({ valor: m.id, rotulo: m.nome }))}
          valor={modalidade}
          aoMudar={setModalidade}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="flex flex-col">
            <span className="text-[15px] font-semibold">Vagas</span>
            {maiorFila ? (
              <span className="text-[13px] text-text-muted">
                A fila de {formatarDiaCurto(maiorFila.inicio).toLowerCase()},{' '}
                {formatarHora(maiorFila.inicio)} tem {plural(maiorFila.naFila, 'pessoa', 'pessoas')}
              </span>
            ) : null}
          </span>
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
        <Toggle
          rotulo="Avisar alunos"
          descricao={`Push e card no início de quem treina perto das ${hora || '19:00'}`}
          checked={avisar}
          aoMudar={setAvisar}
        />
        {criar.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(criar.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
