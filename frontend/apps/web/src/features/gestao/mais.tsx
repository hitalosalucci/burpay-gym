'use client';

import { useRouter } from 'next/navigation';
import { Avatar, Button, useToast } from '@burpay/ui';
import { SetaDireita } from '@burpay/ui/icones';
import { useSair, useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { NOME_DO_PERFIL } from '@/lib/acesso';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ListaDePerfis } from '../conta/perfil';
import { CascaDaGestao, TituloDeSecao, useMenuDaGestao } from './casca';

/** Itens que já estão na barra de abas do celular. */
const NA_BARRA = new Set(['painel', 'alunos', 'financeiro', 'agenda']);

/** /dashboard/more: o resto do menu do dono no celular, troca de perfil e sair. */
export function MaisDaGestaoTela() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao().data;
  const menu = useMenuDaGestao().filter((m) => !NA_BARRA.has(m.id));
  const sair = useSair();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const perfil = sessao?.perfilAtivo;

  return (
    <CascaDaGestao secao="mais">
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
              · {academia.marca.nome}
            </span>
          </span>
        </section>
      ) : null}
      {menu.length ? (
        <nav aria-label="Gestão" className="flex flex-col">
          <TituloDeSecao>Gestão</TituloDeSecao>
          <ul className="m-0 mt-1 flex list-none flex-col p-0">
            {menu.map((m) => (
              <li key={m.id} className="border-b border-solid border-border">
                <LinkAcademia
                  href={m.rota}
                  className="flex min-h-[52px] items-center justify-between gap-3 text-[16px] font-semibold text-text no-underline"
                >
                  {m.rotulo}
                  <SetaDireita tamanho={18} className="text-text-muted" />
                </LinkAcademia>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
      {sessao && sessao.perfis.length > 1 ? (
        <section className="flex flex-col gap-2" aria-label="Perfis">
          <TituloDeSecao>Trocar de perfil</TituloDeSecao>
          <ListaDePerfis />
        </section>
      ) : null}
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
    </CascaDaGestao>
  );
}
