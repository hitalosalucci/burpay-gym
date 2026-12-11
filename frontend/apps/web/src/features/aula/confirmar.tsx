'use client';

import { useState } from 'react';
import type { AulaParaAluno } from '@burpay/contracts';
import { prazoDeConfirmacao } from '@burpay/contracts/regras';
import { Banner, Button, Carregando, EmptyState, Skeleton, useToast } from '@burpay/ui';
import { Check } from '@burpay/ui/icones';
import { formatarHora, rotuloDoDia, tituloDoDia } from '@burpay/ui/formatos';
import { useAula, useConfirmarPresenca } from '@/data/agenda/agenda.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { useAcaoDeCheckin } from '../agenda/acoes';
import { modalidadeDa, nomeDoCoach } from '../agenda/apresentacao';
import { Carimbo } from '../agenda/carimbo.movimento';
import { TopoDaAula } from './topo';

/** /classes/[id]/confirm: confirmação obrigatória na véspera, nos horários que o dono marcou. */
export function Confirmar({ aulaId }: { aulaId: string }) {
  const aula = useAula(aulaId);
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pt-5 pb-6">
      <TopoDaAula titulo="Confirmar presença" />
      {aula.isPending ? (
        <Carregando rotulo="Carregando a aula">
          <Skeleton className="h-28 w-2/3" />
          <Skeleton className="h-16 w-full rounded-card" />
        </Carregando>
      ) : aula.isError ? (
        <Banner
          tom="perigo"
          titulo="Não deu para abrir a aula."
          acao={
            <Button variante="secundario" tamanho="pequeno" onClick={() => aula.refetch()}>
              Tentar de novo
            </Button>
          }
        >
          {textoDoErro(aula.error)}
        </Banner>
      ) : !aula.data ? (
        <EmptyState
          tamanho="tela"
          objeto="cone"
          titulo="Aula não encontrada"
          texto="Ela pode ter saído da agenda."
          acao={<Button render={<LinkAcademia href="/schedule" />}>VER A AGENDA</Button>}
        />
      ) : (
        <Pergunta aula={aula.data} />
      )}
    </main>
  );
}

function Pergunta({ aula }: { aula: AulaParaAluno }) {
  const { academia } = useAcademiaAtual();
  const agora = useAgora({ segundos: true });
  const confirmar = useConfirmarPresenca();
  const acao = useAcaoDeCheckin();
  const { mostrar } = useToast();
  const [resposta, setResposta] = useState<'vou' | 'nao' | null>(null);
  const hora = formatarHora(aula.inicio);
  const dia = rotuloDoDia(aula.inicio, agora);
  const prazo = prazoDeConfirmacao(aula, academia.regras);
  const restam = Math.max(0, prazo.getTime() - agora.getTime());
  const h = Math.floor(restam / 3_600_000);
  const min = Math.floor((restam % 3_600_000) / 60_000);

  async function responder(vou: boolean) {
    try {
      await confirmar.mutateAsync({ aulaId: aula.id, vou });
      setResposta(vou ? 'vou' : 'nao');
    } catch (e) {
      mostrar({ texto: textoDoErro(e), tom: 'erro' });
    }
  }

  if (
    resposta === 'vou' ||
    (aula.estado === 'checkin_feito' &&
      aula.confirmada &&
      resposta === null &&
      aula.exigeConfirmacao)
  ) {
    return (
      <div className="flex flex-1 flex-col justify-center gap-3.5">
        <Carimbo className="flex size-[104px] -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent">
          <Check tamanho={56} espessura={3} />
        </Carimbo>
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold uppercase">
          Confirmado.
          <br />
          {hora} {dia}
        </h1>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          Mudou de ideia? Cancele até {formatarHora(aula.cancelarSemFaltaAte)}.
        </p>
        <Button bloco className="mt-6" render={<LinkAcademia href="/" />}>
          IR PARA O INÍCIO
        </Button>
      </div>
    );
  }
  if (resposta === 'nao') {
    return (
      <div className="flex flex-1 flex-col justify-center gap-3.5">
        <h1 className="m-0 font-display text-[56px] leading-[.9] font-extrabold">VAGA LIBERADA</h1>
        <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
          Obrigado por avisar. Não conta como falta.
        </p>
        <Button bloco className="mt-6" render={<LinkAcademia href="/schedule" />}>
          VER A AGENDA
        </Button>
        <Button
          variante="fantasma"
          onClick={async () => {
            const r = await acao.fazer(aula.id, aula);
            if (r === 'feito' || r === 'guardado') setResposta(null);
          }}
        >
          Desfazer
        </Button>
      </div>
    );
  }
  if (aula.estado !== 'checkin_feito' || !aula.exigeConfirmacao) {
    return (
      <EmptyState
        tamanho="tela"
        objeto="anilha"
        titulo="Nada para confirmar"
        texto={
          aula.estado === 'checkin_feito'
            ? 'Esta aula não pede confirmação. Seu check-in está feito.'
            : 'Você não tem check-in nesta aula.'
        }
        acao={<Button render={<LinkAcademia href={`/classes/${aula.id}`} />}>VER A AULA</Button>}
      />
    );
  }
  if (restam === 0) {
    return (
      <EmptyState
        tamanho="tela"
        objeto="cone"
        titulo="A confirmação fechou"
        texto="Sua vaga foi para a fila. Se ainda quiser ir, entre na fila pela agenda."
        acao={<Button render={<LinkAcademia href={`/classes/${aula.id}`} />}>VER A AULA</Button>}
      />
    );
  }

  const modalidade = modalidadeDa(academia, aula);
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div className="flex flex-col gap-1 pt-2.5">
        <span className="text-[12px] font-semibold tracking-[1px] text-warning">
          CONFIRMAÇÃO FECHA EM
        </span>
        <span
          className="font-display text-[112px] leading-[.82] font-extrabold tabular-nums"
          role="timer"
        >
          {h}:{String(min).padStart(2, '0')}
        </span>
        <span className="text-[14px] text-text-muted">
          {h ? 'horas' : 'minutos'} · até {formatarHora(prazo)} de {rotuloDoDia(prazo, agora)}
        </span>
      </div>
      <div className="flex items-center gap-3 rounded-card border border-solid border-border bg-surface px-3.5 py-3">
        <span className="font-display text-[36px] leading-none font-extrabold tabular-nums">
          {hora}
        </span>
        <span className="flex flex-1 flex-col">
          <span className="font-semibold">
            {tituloDoDia(aula.inicio, agora).charAt(0)}
            {tituloDoDia(aula.inicio, agora).slice(1).toLowerCase()} · {modalidade.nome}
          </span>
          <span className="text-[13px] text-text-muted">
            {nomeDoCoach(academia, aula.coach.apelido)}
            {aula.capacidade ? ` · ${aula.ocupadas} de ${aula.capacidade} confirmados` : ''}
            {aula.naFila ? ` · ${aula.naFila} na fila` : ''}
          </span>
        </span>
      </div>
      <p className="m-0 text-[15px] leading-[1.45] text-text-muted">
        Confirme até {formatarHora(prazo)} para manter sua vaga.
      </p>
      <div className="mt-auto flex flex-col gap-2">
        <Button
          bloco
          carregando={confirmar.isPending && confirmar.variables?.vou}
          onClick={() => void responder(true)}
        >
          CONFIRMO, VOU
        </Button>
        <Button
          variante="secundario"
          bloco
          carregando={confirmar.isPending && !confirmar.variables?.vou}
          onClick={() => void responder(false)}
        >
          Não vou, liberar a vaga
        </Button>
      </div>
    </div>
  );
}
