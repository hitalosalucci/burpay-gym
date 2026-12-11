'use client';

import type { ReactNode } from 'react';
import type { Permissao } from '@burpay/contracts';
import { Banner, TabBar, cn, type ItemDeAba } from '@burpay/ui';
import { Agenda, Carteira, Grafico, Pessoas, Reticencias, SemSinal } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { pode } from '@burpay/contracts';

export type SecaoDaGestao =
  | 'painel'
  | 'alunos'
  | 'financeiro'
  | 'planos'
  | 'agenda'
  | 'eventos'
  | 'avisos'
  | 'equipe'
  | 'regras'
  | 'formulario'
  | 'unidades'
  | 'marca'
  | 'mais';

interface ItemDoMenu {
  id: Exclude<SecaoDaGestao, 'mais'>;
  rotulo: string;
  rota: string;
  permissao: Permissao;
}

/** Menu do dono (quadros desktop/*): cada item some sem a permissão (ADR 0014). */
export const MENU_DA_GESTAO: readonly ItemDoMenu[] = [
  { id: 'painel', rotulo: 'Painel', rota: '/dashboard', permissao: 'financeiro:ver' },
  { id: 'alunos', rotulo: 'Alunos', rota: '/dashboard/students', permissao: 'alunos:ver' },
  {
    id: 'financeiro',
    rotulo: 'Financeiro',
    rota: '/dashboard/finance',
    permissao: 'financeiro:ver',
  },
  { id: 'planos', rotulo: 'Planos', rota: '/dashboard/plans', permissao: 'regras:editar' },
  { id: 'agenda', rotulo: 'Agenda', rota: '/dashboard/schedule', permissao: 'regras:editar' },
  { id: 'eventos', rotulo: 'Eventos', rota: '/dashboard/events', permissao: 'eventos:gerenciar' },
  { id: 'avisos', rotulo: 'Avisos', rota: '/dashboard/notices', permissao: 'avisos:publicar' },
  {
    id: 'equipe',
    rotulo: 'Equipe e permissões',
    rota: '/dashboard/team',
    permissao: 'equipe:gerenciar',
  },
  { id: 'regras', rotulo: 'Regras', rota: '/dashboard/rules', permissao: 'regras:editar' },
  {
    id: 'formulario',
    rotulo: 'Cadastro do aluno',
    rota: '/dashboard/sign-up-form',
    permissao: 'regras:editar',
  },
  {
    id: 'unidades',
    rotulo: 'Unidades',
    rota: '/dashboard/locations',
    permissao: 'equipe:gerenciar',
  },
  { id: 'marca', rotulo: 'Marca', rota: '/dashboard/brand', permissao: 'marca:editar' },
];

/** Itens do menu que a sessão pode abrir. */
export function useMenuDaGestao(): readonly ItemDoMenu[] {
  const { data: sessao } = useSessao();
  return MENU_DA_GESTAO.filter((m) => pode(sessao, m.permissao));
}

const ABAS: { id: SecaoDaGestao; rotulo: string; icone: ItemDeAba['icone'] }[] = [
  { id: 'painel', rotulo: 'Painel', icone: Grafico },
  { id: 'alunos', rotulo: 'Alunos', icone: Pessoas },
  { id: 'financeiro', rotulo: 'Financeiro', icone: Carteira },
  { id: 'agenda', rotulo: 'Agenda', icone: Agenda },
];

/** Abas do celular: as quatro principais que a sessão pode abrir e "Mais" com o resto. */
function useAbas(atual: SecaoDaGestao): ItemDeAba[] {
  const menu = useMenuDaGestao();
  const principais = new Set(ABAS.map((a) => a.id));
  const naAba = menu.some((m) => m.id === atual && principais.has(m.id));
  const abas = ABAS.flatMap((a) => {
    const item = menu.find((m) => m.id === a.id);
    return item
      ? [{ rotulo: a.rotulo, icone: a.icone, href: item.rota, atual: a.id === atual }]
      : [];
  });
  return [...abas, { rotulo: 'Mais', icone: Reticencias, href: '/dashboard/more', atual: !naAba }];
}

