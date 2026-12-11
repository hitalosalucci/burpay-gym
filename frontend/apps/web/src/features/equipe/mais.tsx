'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Button, useToast } from '@burpay/ui';
import { useSair, useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { NOME_DO_PERFIL } from '@/lib/acesso';
import { useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ListaDePerfis } from '../conta/perfil';
import { CascaDaEquipe } from './casca';

/** /staff/account: quem está logado, troca de perfil e sair (aba "Mais" da equipe). */
export function MaisDaEquipe() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao().data;
  const sair = useSair();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const perfil = sessao?.perfilAtivo;

  return (
    <CascaDaEquipe aba="mais">
      <h1 className="m-0 font-display text-[44px] leading-none font-extrabold uppercase">Mais</h1>
      {sessao ? (
        <section className="flex items-center gap-3">
          <Avatar
            nome={sessao.nome}
            iniciais={sessao.iniciais}
            cor={sessao.corAvatar as 1 | 2 | 3 | 4 | 5 | 6}
            tamanho={56}
          />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[18px] font-semibold">{sessao.nome}</span>
            <span className="text-[13px] text-text-muted">
              {perfil && perfil in NOME_DO_PERFIL
                ? NOME_DO_PERFIL[perfil as keyof typeof NOME_DO_PERFIL]
                : ''}{' '}
              · {academia.marca.nomeCurto}
            </span>
          </span>
        </section>
      ) : null}
      {sessao && sessao.perfis.length > 1 ? (
        <section className="flex flex-col gap-2" aria-label="Perfis">
          <h2 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
            Trocar de perfil
          </h2>
          <ListaDePerfis />
        </section>
      ) : null}
      <p className="m-0 text-[13px] leading-[1.4] text-text-muted">
        Precisa de outra permissão? Fale com quem administra a {academia.marca.nomeCurto}.
      </p>
      <Button
        variante="fantasma"
        bloco
        className="mt-auto text-danger"
        carregando={sair.isPending}
        onClick={() =>
          sair.mutate(undefined, {
            onSuccess: () => router.replace(rota('/sign-in')),
            onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
          })
        }
      >
        Sair da conta
      </Button>
    </CascaDaEquipe>
  );
}
