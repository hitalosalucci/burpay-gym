'use client';

import { useState } from 'react';
import type { AulaParaAluno, MeuPlano, Plano } from '@burpay/contracts';
import { diaISO, podeFazerCheckin } from '@burpay/contracts/regras';
import {
  Banner,
  Button,
  Carregando,
  EmptyState,
  RadioCards,
  Skeleton,
  WeekStrip,
} from '@burpay/ui';
import { Check } from '@burpay/ui/icones';
import {
  formatarDiaDaSemana,
  formatarHora,
  formatarPreco,
  formatarReais,
  plural,
  tituloDoDia,
} from '@burpay/ui/formatos';
import { useAula, useSemana } from '@/data/agenda/agenda.hooks';
import { useMeuPlano, useVitrineDePlanos } from '@/data/planos/planos.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { diasDaFaixa, modalidadeDa } from '../agenda/apresentacao';
import { Carimbo } from '../agenda/carimbo.movimento';
import { BlocoPix } from '../pagamento/bloco-pix';
import { TopoDaAula } from './topo';

const AULAS = (p: Plano) => (p.limite.tipo === 'livre' ? 99 : p.limite.aulas);

/** Próximo plano acima do atual (mais aulas), o mais barato. */
function planoAcima(atual: Plano | null, vitrine: Plano[]): Plano | null {
  const base = atual ? AULAS(atual) : 0;
  const mensal = (p: Plano) =>
    p.precos.find((x) => x.periodo === 'mensal')?.mensalCentavos ?? Infinity;
  return vitrine.filter((p) => AULAS(p) > base).sort((a, b) => mensal(a) - mensal(b))[0] ?? null;
}

/** /classes/[id]/limit: plano no limite, sem plano ou bloqueado. Avulsa por Pix, subir de plano ou esperar. */
export function Limite({ aulaId }: { aulaId: string }) {
  const aula = useAula(aulaId);
  const meu = useMeuPlano();
  const vitrine = useVitrineDePlanos();
  const agora = useAgora();
  const { academia } = useAcademiaAtual();

  const carregando = aula.isPending || meu.isPending || vitrine.isPending;
  const erro = aula.error ?? meu.error ?? vitrine.error;
  const a = aula.data;
  const sobre = a ? `${tituloDoDia(a.inicio, agora)} · ${formatarHora(a.inicio)}` : undefined;
  const titulo = a ? modalidadeDa(academia, a).nome : 'Aula';

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pt-5 pb-6">
      <TopoDaAula sobre={sobre} titulo={titulo} />
      {carregando ? (
        <Carregando rotulo="Carregando seu plano">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-20 w-full rounded-card" />
          <Skeleton className="h-20 w-full rounded-card" />
        </Carregando>
      ) : erro ? (
        <Banner
          tom="perigo"
          titulo="Não deu para carregar."
          acao={
            <Button
              variante="secundario"
              tamanho="pequeno"
              onClick={() => {
                void aula.refetch();
                void meu.refetch();
                void vitrine.refetch();
              }}
            >
              Tentar de novo
            </Button>
          }
        >
          {textoDoErro(erro)}
        </Banner>
      ) : !a ? (
        <EmptyState
          tamanho="tela"
          objeto="cone"
          titulo="Aula não encontrada"
          texto="Ela pode ter saído da agenda."
          acao={<Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>}
        />
      ) : (
        <Opcoes aula={a} meu={meu.data!} vitrine={vitrine.data ?? []} />
      )}
    </main>
  );
}

