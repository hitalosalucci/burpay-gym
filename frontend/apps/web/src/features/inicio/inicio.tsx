'use client';

import { valorNaUrl } from '@/lib/url/parametros';
import { useRouter } from 'next/navigation';
import type { AulaParaAluno } from '@burpay/contracts';
import { diaISO, proximaAula } from '@burpay/contracts/regras';
import {
  AvatarStack,
  Banner,
  BrandMark,
  Button,
  Carregando,
  NoticeRow,
  Skeleton,
  StatusChip,
  WeekStrip,
  cn,
} from '@burpay/ui';
import { Ampulheta, Cartao, Check, CheckCirculo, Sino } from '@burpay/ui/icones';
import { diasAte, formatarHora, formatarReais, plural, rotuloDoDia } from '@burpay/ui/formatos';
import {
  useAvisarAoAbrir,
  useCheckinsPendentes,
  useDiasDaAgenda,
  useSemana,
} from '@/data/agenda/agenda.hooks';
import { useResumoDeAvisos } from '@/data/avisos/avisos.hooks';
import { useMeuPlano } from '@/data/planos/planos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useFicha, useTreinoDoDia } from '@/data/treinos/treinos.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { useAcaoDeCheckin } from '../agenda/acoes';
import {
  diasDaFaixa,
  fraseDaSemana,
  minutosDa,
  modalidadeDa,
  nomeDoCoach,
  pessoaNaAula,
  textoDeVagas,
} from '../agenda/apresentacao';
import { AvisoObrigatorio } from '../avisos/obrigatorio';
import { CascaDoAluno } from '../aluno/casca';

function saudacao(agora: Date): string {
  const h = Number(formatarHora(agora).slice(0, 2));
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
}

/** Rota da agenda com a folha da aula aberta. */
export function rotaDaFolha(aula: Pick<AulaParaAluno, 'id' | 'inicio'>, folha?: 'quem') {
  return `/schedule?day=${diaISO(aula.inicio)}&class=${aula.id}${folha ? `&sheet=${valorNaUrl(folha)}` : ''}`;
}

/** Início do aluno: próxima aula com check-in, semana, e WOD (box) ou ficha (academia). */
export function Inicio() {
  const { academia } = useAcademiaAtual();
  return (
    <CascaDoAluno entrada>
      <Cabecalho />
      <AvisoObrigatorio />
      <Destaque />
      <ProximaAula />
      <SuaSemana />
      {academia.tipo === 'box' ? <WodDeHoje /> : <FichaDeHoje />}
    </CascaDoAluno>
  );
}

function Cabecalho() {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  const avisos = useResumoDeAvisos();
  const agora = useAgora();
  const novos = avisos.data?.naoLidos ?? 0;
  const m = academia.marca;
  return (
    <header className="flex items-center gap-3">
      {m.logos ? null : <BrandMark sigla={m.sigla} />}
      <div className="flex min-w-0 flex-1 flex-col">
        {m.logos ? (
          // Logo horizontal da academia no topo (ADR 0023): no mínimo 140 px de largura.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={m.logos.horizontal}
            alt={m.nome}
            className="mb-1 h-8 w-auto max-w-[220px] min-w-[140px] self-start object-contain object-left"
          />
        ) : (
          <span className="truncate text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            {m.nome}
            {m.unidade ? ` · ${m.unidade}` : ''}
          </span>
        )}
        <h1 className="m-0 text-[20px] font-semibold">
          {saudacao(agora)}
          {sessao ? `, ${sessao.apelido}` : ''}
        </h1>
      </div>
      <LinkAcademia
        href="/notices"
        aria-label={novos ? `Avisos, ${plural(novos, 'novo', 'novos')}` : 'Avisos'}
        className="relative flex size-11 shrink-0 items-center justify-center rounded-ctl border border-solid border-border bg-surface text-text"
      >
        {/* Com aviso novo, o sino balança uma vez ao abrir o início. */}
        <span
          className={novos ? 'flex origin-top animate-balancar motion-reduce:animate-none' : 'flex'}
        >
          <Sino tamanho={22} />
        </span>
        {novos ? (
          <span
            aria-hidden
            className="absolute top-2 right-2.25 size-2.25 rounded-full border-2 border-solid border-surface bg-accent"
          />
        ) : null}
      </LinkAcademia>
    </header>
  );
}

