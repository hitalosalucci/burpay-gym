'use client';

import type { ReactNode } from 'react';
import type { AulaDetalhe, AulaParaAluno } from '@burpay/contracts';
import { AvatarStack, Button, QuemVai, SlotsMeter, Skeleton, useToast, cn } from '@burpay/ui';
import {
  Ampulheta,
  Avancar,
  Chama,
  Check,
  Encerrada,
  Relogio,
  Sino,
  type Icone,
} from '@burpay/ui/icones';
import { formatarHora, plural, rotuloDoDia, tituloDoDia } from '@burpay/ui/formatos';
import {
  useAvisarAoAbrir,
  useCancelarCheckin,
  useCheckinsPendentes,
  useEntrarNaFila,
  useSairDaFila,
} from '@/data/agenda/agenda.hooks';
import { useAgora } from '@/data/relogio/relogio.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { useAcaoDeCheckin } from './acoes';
import { Carimbo } from './carimbo.movimento';
import {
  minutosDa,
  modalidadeDa,
  nomeDoCoach,
  pessoaNaAula,
  pessoaPresente,
  vagasLivres,
} from './apresentacao';

const PONTOS = { accent: 'bg-accent', secondary: 'bg-secondary', info: 'bg-info' } as const;

export interface DetalheDaAulaProps {
  aula: AulaParaAluno;
  /** Com o treino; chega depois da lista. */
  detalhe?: AulaDetalhe | null;
  /** Mostra "CHECK-IN FEITO" no topo (acabou de fazer). */
  recemFeito?: boolean;
  aoFazerCheckin?: () => void;
  /** Lista de quem vai aberta no lugar do detalhe. */
  vendoQuemVai?: boolean;
  aoVerQuemVai?: (ver: boolean) => void;
  /** Depois de cancelar (a folha fecha). */
  aoCancelar?: () => void;
}