function Opcoes({ aula, meu, vitrine }: { aula: AulaParaAluno; meu: MeuPlano; vitrine: Plano[] }) {
  const { academia } = useAcademiaAtual();
  const semana = useSemana();
  const [etapa, setEtapa] = useState<'escolher' | 'pix' | 'pago'>('escolher');
  const situacao = podeFazerCheckin({
    assinatura: meu.assinatura,
    limite: meu.plano?.limite ?? null,
    usadasNaSemana: meu.usadasNaSemana,
    regras: academia.regras,
    diaDaAula: diaISO(aula.inicio),
  });
  const avulsa = academia.regras.avulsaPix && aula.estado === 'aberta';
  const acima = planoAcima(meu.plano, vitrine);
  const [opcao, setOpcao] = useState<'avulsa' | 'subir'>(avulsa ? 'avulsa' : 'subir');
  const dia = formatarDiaDaSemana(aula.inicio).toLowerCase();
  const hora = formatarHora(aula.inicio);

  if (etapa === 'pago') {
    return (
      <div className="flex flex-1 flex-col justify-center gap-3.5">
        <Carimbo className="flex size-[104px] -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent">
          <Check tamanho={56} espessura={3} />
        </Carimbo>
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold uppercase">
          Pago. Te vejo
          <br />
          {dia}, {hora}
        </h1>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          Aula avulsa não conta no limite do plano. Recibo no seu e-mail.
        </p>
        <Button bloco className="mt-6" render={<LinkAcademia href="/" />}>
          IR PARA O INÍCIO
        </Button>
      </div>
    );
  }

  if (etapa === 'pix') {
    return (
      <div className="flex flex-col gap-3.5">
        <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold">
          AULA AVULSA
          <br />
          {formatarReais(academia.regras.precoAvulsaCentavos)}
        </h1>
        <BlocoPix
          referencia={{ tipo: 'avulsa', aulaId: aula.id }}
          aoPagar={() => setEtapa('pago')}
        />
        <p className="m-0 text-center text-[14px] leading-[1.45] text-text-muted">
          Pague em até 15 min para garantir a vaga.
        </p>
        <Button variante="fantasma" onClick={() => setEtapa('escolher')}>
          Voltar às opções
        </Button>
      </div>
    );
  }

  if (situacao.ok) {
    return (
      <EmptyState
        tamanho="tela"
        objeto="anilha"
        titulo="Seu plano libera esta aula"
        texto="Volte para a agenda e faça o check-in."
        acao={<Button render={<LinkAcademia href={`/classes/${aula.id}`} />}>VER A AULA</Button>}
      />
    );
  }

  const b = situacao.bloqueio;
  if (b.motivo === 'atraso') {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold">
          CHECK-IN
          <br />
          BLOQUEADO
        </h1>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          A mensalidade está {plural(b.diasDeAtraso, 'dia', 'dias')} atrasada. Pague{' '}
          <strong className="text-text">{formatarReais(b.emAbertoCentavos)}</strong> e o check-in
          libera na hora.
        </p>
        <div className="mt-auto flex flex-col gap-1.5">
          <Button bloco render={<LinkAcademia href="/plan" />}>
            PAGAR AGORA
          </Button>
          <Button variante="fantasma" bloco render={<LinkAcademia href="/schedule" />}>
            Voltar para a agenda
          </Button>
        </div>
      </div>
    );
  }
  if (b.motivo === 'sem_plano') {
    return (
      <div className="flex flex-1 flex-col gap-4">
        <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold">
          FALTA
          <br />
          SEU PLANO
        </h1>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          {meu.assinatura?.status === 'pendente'
            ? 'Seu plano ainda não foi ativado. Combine na recepção ou escolha um plano no app.'
            : 'Escolha um plano para fazer check-in.'}
          {avulsa ? ' Ou faça só esta aula, no Pix.' : ''}
        </p>
        <div className="mt-auto flex flex-col gap-1.5">
          <Button bloco render={<LinkAcademia href="/plan" />}>
            ESCOLHER PLANO
          </Button>
          {avulsa ? (
            <Button variante="secundario" bloco onClick={() => setEtapa('pix')}>
              Aula avulsa · {formatarPreco(academia.regras.precoAvulsaCentavos)}
            </Button>
          ) : null}
        </div>
      </div>
    );
  }

  const opcoes = [
    ...(avulsa
      ? [
          {
            valor: 'avulsa' as const,
            titulo: 'Aula avulsa',
            descricao: 'Só esta aula, no Pix.',
            lado: (
              <span className="font-display text-[24px] font-extrabold whitespace-nowrap">
                {formatarPreco(academia.regras.precoAvulsaCentavos)}
              </span>
            ),
          },
        ]
      : []),
    ...(acima
      ? [
          {
            valor: 'subir' as const,
            titulo: `Subir para ${acima.nome}`,
            descricao: 'Vale na hora. Você paga só a diferença até o vencimento.',
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-1 flex-col gap-4">
      <section aria-label="Aulas da semana" className="flex flex-col gap-2.5">
        <h1 className="m-0 font-display text-[44px] leading-[.92] font-extrabold uppercase">
          Suas {b.limite} aulas da
          <br />
          semana já foram
        </h1>
        {semana.data ? (
          <WeekStrip
            titulo=""
            dias={diasDaFaixa(semana.data)}
            feitos={semana.data.feitos}
            meta={b.limite}
          />
        ) : null}
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          Seu plano é de{' '}
          <strong className="font-semibold text-text">
            {plural(b.limite, 'aula', 'aulas')} por semana
          </strong>
          . A semana reabre na segunda. Para treinar {dia}:
        </p>
      </section>
      {opcoes.length ? (
        <RadioCards rotulo="Opções" valor={opcao} aoMudar={setOpcao} opcoes={opcoes} />
      ) : null}
      <div className="mt-auto flex flex-col gap-1.5">
        {opcao === 'avulsa' && avulsa ? (
          <Button bloco onClick={() => setEtapa('pix')}>
            PAGAR {formatarPreco(academia.regras.precoAvulsaCentavos)} NO PIX
          </Button>
        ) : acima ? (
          <Button bloco render={<LinkAcademia href={`/plan/change?to=${acima.id}`} />}>
            SUBIR DE PLANO
          </Button>
        ) : null}
        <Button variante="fantasma" bloco render={<LinkAcademia href="/schedule" />}>
          Esperar segunda
        </Button>
      </div>
    </div>
  );
}