/** Mensalidade perto de vencer (ou atrasada) vem antes do aviso em destaque. */
function Destaque() {
  const meu = useMeuPlano();
  const avisos = useResumoDeAvisos();
  const agora = useAgora();
  const a = meu.data?.assinatura;
  if (a && (a.status === 'atrasada' || a.status === 'bloqueada')) {
    return (
      <Banner
        tom="perigo"
        icone={Cartao}
        titulo={a.status === 'bloqueada' ? 'Check-in bloqueado.' : 'Mensalidade atrasada.'}
        acao={
          <Button variante="secundario" tamanho="pequeno" render={<LinkAcademia href="/plan" />}>
            Pagar agora
          </Button>
        }
      >
        {formatarReais(a.emAbertoCentavos)} em aberto há {plural(a.diasDeAtraso, 'dia', 'dias')}.
      </Banner>
    );
  }
  if (a?.status === 'ativa' && a.proximoVencimento && a.metodo !== 'cartao') {
    const faltam = diasAte(`${a.proximoVencimento}T12:00:00-03:00`, agora);
    if (faltam >= 0 && faltam <= 3) {
      const preco = meu.data?.plano?.precos.find((p) => p.periodo === a.periodo);
      return (
        <NoticeRow
          categoria="pagamento"
          titulo={
            faltam === 0
              ? 'Mensalidade vence hoje'
              : `Mensalidade vence em ${plural(faltam, 'dia', 'dias')}`
          }
          contexto={preco ? formatarReais(preco.totalCentavos) : undefined}
          render={<LinkAcademia href="/plan" />}
        />
      );
    }
  }
  const d = avisos.data?.destaque;
  if (!d) return null;
  return (
    <NoticeRow
      categoria={d.categoria}
      titulo={d.titulo}
      contexto={d.quando}
      render={
        <LinkAcademia href={d.categoria === 'evento' ? `/events/${d.id}` : `/notices/${d.id}`} />
      }
    />
  );
}

