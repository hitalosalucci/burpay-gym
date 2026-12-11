'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ComponentProps, ReactNode } from 'react';
import { Banner, cn, useToast } from '@burpay/ui';
import { SemSinal } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { useSair, useSessao } from '@/data/sessao/sessao.hooks';
import { textoDoErro } from '@/lib/erros';

export type SecaoDaPlataforma = 'academias' | 'nova' | 'cobranca' | 'saude';

/** Caminhos do painel da plataforma, no endereço público (admin.burpay.app/...). */
export const ROTA_DA_PLATAFORMA: Record<SecaoDaPlataforma, string> = {
  academias: '/',
  nova: '/gyms/new',
  cobranca: '/billing',
  saude: '/health',
};

const MENU: { id: SecaoDaPlataforma; rotulo: string }[] = [
  { id: 'academias', rotulo: 'Academias' },
  { id: 'nova', rotulo: 'Nova academia' },
  { id: 'cobranca', rotulo: 'Cobrança SaaS' },
  { id: 'saude', rotulo: 'Suporte e saúde' },
];

/** Link interno do painel da plataforma (não é rota de academia: sem `LinkAcademia`). */
export function LinkDaPlataforma({
  para,
  ...props
}: Omit<ComponentProps<typeof Link>, 'href'> & { para: string }) {
  return <Link href={para} {...props} />;
}

function Marca() {
  return (
    <span className="flex flex-col gap-1">
      <span className="flex items-center gap-1.5">
        <span className="font-display text-[22px] leading-none font-extrabold italic">BURPAY</span>
        <span className="border border-solid border-text px-[3px] font-display text-[11px] font-bold">
          GYM
        </span>
      </span>
      <span className="text-[12px] text-text-muted">Plataforma · super-admin</span>
    </span>
  );
}

function Sair() {
  const sair = useSair();
  const router = useRouter();
  const { mostrar } = useToast();
  return (
    <button
      type="button"
      disabled={sair.isPending}
      onClick={() =>
        sair.mutate(undefined, {
          onSuccess: () => router.replace('/sign-in'),
          onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
        })
      }
      className="flex h-11 items-center rounded-ctl px-3 text-[14px] font-semibold text-text-muted hover:bg-surface-raised hover:text-danger"
    >
      Sair
    </button>
  );
}

/**
 * Casca do painel da plataforma: barra lateral com a marca Burpay (desktop, PRD); no celular,
 * a marca no topo e o menu numa faixa que rola de lado.
 */
export function CascaDaPlataforma({
  secao,
  children,
}: {
  secao: SecaoDaPlataforma;
  children: ReactNode;
}) {
  const semInternet = useSemInternet();
  const sessao = useSessao().data;
  return (
    <div className="flex min-h-dvh">
      <nav
        aria-label="Menu da plataforma"
        className="sticky top-0 hidden h-dvh w-[236px] shrink-0 flex-col gap-6 border-r border-solid border-border px-4 py-6 lg:flex"
      >
        <LinkDaPlataforma para="/" className="text-text no-underline">
          <Marca />
        </LinkDaPlataforma>
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
          {MENU.map((m) => {
            const ativo = m.id === secao;
            return (
              <li key={m.id}>
                <LinkDaPlataforma
                  para={ROTA_DA_PLATAFORMA[m.id]}
                  aria-current={ativo ? 'page' : undefined}
                  className={cn(
                    'flex h-10 items-center rounded-ctl px-3 text-[15px] font-semibold no-underline transition-colors duration-150',
                    ativo
                      ? 'bg-accent text-on-accent'
                      : 'text-text-muted hover:bg-surface-raised hover:text-text',
                  )}
                >
                  {m.rotulo}
                </LinkDaPlataforma>
              </li>
            );
          })}
        </ul>
        <div className="mt-auto flex flex-col gap-1 border-t border-solid border-border pt-3">
          {sessao ? (
            <span className="truncate px-3 text-[13px] text-text-muted">{sessao.nome}</span>
          ) : null}
          <Sair />
        </div>
      </nav>
      <div className="flex w-full min-w-0 flex-1 flex-col">
        <header className="flex flex-col gap-3 border-b border-solid border-border px-4 pt-4 pb-2 lg:hidden">
          <div className="flex items-center justify-between">
            <Marca />
            <Sair />
          </div>
          <nav aria-label="Menu da plataforma" className="-mx-4 overflow-x-auto px-4">
            <ul className="m-0 flex w-max list-none gap-1.5 p-0">
              {MENU.map((m) => (
                <li key={m.id}>
                  <LinkDaPlataforma
                    para={ROTA_DA_PLATAFORMA[m.id]}
                    aria-current={m.id === secao ? 'page' : undefined}
                    className={cn(
                      'flex h-11 items-center rounded-ctl px-3 text-[14px] font-semibold whitespace-nowrap no-underline',
                      m.id === secao ? 'bg-accent text-on-accent' : 'text-text-muted',
                    )}
                  >
                    {m.rotulo}
                  </LinkDaPlataforma>
                </li>
              ))}
            </ul>
          </nav>
        </header>
        <main
          data-tela
          className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-10 lg:gap-6 lg:px-8 lg:pt-7"
        >
          {semInternet ? (
            <Banner tom="atencao" icone={SemSinal}>
              Sem internet. Mostrando o que ficou salvo; mudanças esperam a conexão.
            </Banner>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
