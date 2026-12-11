'use client';

import { useRouter } from 'next/navigation';
import type { PerfilAcademia } from '@burpay/contracts';
import { BrandMark, Button, EmptyState, useToast, cn } from '@burpay/ui';
import { Avancar } from '@burpay/ui/icones';
import { useSessao, useTrocarPerfil } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { INICIO_DO_PERFIL, NOME_DO_PERFIL } from '@/lib/acesso';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { TelaInterna, TopoDaTela } from '../aluno/estados';

const DESCRICAO: Record<PerfilAcademia, string> = {
  aluno: 'Agenda, treino e evolução',
  professor: 'Suas aulas, chamada e WOD',
  recepcao: 'Check-in, cadastro e baixa',
  dono: 'Painel, regras e financeiro',
};

/** /account/profile: trocar entre os perfis da mesma conta. Cada um abre o seu início. */
export function TrocarDePerfil() {
  const { academia } = useAcademiaAtual();
  const perfis = (useSessao().data?.perfis ?? []) as PerfilAcademia[];

  return (
    <TelaInterna>
      <TopoDaTela voltar="/account" rotuloVoltar="Voltar para a conta" titulo="Trocar de perfil" />
      {perfis.length < 2 ? (
        <EmptyState
          tamanho="tela"
          objeto="cone"
          titulo="Você tem um perfil só"
          texto="Quando a academia der outro papel para a sua conta, ele aparece aqui."
          acao={<Button render={<LinkAcademia href="/account" />}>VOLTAR PARA A CONTA</Button>}
        />
      ) : (
        <>
          <p className="m-0 text-[15px] text-text-muted">
            Você tem {perfis.length} perfis na {academia.marca.nomeCurto}. Cada um abre o seu
            início.
          </p>
          <ListaDePerfis />
        </>
      )}
    </TelaInterna>
  );
}

/** Perfis da conta: o atual marcado; tocar em outro troca e abre o início dele. */
export function ListaDePerfis() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao();
  const trocar = useTrocarPerfil();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const s = sessao.data;
  const perfis = (s?.perfis ?? []) as PerfilAcademia[];
  return (
    <ul
      className="m-0 flex list-none flex-col gap-2 p-0"
      aria-label={`Perfis na ${academia.marca.nomeCurto}`}
    >
      {perfis.map((p) => {
        const atual = s?.perfilAtivo === p;
        return (
          <li key={p}>
            <button
              type="button"
              aria-current={atual ? 'true' : undefined}
              disabled={trocar.isPending}
              onClick={() => {
                if (atual) return router.push(rota(INICIO_DO_PERFIL[p]));
                trocar.mutate(p, {
                  onSuccess: () => router.replace(rota(INICIO_DO_PERFIL[p])),
                  onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                });
              }}
              className={cn(
                'flex min-h-16 w-full cursor-pointer items-center gap-3 rounded-ctl border-solid bg-surface px-3.5 text-left font-body text-text',
                atual ? 'border-2 border-accent' : 'border border-border',
              )}
            >
              <BrandMark sigla={academia.marca.sigla} className="size-9 text-[15px]" />
              <span className="flex flex-1 flex-col">
                <span className="font-display text-[20px] leading-tight font-bold uppercase">
                  {NOME_DO_PERFIL[p]}
                </span>
                <span className="text-[13px] text-text-muted">{DESCRICAO[p]}</span>
              </span>
              {atual ? (
                <span className="text-[12px] font-semibold tracking-[1px] text-accent-ink">
                  AQUI
                </span>
              ) : (
                <Avancar tamanho={18} className="text-text-muted" />
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