/** Barra lateral do desktop (a partir de lg). */
function BarraLateral({ atual }: { atual: SecaoDaGestao }) {
  const { academia } = useAcademiaAtual();
  const menu = useMenuDaGestao();
  return (
    <nav
      aria-label="Menu do dono"
      className="sticky top-0 hidden h-dvh w-[236px] shrink-0 flex-col gap-5 border-r border-solid border-border px-4 py-6 lg:flex"
    >
      <LinkAcademia
        href={menu[0]?.rota ?? '/dashboard'}
        className="flex items-center gap-2.5 text-text no-underline"
      >
        <span
          aria-hidden
          className="flex size-10 items-center justify-center rounded-ctl bg-accent font-display text-[17px] font-extrabold text-on-accent"
        >
          {academia.marca.sigla}
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-display text-[20px] leading-none font-bold uppercase">
            {academia.marca.nome}
          </span>
          <span className="truncate text-[12px] text-text-muted">{academia.marca.unidade}</span>
        </span>
      </LinkAcademia>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
        {menu.map((m) => {
          const ativo = m.id === atual;
          return (
            <li key={m.id}>
              <LinkAcademia
                href={m.rota}
                aria-current={ativo ? 'page' : undefined}
                className={cn(
                  'flex h-10 items-center rounded-ctl px-3 text-[15px] font-semibold no-underline transition-colors duration-150',
                  ativo
                    ? 'bg-accent text-on-accent'
                    : 'text-text-muted hover:bg-surface-raised hover:text-text',
                )}
              >
                {m.rotulo}
              </LinkAcademia>
            </li>
          );
        })}
      </ul>
      <LinkAcademia
        href="/dashboard/more"
        className="mt-auto flex h-10 items-center rounded-ctl px-3 text-[14px] font-semibold text-text-muted no-underline hover:bg-surface-raised hover:text-text"
      >
        Minha conta
      </LinkAcademia>
      <span aria-hidden className="flex items-center gap-1.5 text-text-disabled">
        <span className="font-display text-[16px] font-extrabold italic">BURPAY</span>
        <span className="border border-solid border-text-disabled px-[3px] font-display text-[10px] font-bold">
          GYM
        </span>
      </span>
    </nav>
  );
}

/** Topo do celular: sigla, "DONO · NOME" e uma ação. */
function TopoDoCelular({ acao }: { acao?: ReactNode }) {
  const { academia } = useAcademiaAtual();
  return (
    <header className="flex items-center gap-2.5 lg:hidden">
      <span
        aria-hidden
        className="flex size-9 items-center justify-center rounded-ctl bg-accent font-display text-[15px] font-extrabold text-on-accent"
      >
        {academia.marca.sigla}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
        Dono · {academia.marca.nome}
      </span>
      {acao}
    </header>
  );
}

/**
 * Casca do painel do dono: no desktop, barra lateral com o menu inteiro; no celular, topo com a
 * academia e abas embaixo (Painel, Alunos, Financeiro, Agenda e Mais).
 */
export function CascaDaGestao({
  secao,
  acaoNoCelular,
  children,
  className,
}: {
  secao: SecaoDaGestao;
  /** Ação no topo do celular (o desktop põe as ações no cabeçalho da tela). */
  acaoNoCelular?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const semInternet = useSemInternet();
  const abas = useAbas(secao);
  return (
    <div className="flex min-h-dvh">
      <BarraLateral atual={secao} />
      <div className="mx-auto flex w-full max-w-md min-w-0 flex-1 flex-col lg:max-w-none">
        <main
          data-tela
          className={cn(
            'flex flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(72px+16px)] lg:gap-6 lg:px-8 lg:pt-7 lg:pb-10',
            className,
          )}
        >
          <TopoDoCelular acao={acaoNoCelular} />
          {semInternet ? (
            <Banner tom="atencao" icone={SemSinal}>
              Sem internet. Mostrando o que ficou salvo; mudanças esperam a conexão.
            </Banner>
          ) : null}
          {children}
        </main>
        <TabBar
          rotulo="Navegação do dono"
          className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md lg:hidden"
          link={LinkAcademia}
          itens={abas}
        />
      </div>
    </div>
  );
}

/** Cabeçalho das telas do painel: sobretítulo, título grande e ações à direita. */
export function CabecalhoDaGestao({
  sobre,
  titulo,
  acoes,
}: {
  sobre?: ReactNode;
  titulo: ReactNode;
  acoes?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        {sobre ? (
          <span className="text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
            {sobre}
          </span>
        ) : null}
        <h1 className="m-0 font-display text-[40px] leading-none font-extrabold uppercase lg:text-[48px]">
          {titulo}
        </h1>
      </div>
      {acoes ? <div className="flex flex-wrap items-center gap-2">{acoes}</div> : null}
    </header>
  );
}

/** Rótulo de seção (caixa alta, cinza). */
export function TituloDeSecao({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 id={id} className="m-0 text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
      {children}
    </h2>
  );
}

/** Bloco do painel: superfície com borda. */
export function Bloco({
  children,
  className,
  rotulo,
}: {
  children: ReactNode;
  className?: string;
  /** Nome da região para leitores de tela. */
  rotulo?: string;
}) {
  return (
    <section
      aria-label={rotulo}
      className={cn(
        'flex flex-col gap-3 rounded-card border border-solid border-border bg-surface p-4',
        className,
      )}
    >
      {children}
    </section>
  );
}
