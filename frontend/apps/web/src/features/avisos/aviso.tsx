'use client';

import { useEffect } from 'react';
import {
  Banner,
  Button,
  CATEGORIAS_DE_AVISO,
  Carregando,
  EmptyState,
  SeloDeAviso,
  Skeleton,
  useToast,
} from '@burpay/ui';
import { formatarData, formatarHora } from '@burpay/ui/formatos';
import { useAviso, useConfirmarLeitura, useMarcarLido } from '@/data/avisos/avisos.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';
import { Mudancas, ROTULO_DO_DESTINO, TextoDoAviso, rotaDoDestino } from './conteudo';

/** /notices/[id]: aviso completo. Abrir marca como lido; "Li e entendi" quando a academia pede. */
export function DetalheDoAviso({ id }: { id: string }) {
  const { academia } = useAcademiaAtual();
  const aviso = useAviso(id);
  const { mutate: marcarLido } = useMarcarLido();
  const confirmar = useConfirmarLeitura();
  const { mostrar } = useToast();
  const a = aviso.data;
  const lido = a?.lido;

  useEffect(() => {
    if (lido === false) marcarLido(id);
  }, [id, lido, marcarLido]);

  return (
    <TelaInterna>
      <TopoDaTela
        voltar="/notices"
        rotuloVoltar="Voltar para os avisos"
        sobre={a ? CATEGORIAS_DE_AVISO[a.categoria].rotulo : undefined}
        titulo="Aviso"
      />
      {aviso.isPending ? (
        <Carregando rotulo="Carregando o aviso">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-40 w-full" />
        </Carregando>
      ) : aviso.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir o aviso."
          erro={aviso.error}
          refazer={() => void aviso.refetch()}
        />
      ) : !a ? (
        <EmptyState
          tamanho="tela"
          objeto="cone"
          titulo="Aviso não encontrado"
          texto="Ele pode ter saído do ar."
          acao={<Button render={<LinkAcademia href="/notices" />}>VER OS AVISOS</Button>}
        />
      ) : (
        <>
          <span className="flex items-center gap-2 text-[12px] font-semibold tracking-[1px] text-text-muted">
            <SeloDeAviso categoria={a.categoria} tamanho={22} />
            AVISO DA {academia.marca.nomeCurto.toUpperCase()} · {formatarData(a.publicadoEm)},{' '}
            {formatarHora(a.publicadoEm)}
          </span>
          <h1 className="m-0 font-display text-[40px] leading-[.95] font-extrabold uppercase">
            {a.titulo}
          </h1>
          <TextoDoAviso texto={a.texto} className="text-text-muted" />
          <Mudancas aviso={a} />
          <div className="mt-auto flex flex-col gap-2 pt-2">
            {a.pedeConfirmacao ? (
              a.confirmadoEm ? (
                <Banner tom="sucesso" titulo="Leitura confirmada">
                  Em {formatarData(a.confirmadoEm)}, às {formatarHora(a.confirmadoEm)}.
                </Banner>
              ) : (
                <Button
                  bloco
                  carregando={confirmar.isPending}
                  onClick={() =>
                    confirmar.mutate(a.id, {
                      onSuccess: () => mostrar({ texto: 'Leitura confirmada.', tom: 'sucesso' }),
                      onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                    })
                  }
                >
                  LI E ENTENDI
                </Button>
              )
            ) : null}
            {a.destino ? (
              <Button
                bloco
                variante={a.pedeConfirmacao && !a.confirmadoEm ? 'fantasma' : 'primario'}
                render={<LinkAcademia href={rotaDoDestino(a.destino)!} />}
              >
                {ROTULO_DO_DESTINO[a.destino.tipo]}
              </Button>
            ) : null}
          </div>
        </>
      )}
    </TelaInterna>
  );
}
