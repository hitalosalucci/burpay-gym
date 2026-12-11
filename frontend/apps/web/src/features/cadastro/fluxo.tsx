'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import type { PassoCadastro, RascunhoCadastro } from '@burpay/contracts';
import { Banner, Carregando, Skeleton, Steps } from '@burpay/ui';
import { SemSinal, Voltar } from '@burpay/ui/icones';
import {
  RASCUNHO_VAZIO,
  useRascunhoCadastro,
  useSalvarRascunho,
} from '@/data/cadastro/cadastro.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';

/** Passos com barra de progresso (1 a 7) e a rota de cada um. */
export const PASSOS: Record<
  Exclude<PassoCadastro, 'pronto' | 'notificacoes'>,
  { numero: number; rota: string; nome?: string }
> = {
  conta: { numero: 1, rota: '/sign-up/account' },
  codigo: { numero: 2, rota: '/sign-up/account?step=code' },
  dados: { numero: 3, rota: '/sign-up/details', nome: 'Seus dados' },
  meta: { numero: 4, rota: '/sign-up/goal' },
  saude: { numero: 5, rota: '/sign-up/health', nome: 'Saúde e termos' },
  plano: { numero: 6, rota: '/sign-up/plan', nome: 'Plano' },
  pagamento: { numero: 7, rota: '/sign-up/payment', nome: 'Pagamento' },
};
export const TOTAL_DE_PASSOS = 7;

export function rotaDoPasso(passo: PassoCadastro): string {
  if (passo === 'pronto') return '/sign-up/payment?step=done';
  if (passo === 'notificacoes') return '/sign-up/notifications';
  return PASSOS[passo].rota;
}

/** Rascunho do cadastro e como seguir: salva o que a pessoa preencheu e vai para o próximo passo. */
export function useFluxoDoCadastro() {
  const rascunho = useRascunhoCadastro();
  const salvar = useSalvarRascunho();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const atual = rascunho.data ?? RASCUNHO_VAZIO;
  return {
    carregando: rascunho.isPending,
    rascunho: atual,
    salvando: salvar.isPending,
    async seguir(mudancas: Partial<RascunhoCadastro>, proximo: PassoCadastro) {
      await salvar.mutateAsync({ ...atual, ...mudancas, passo: proximo });
      router.push(rota(rotaDoPasso(proximo)));
    },
    salvarSemSeguir: (mudancas: Partial<RascunhoCadastro>) =>
      salvar.mutateAsync({ ...atual, ...mudancas }),
  };
}

/**
 * Passos depois da conta precisam de sessão (a conta já existe). Sem ela, volta para o começo.
 */
export function usePrecisaDeConta(): boolean {
  const { data: sessao, isPending } = useSessao();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  useEffect(() => {
    if (!isPending && !sessao) router.replace(rota('/sign-up/account'));
  }, [isPending, sessao, router, rota]);
  return !!sessao;
}

export interface TelaDoPassoProps {
  passo: keyof typeof PASSOS;
  /** Rota do botão voltar. */
  voltar: string;
  /** Link "Pular" no canto (meta). */
  pular?: { href: string; aoPular?: () => void };
  carregando?: boolean;
  children: ReactNode;
}

/** Moldura dos passos: voltar, "Passo X de 7" com a barra, aviso sem internet e o conteúdo. */
export function TelaDoPasso({ passo, voltar, pular, carregando, children }: TelaDoPassoProps) {
  const p = PASSOS[passo];
  const semInternet = useSemInternet();
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col gap-5 px-5 pt-5 pb-7">
      <header className="flex items-center gap-3">
        <LinkAcademia
          href={voltar}
          data-voltar
          aria-label="Voltar"
          className="flex size-11 shrink-0 items-center justify-center rounded-ctl border border-solid border-border text-text"
        >
          <Voltar tamanho={20} />
        </LinkAcademia>
        <Steps atual={p.numero} total={TOTAL_DE_PASSOS} nome={p.nome} className="flex-1" />
        {pular ? (
          <LinkAcademia
            href={pular.href}
            onClick={pular.aoPular}
            className="flex h-11 items-center px-1 text-[15px] font-semibold text-accent-ink"
          >
            Pular
          </LinkAcademia>
        ) : null}
      </header>
      {semInternet ? (
        <Banner tom="atencao" icone={SemSinal} titulo="Sem internet." anunciar>
          O que você preencheu fica salvo. Siga quando a conexão voltar.
        </Banner>
      ) : null}
      {carregando ? (
        <Carregando rotulo="Carregando o cadastro" className="flex-1 justify-end gap-4">
          <Skeleton className="h-24 w-3/4" />
          <Skeleton className="h-[52px] w-full" />
          <Skeleton className="h-[52px] w-full" />
          <Skeleton className="h-14 w-full" />
        </Carregando>
      ) : (
        children
      )}
    </main>
  );
}

/** Título grande das telas de cadastro, com quebra de linha. */
export function TituloDoPasso({ linhas }: { linhas: string[] }) {
  return (
    <h1 className="m-0 font-display text-[52px] leading-[.92] font-extrabold uppercase">
      {linhas.map((l, i) => (
        <span key={i}>
          {i > 0 ? <br /> : null}
          {l}
        </span>
      ))}
    </h1>
  );
}
