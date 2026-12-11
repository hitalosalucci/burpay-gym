'use client';

import { useState } from 'react';
import { Banner, Button, Carregando, EmptyState, Skeleton } from '@burpay/ui';
import { useAula } from '@/data/agenda/agenda.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { DetalheDaAula } from '../agenda/detalhe-da-aula';
import { TopoDaAula } from './topo';

/** /classes/[id]: o mesmo conteúdo da folha da agenda, para link direto (avisos, notificações). */
export function Aula({ aulaId }: { aulaId: string }) {
  const aula = useAula(aulaId);
  const [quem, setQuem] = useState(false);
  const [feito, setFeito] = useState(false);
  return (
    <main
      data-tela
      data-tela-interna
      className="mx-auto flex min-h-dvh max-w-md flex-col gap-4 px-4 pt-5 pb-8"
    >
      <TopoDaAula titulo="Aula" />
      {aula.isPending ? (
        <Carregando rotulo="Carregando a aula">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full rounded-card" />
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
        <DetalheDaAula
          aula={aula.data}
          detalhe={aula.data}
          recemFeito={feito && aula.data.estado === 'checkin_feito'}
          aoFazerCheckin={() => setFeito(true)}
          vendoQuemVai={quem}
          aoVerQuemVai={setQuem}
        />
      )}
    </main>
  );
}