function ProximaAula() {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const hoje = diaISO(agora);
  const dias = useDiasDaAgenda(hoje, 2);
  const meu = useMeuPlano();
  const pendentes = useCheckinsPendentes();
  const acao = useAcaoDeCheckin();
  const avisar = useAvisarAoAbrir();
  const router = useRouter();
  const rota = useRotaDaAcademia();

  if (dias.isPending) {
    return (
      <Carregando rotulo="Carregando a próxima aula">
        <Skeleton className="h-[260px] w-full rounded-card" />
      </Carregando>
    );
  }
  if (dias.isError) {
    return (
      <Banner
        tom="perigo"
        titulo="Não deu para carregar suas aulas."
        acao={
          <Button variante="secundario" tamanho="pequeno" onClick={() => dias.refetch()}>
            Tentar de novo
          </Button>
        }
      >
        Confira a conexão e tente de novo.
      </Banner>
    );
  }
  const aula = proximaAula(dias.data, agora);
  if (!aula) {
    return (
      <section
        aria-label="Próxima aula"
        className="flex flex-col items-start gap-3 rounded-card border border-solid border-border bg-surface p-4"
      >
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
          PRÓXIMA AULA
        </span>
        <p className="m-0 text-[17px] font-semibold">Sem aulas abertas hoje e amanhã.</p>
        <Button variante="secundario" render={<LinkAcademia href="/schedule" />}>
          Ver a agenda
        </Button>
      </section>
    );
  }

  const modalidade = modalidadeDa(academia, aula);
  const guardado = pendentes.includes(aula.id);
  const limite = meu.data?.plano?.limite;
  const restantes =
    limite?.tipo === 'semana' ? Math.max(0, limite.aulas - (meu.data?.usadasNaSemana ?? 0)) : null;
  const dia = rotuloDoDia(aula.inicio, agora).toUpperCase();
  const qv = aula.quemVai;

  async function checkin() {
    const r = await acao.fazer(aula!.id, aula!);
    if (r === 'feito' || r === 'guardado') router.push(rota(rotaDaFolha(aula!)));
  }

  return (
    <section
      aria-label="Próxima aula"
      className={cn(
        'flex flex-col gap-3 rounded-card border border-solid bg-surface p-4',
        academia.tipo === 'box' ? 'border-accent' : 'border-border',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
          PRÓXIMA AULA · {dia}
        </span>
        <span className="text-[13px] font-semibold text-accent-ink">{textoDeVagas(aula)}</span>
      </div>
      <LinkAcademia
        href={rotaDaFolha(aula)}
        className="flex items-end justify-between gap-3 text-text no-underline"
      >
        <span className="font-display text-[clamp(64px,21vw,84px)] leading-[.82] font-extrabold tabular-nums">
          {formatarHora(aula.inicio)}
        </span>
        <span className="flex flex-col items-end pb-1">
          <span className="font-display text-[22px] font-bold uppercase">{modalidade.nome}</span>
          <span className="text-[13px] whitespace-nowrap text-text-muted">
            {nomeDoCoach(academia, aula.coach.apelido)} · {minutosDa(aula)} min
          </span>
        </span>
      </LinkAcademia>
      {qv.modo === 'fotos' && qv.total > 0 ? (
        <LinkAcademia
          href={rotaDaFolha(aula, 'quem')}
          className="flex items-center gap-2.5 text-text no-underline"
        >
          <AvatarStack
            pessoas={qv.pessoas.map(pessoaNaAula)}
            total={qv.total}
            maximo={6}
            tamanho={28}
          />
          <span className="text-[13px] whitespace-nowrap text-text-muted">
            <strong className="font-semibold text-text">{qv.total} vão</strong> · ver todos
          </span>
        </LinkAcademia>
      ) : qv.modo === 'numero' && qv.total > 0 ? (
        <span className="text-[13px] text-text-muted">
          <strong className="font-semibold text-text">
            {plural(qv.total, 'confirmado', 'confirmados')}
          </strong>
        </span>
      ) : null}

      {guardado ? (
        <StatusChip tom="atencao" icone={<Ampulheta tamanho={14} />}>
          Check-in guardado. Enviamos quando a internet voltar.
        </StatusChip>
      ) : aula.estado === 'aberta' ? (
        <Button
          bloco
          icone={<Check tamanho={22} espessura={3} />}
          carregando={acao.enviando}
          onClick={() => void checkin()}
        >
          FAZER CHECK-IN
        </Button>
      ) : aula.estado === 'checkin_feito' ? (
        aula.exigeConfirmacao && !aula.confirmada ? (
          <Button bloco render={<LinkAcademia href={`/classes/${aula.id}/confirm`} />}>
            CONFIRMAR PRESENÇA
          </Button>
        ) : (
          <div className="flex h-14 items-center justify-center gap-2.5 rounded-ctl bg-accent-soft font-display text-[22px] font-bold text-accent-ink">
            <CheckCirculo tamanho={22} espessura={2.5} />
            CHECK-IN FEITO
          </div>
        )
      ) : aula.estado === 'na_fila' ? (
        <Button bloco variante="secundario" render={<LinkAcademia href={rotaDaFolha(aula)} />}>
          VOCÊ É O {aula.posicaoNaFila}º NA FILA
        </Button>
      ) : aula.estado === 'lotada' ? (
        <Button bloco render={<LinkAcademia href={rotaDaFolha(aula)} />}>
          ENTRAR NA FILA
        </Button>
      ) : (
        <Button
          bloco
          variante={aula.avisarAoAbrir ? 'secundario' : 'primario'}
          icone={<Sino tamanho={20} />}
          carregando={avisar.isPending}
          onClick={() => avisar.mutate({ aulaId: aula.id, ligado: !aula.avisarAoAbrir })}
        >
          {aula.avisarAoAbrir
            ? `AVISAMOS ÀS ${aula.abreEm ? formatarHora(aula.abreEm) : ''}`
            : 'ME AVISE QUANDO ABRIR'}
        </Button>
      )}
      <p className="m-0 text-[13px] text-text-muted">
        {aula.estado === 'abre_depois' && aula.abreEm
          ? `Check-in abre ${rotuloDoDia(aula.abreEm, agora)} às ${formatarHora(aula.abreEm)}`
          : `Check-in até ${formatarHora(aula.fechaEm)}`}
        {restantes !== null && meu.data?.plano ? (
          <>
            {' '}
            · plano {meu.data.plano.nome.toLowerCase()}:{' '}
            <strong className="text-text">
              {restantes === 0
                ? 'sem aulas na semana'
                : plural(restantes, 'aula restante', 'aulas restantes')}
            </strong>
          </>
        ) : null}
      </p>
      <LinkAcademia
        href="/schedule"
        className="self-center text-[14px] font-semibold text-accent-ink"
      >
        Ver outros horários
      </LinkAcademia>
    </section>
  );
}

function SuaSemana() {
  const semana = useSemana();
  if (semana.isPending) {
    return (
      <Carregando rotulo="Carregando sua semana">
        <Skeleton className="h-[130px] w-full rounded-card" />
      </Carregando>
    );
  }
  if (semana.isError) return null;
  const s = semana.data;
  return (
    <LinkAcademia
      href="/schedule"
      aria-label={`Sua semana: ${s.feitos} de ${s.meta} treinos. Abrir agenda`}
      className="rounded-card border border-solid border-border bg-surface px-4 py-3.5 text-text no-underline"
    >
      <WeekStrip
        dias={diasDaFaixa(s)}
        feitos={s.feitos}
        meta={s.meta}
        sequencia={s.sequencia}
        frase={fraseDaSemana(s)}
      />
    </LinkAcademia>
  );
}

function WodDeHoje() {
  const wod = useTreinoDoDia();
  if (wod.isPending) {
    return (
      <Carregando rotulo="Carregando o WOD">
        <Skeleton className="h-[110px] w-full rounded-card" />
      </Carregando>
    );
  }
  if (wod.isError) return null;
  if (!wod.data) {
    return (
      <div className="flex flex-col gap-1.5 rounded-card border border-dashed border-border-strong px-4 py-3.5">
        <span className="font-display text-[20px] font-bold">WOD DE HOJE</span>
        <span className="text-[15px] text-text-muted">O coach publica na véspera, às 20h.</span>
      </div>
    );
  }
  const w = wod.data;
  return (
    <LinkAcademia
      href="/workout"
      aria-label="Ver WOD de hoje"
      className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface px-4 py-3.5 text-text no-underline"
    >
      <div className="flex items-center justify-between">
        <span className="font-display text-[20px] font-bold">WOD DE HOJE</span>
        <span className="text-[12px] font-semibold tracking-[1px] text-secondary">{w.formato}</span>
      </div>
      <span className="font-display text-[26px] leading-none font-semibold">{w.titulo}</span>
      <span className="text-[15px] text-text-muted">{w.detalhe}</span>
    </LinkAcademia>
  );
}

function FichaDeHoje() {
  const ficha = useFicha();
  if (ficha.isPending) {
    return (
      <Carregando rotulo="Carregando sua ficha">
        <Skeleton className="h-[110px] w-full rounded-card" />
      </Carregando>
    );
  }
  if (ficha.isError) return null;
  if (!ficha.data) {
    return (
      <div className="flex flex-col gap-1.5 rounded-card border border-dashed border-border-strong px-4 py-3.5">
        <span className="font-display text-[20px] font-bold">SUA FICHA</span>
        <span className="text-[15px] text-text-muted">
          Seu professor monta a ficha depois da avaliação.
        </span>
      </div>
    );
  }
  const f = ficha.data;
  return (
    <LinkAcademia
      href="/workout/program"
      className="flex flex-col gap-1.5 rounded-card bg-text px-4 py-3.5 text-bg no-underline"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[20px] font-bold">SUA FICHA DE HOJE</span>
        <span className="text-[12px] font-semibold tracking-[1px] text-accent uppercase">
          {f.nome} · {plural(f.exercicios, 'exercício', 'exercícios')}
        </span>
      </div>
      <span className="font-display text-[26px] leading-none font-semibold uppercase">
        {f.foco}
      </span>
      <span className="text-[14px] text-border-strong">{f.autoria}</span>
    </LinkAcademia>
  );
}