/** Conteúdo da aula para o aluno: na folha da agenda e em /classes/[id]. */
export function DetalheDaAula({
  aula,
  detalhe,
  recemFeito = false,
  aoFazerCheckin,
  vendoQuemVai = false,
  aoVerQuemVai,
  aoCancelar,
}: DetalheDaAulaProps) {
  const { academia } = useAcademiaAtual();
  const agora = useAgora();
  const pendentes = useCheckinsPendentes();
  const acao = useAcaoDeCheckin();
  const cancelar = useCancelarCheckin();
  const entrarNaFila = useEntrarNaFila();
  const sairDaFila = useSairDaFila();
  const avisar = useAvisarAoAbrir();
  const { mostrar } = useToast();

  const modalidade = modalidadeDa(academia, aula);
  const hora = formatarHora(aula.inicio);
  const passada = aula.estado === 'encerrada' || aula.estado === 'treinou';
  const qv = aula.quemVai;
  const livres = vagasLivres(aula);
  const guardado = pendentes.includes(aula.id);

  if (vendoQuemVai) {
    return (
      <QuemVai
        total={qv.total}
        pessoas={qv.pessoas.map(pessoaPresente)}
        passada={passada}
        voltar={
          aoVerQuemVai
            ? {
                rotulo: `${hora} · ${modalidade.nome.toUpperCase()}`,
                aoVoltar: () => aoVerQuemVai(false),
              }
            : undefined
        }
      />
    );
  }

  async function checkin() {
    const r = await acao.fazer(aula.id, aula);
    if (r === 'feito' || r === 'guardado') aoFazerCheckin?.();
  }

  async function cancelarCheckin() {
    try {
      await cancelar.mutateAsync(aula.id);
      aoCancelar?.();
      mostrar({
        texto: `Check-in das ${hora} cancelado.`,
        acao: { rotulo: 'Desfazer', aoClicar: () => void acao.fazer(aula.id) },
        duracao: 5000,
      });
    } catch (e) {
      mostrar({ texto: textoDoErro(e), tom: 'erro' });
    }
  }

  async function mutar(p: Promise<unknown>) {
    try {
      await p;
    } catch (e) {
      mostrar({ texto: textoDoErro(e), tom: 'erro' });
    }
  }

  const aviso = avisoDaAula(aula, agora);
  const quemTexto =
    qv.modo === 'oculto'
      ? passada
        ? 'Aula encerrada'
        : aula.capacidade
          ? `Turma de ${aula.capacidade}`
          : 'Turma aberta'
      : `${qv.total} ${passada ? 'treinaram' : plural(qv.total, 'confirmado', 'confirmados').replace(/^\d+ /, '')}`;

  return (
    <div className="flex flex-col gap-3.5">
      {recemFeito || guardado ? (
        <div className="flex items-center gap-3" role="status">
          <span className="relative flex shrink-0">
            {/* Onda da cor da academia saindo do carimbo: o check-in "bateu". */}
            {guardado ? null : (
              <span
                aria-hidden
                className="absolute inset-0 animate-onda rounded-card bg-accent motion-reduce:hidden"
              />
            )}
            <Carimbo className="relative flex size-14 shrink-0 -rotate-6 items-center justify-center rounded-card bg-accent text-on-accent">
              {guardado ? <Ampulheta tamanho={30} /> : <Check tamanho={34} espessura={3} />}
            </Carimbo>
          </span>
          <span className="flex animate-entrar flex-col [animation-delay:120ms] motion-reduce:animate-none">
            <span className="font-display text-[32px] leading-none font-extrabold">
              {guardado ? 'CHECK-IN GUARDADO' : 'CHECK-IN FEITO'}
            </span>
            <span className="text-[14px] text-text-muted">
              {guardado
                ? 'Enviamos quando a internet voltar.'
                : `Te esperamos ${rotuloDoDia(aula.inicio, agora)} às ${hora}.`}
            </span>
          </span>
        </div>
      ) : null}

      <div className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
          {tituloDoDia(aula.inicio, agora)}
          {aula.sala ? ` · ${aula.sala.toUpperCase()}` : ''}
        </span>
        <div className="flex items-end justify-between gap-3">
          <span className="font-display text-[72px] leading-[.82] font-extrabold tabular-nums">
            {hora}
          </span>
          <span className="flex flex-col items-end pb-1">
            <span className="flex items-center gap-1.5 font-display text-[22px] font-extrabold uppercase">
              <span aria-hidden className={cn('size-2.5 rounded-full', PONTOS[modalidade.cor])} />
              {modalidade.nome}
            </span>
            <span className="text-[13px] text-text-muted">
              {nomeDoCoach(academia, aula.coach.apelido)} · {minutosDa(aula)} min
            </span>
          </span>
        </div>
      </div>

      {aula.capacidade ? (
        <div className="flex flex-col gap-1.5">
          <SlotsMeter
            variante="vagas"
            ocupadas={aula.ocupadas}
            total={aula.capacidade}
            minhaVaga={aula.estado === 'checkin_feito'}
          />
          <span className="flex justify-between text-[13px]">
            <span className="font-semibold">{quemTexto}</span>
            {!passada && livres !== null ? (
              <span className={livres > 0 && livres <= 3 ? 'text-warning' : 'text-text-muted'}>
                {livres === 0 ? 'Sem vagas' : plural(livres, 'vaga', 'vagas')}
              </span>
            ) : null}
          </span>
        </div>
      ) : (
        <span className="text-[13px] font-semibold">{quemTexto}</span>
      )}

      {qv.modo === 'fotos' && qv.total > 0 && aoVerQuemVai ? (
        <button
          type="button"
          onClick={() => aoVerQuemVai(true)}
          className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-card border border-solid border-border bg-bg px-3 py-2.5 text-left font-body text-text [--anel:var(--bg)]"
        >
          <AvatarStack
            pessoas={qv.pessoas.map(pessoaNaAula)}
            total={qv.total}
            maximo={6}
            tamanho={30}
          />
          <span className="flex-1 text-[14px] font-semibold">
            {passada ? 'Ver quem foi' : 'Ver quem vai'}
          </span>
          <Avancar tamanho={16} className="text-text-muted" />
        </button>
      ) : null}

      <div className="flex flex-col gap-1 rounded-card border border-solid border-border p-3">
        {detalhe === undefined ? (
          <>
            <Skeleton className="h-3 w-32" />
            <Skeleton className="h-4 w-full" />
          </>
        ) : (
          <>
            <span className="text-[11px] font-bold tracking-[1px] text-secondary uppercase">
              {detalhe?.treino.titulo ?? (academia.tipo === 'box' ? 'WOD' : 'TREINO')}
            </span>
            <span className="text-[14px] leading-[1.4]">
              {detalhe?.treino.texto ?? 'Sai na véspera, às 20:00.'}
            </span>
          </>
        )}
      </div>

      {aviso ? (
        <p className={cn('m-0 flex items-center gap-2 text-[13px]', aviso.cor)}>
          <aviso.icone tamanho={16} className="shrink-0" />
          {aviso.texto}
        </p>
      ) : null}

      <Acoes>
        {guardado ? null : aula.estado === 'aberta' ? (
          <Button
            bloco
            icone={<Check tamanho={22} espessura={3} />}
            carregando={acao.enviando}
            onClick={() => void checkin()}
          >
            FAZER CHECK-IN
          </Button>
        ) : aula.estado === 'lotada' ? (
          <Button
            bloco
            icone={<Ampulheta tamanho={20} />}
            carregando={entrarNaFila.isPending}
            onClick={() => void mutar(entrarNaFila.mutateAsync(aula.id))}
          >
            ENTRAR NA FILA
          </Button>
        ) : aula.estado === 'na_fila' ? (
          <Button
            bloco
            variante="secundario"
            carregando={sairDaFila.isPending}
            onClick={() => void mutar(sairDaFila.mutateAsync(aula.id))}
          >
            Sair da fila
          </Button>
        ) : aula.estado === 'abre_depois' ? (
          <Button
            bloco
            variante="secundario"
            aria-pressed={aula.avisarAoAbrir}
            icone={<Sino tamanho={20} />}
            carregando={avisar.isPending}
            className={
              aula.avisarAoAbrir ? 'border-accent bg-accent-soft text-accent-ink' : undefined
            }
            onClick={() => avisar.mutate({ aulaId: aula.id, ligado: !aula.avisarAoAbrir })}
          >
            {aula.avisarAoAbrir ? 'Vamos te avisar quando abrir' : 'Me avise quando abrir'}
          </Button>
        ) : aula.estado === 'checkin_feito' ? (
          <div className="grid grid-cols-2 gap-2">
            <Button
              variante="perigo"
              contorno
              carregando={cancelar.isPending}
              onClick={() => void cancelarCheckin()}
            >
              Cancelar check-in
            </Button>
            {aula.exigeConfirmacao && !aula.confirmada ? (
              <Button render={<LinkAcademia href={`/classes/${aula.id}/confirm`} />}>
                CONFIRMAR
              </Button>
            ) : (
              <Button render={<LinkAcademia href="/workout" />}>VER O TREINO</Button>
            )}
          </div>
        ) : aula.estado === 'treinou' && academia.tipo === 'box' ? (
          <Button
            bloco
            icone={<Chama tamanho={20} />}
            render={<LinkAcademia href={`/workout/result/${aula.id}`} />}
          >
            REGISTRAR RESULTADO
          </Button>
        ) : null}
      </Acoes>
    </div>
  );
}

