'use client';

import { useRouter } from 'next/navigation';
import { Button, EmptyState, useToast } from '@burpay/ui';
import type { PerfilAcademia } from '@burpay/contracts';
import { useTrocarPerfil } from '@/data/sessao/sessao.hooks';
import { NOME_DO_PERFIL } from '@/lib/acesso';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';

/**
 * Área que o perfil ativo não abre. Se outro perfil da mesma conta abre, oferece a troca;
 * senão, volta para o início do perfil ativo (quadro aluno/conta/Estados).
 */
export function SemAcesso({
  nomeCurto,
  area,
  atual,
  trocarPara,
  inicio,
}: {
  nomeCurto: string;
  area: string;
  atual?: PerfilAcademia | null;
  trocarPara?: PerfilAcademia | null;
  inicio?: string | null;
}) {
  const trocar = useTrocarPerfil();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-5">
      <p className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
        {area} · {nomeCurto}
      </p>
      <EmptyState
        tamanho="tela"
        objeto="cadeado"
        titulo={
          trocarPara && atual
            ? `Você está como ${NOME_DO_PERFIL[atual].toLowerCase()}`
            : 'Área fechada para você'
        }
        texto={
          trocarPara
            ? `Para abrir esta área, entre como ${NOME_DO_PERFIL[trocarPara].toLowerCase()}.`
            : `Só o dono da ${nomeCurto} libera esta área.`
        }
        acao={
          trocarPara ? (
            <Button
              carregando={trocar.isPending}
              onClick={() =>
                trocar.mutate(trocarPara, {
                  onSuccess: () => router.refresh(),
                  onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                })
              }
            >
              ENTRAR COMO {NOME_DO_PERFIL[trocarPara].toUpperCase()}
            </Button>
          ) : inicio ? (
            <Button render={<LinkAcademia href={inicio} />}>VOLTAR PARA O INÍCIO</Button>
          ) : (
            <Button onClick={() => router.replace(rota('/sign-in'))}>ENTRAR</Button>
          )
        }
      />
    </main>
  );
}
