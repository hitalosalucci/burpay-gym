'use client';

import { Button, Carregando, EmptyState, IconButton, Skeleton, cn, useToast } from '@burpay/ui';
import { Compartilhar, Fechar } from '@burpay/ui/icones';
import { useConquista } from '@/data/evolucao/evolucao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ErroDaTela, TelaInterna } from '../aluno/estados';
import { AnilhaQueEntra } from './anilha.movimento';
import {
  CLASSE_DA_ANILHA,
  NOME_DA_ANILHA,
  textoDaConquista,
  tituloDaConquista,
} from './apresentacao';

/** /progress/achievements/[id]: comemoração da conquista, com a anilha na cor do nível. */
export function ConquistaDesbloqueada({ id }: { id: string }) {
  const { academia } = useAcademiaAtual();
  const q = useConquista(id);
  const { mostrar } = useToast();
  const c = q.conquista;

  async function compartilhar() {
    if (!c) return;
    const texto = `${tituloDaConquista(c, academia)} · ${academia.marca.nome}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: texto, text: texto });
        return;
      }
      await navigator.clipboard.writeText(texto);
      mostrar({ texto: 'Texto copiado. Cole no seu story.', tom: 'sucesso' });
    } catch {
      // compartilhamento cancelado: nada a fazer
    }
  }

  return (
    <TelaInterna>
      <header className="flex justify-end">
        <IconButton rotulo="Fechar" render={<LinkAcademia href="/progress" />}>
          <Fechar tamanho={20} />
        </IconButton>
      </header>
      {q.isPending ? (
        <Carregando rotulo="Carregando a conquista">
          <Skeleton className="mx-auto size-[250px] rounded-full" />
        </Carregando>
      ) : q.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir a conquista."
          erro={q.error}
          refazer={() => void q.refetch()}
        />
      ) : !c ? (
        <EmptyState
          tamanho="tela"
          objeto="anilha"
          titulo="Conquista não encontrada"
          texto={
            academia.regras.conquistas
              ? 'Ela pode ter saído do catálogo.'
              : `A ${academia.marca.nomeCurto} não usa conquistas.`
          }
          acao={<Button render={<LinkAcademia href="/progress" />}>VER MINHA EVOLUÇÃO</Button>}
        />
      ) : (
        <>
          <div className="flex flex-1 flex-col items-center justify-center gap-5 text-center">
            <AnilhaQueEntra className="relative size-[250px]">
              <span
                className={cn(
                  'absolute inset-0 rounded-full border-[34px] border-solid',
                  c.desbloqueada ? CLASSE_DA_ANILHA[c.nivel] : 'border-border opacity-60',
                )}
              />
              <span className="absolute inset-[58px] rounded-full border-2 border-solid border-border" />
              <span className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-[88px] leading-[.85] font-extrabold tabular-nums">
                  {c.marco}
                </span>
                <span className="font-display text-[18px] font-bold tracking-[1px] text-text-muted">
                  {c.unidade}
                </span>
              </span>
            </AnilhaQueEntra>
            <div className="flex flex-col items-center gap-2">
              <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">
                {c.desbloqueada ? 'CONQUISTA' : 'AINDA NÃO'} · {NOME_DA_ANILHA[c.nivel]}
              </span>
              <h1 className="m-0 font-display text-[48px] leading-[.92] font-extrabold">
                {tituloDaConquista(c, academia)}
              </h1>
              <p className="m-0 max-w-[300px] text-[16px] leading-[1.45] text-text-muted">
                {textoDaConquista(c)}
              </p>
              {!c.desbloqueada ? (
                <span className="text-[14px] font-semibold tabular-nums">
                  {c.progresso.atual} de {c.progresso.alvo}
                </span>
              ) : null}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {c.desbloqueada ? (
              <Button bloco onClick={() => void compartilhar()}>
                <Compartilhar tamanho={20} />
                COMPARTILHAR NO STORY
              </Button>
            ) : null}
            <Button bloco variante="fantasma" render={<LinkAcademia href="/progress" />}>
              Ver todas as conquistas
            </Button>
          </div>
        </>
      )}
    </TelaInterna>
  );
}