function Acoes({ children }: { children: ReactNode }) {
  return children ? <div className="flex flex-col gap-2">{children}</div> : null;
}

function avisoDaAula(
  aula: AulaParaAluno,
  agora: Date,
): { icone: Icone; texto: string; cor: string } | null {
  const ate = formatarHora(aula.cancelarSemFaltaAte);
  switch (aula.estado) {
    case 'aberta':
    case 'checkin_feito':
      if (aula.entrouPelaFila) {
        return {
          icone: Ampulheta,
          texto: 'Você entrou pela fila. Cancele cedo se não puder ir.',
          cor: 'text-warning',
        };
      }
      return Date.parse(aula.cancelarSemFaltaAte) > agora.getTime()
        ? { icone: Relogio, texto: `Cancele até ${ate} sem contar falta.`, cor: 'text-text-muted' }
        : { icone: Relogio, texto: 'Cancelar agora conta como falta.', cor: 'text-warning' };
    case 'lotada':
      return {
        icone: Ampulheta,
        texto: `${aula.naFila ? `${plural(aula.naFila, 'pessoa', 'pessoas')} na fila. ` : ''}Se abrir vaga, você entra e a gente avisa.`,
        cor: 'text-warning',
      };
    case 'na_fila':
      return {
        icone: Ampulheta,
        texto: `Você é o ${aula.posicaoNaFila}º da fila. Se abrir vaga, você entra e a gente avisa.`,
        cor: 'text-warning',
      };
    case 'abre_depois':
      return aula.abreEm
        ? {
            icone: Relogio,
            texto: `O check-in desta aula abre ${rotuloDoDia(aula.abreEm, agora)} às ${formatarHora(aula.abreEm)}.`,
            cor: 'text-text-muted',
          }
        : null;
    case 'fechada':
      return { icone: Relogio, texto: 'O check-in desta aula já fechou.', cor: 'text-text-muted' };
    case 'treinou':
      return { icone: Chama, texto: 'Você treinou nesta aula.', cor: 'text-streak' };
    case 'encerrada':
      return { icone: Encerrada, texto: 'Aula encerrada.', cor: 'text-text-muted' };
    case 'cancelada':
      return { icone: Encerrada, texto: 'Aula cancelada pelo box.', cor: 'text-danger' };
    default:
      return null;
  }
}
