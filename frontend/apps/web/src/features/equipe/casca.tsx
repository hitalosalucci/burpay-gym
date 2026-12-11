'use client';

import type { ReactNode } from 'react';
import { Banner, TabBar, cn, type ItemDeAba } from '@burpay/ui';
import {
  Agenda,
  Carteira,
  Inicio,
  Pessoas,
  Reticencias,
  SemSinal,
  Treino,
} from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { usePode } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';

export type AbaDaEquipe = 'hoje' | 'agenda' | 'treinos' | 'alunos' | 'cobrancas' | 'mais';

/**
 * Abas da equipe, pelas permissões (ADR 0014): quem monta treino vê o dia do professor;
 * quem não monta vê o balcão. Treinos só no box; Cobranças só com baixa de pagamento.
 */
export function useAbasDaEquipe(): (Omit<ItemDeAba, 'atual'> & { id: AbaDaEquipe })[] {
  const { academia } = useAcademiaAtual();
  const monta = usePode('wod:editar');
  const recebe = usePode('pagamentos:baixar');
  const ve = usePode('alunos:ver');
  const hoje = monta ? '/coach' : '/front-desk';
  const abas: (Omit<ItemDeAba, 'atual'> & { id: AbaDaEquipe; mostrar: boolean })[] = monta
    ? [
        { id: 'hoje', rotulo: 'Hoje', icone: Inicio, href: hoje, mostrar: true },
        { id: 'agenda', rotulo: 'Agenda', icone: Agenda, href: '/coach/schedule', mostrar: true },
        {
          id: 'treinos',
          rotulo: 'Treinos',
          icone: Treino,
          href: '/coach/wod',
          mostrar: academia.tipo === 'box',
        },
        { id: 'alunos', rotulo: 'Alunos', icone: Pessoas, href: '/coach/students', mostrar: ve },
        { id: 'mais', rotulo: 'Mais', icone: Reticencias, href: '/staff/account', mostrar: true },
      ]
    : [
        { id: 'hoje', rotulo: 'Hoje', icone: Inicio, href: hoje, mostrar: true },
        { id: 'alunos', rotulo: 'Alunos', icone: Pessoas, href: '/coach/students', mostrar: ve },
        {
          id: 'cobrancas',
          rotulo: 'Cobranças',
          icone: Carteira,
          href: '/front-desk/payment',
          mostrar: recebe,
        },
        { id: 'agenda', rotulo: 'Agenda', icone: Agenda, href: '/coach/schedule', mostrar: true },
        { id: 'mais', rotulo: 'Mais', icone: Reticencias, href: '/staff/account', mostrar: true },
      ];
  return abas.filter((a) => a.mostrar).map(({ mostrar: _, ...a }) => a);
}

/** Casca das abas da equipe: conteúdo rolável e barra fixa embaixo. */
export function CascaDaEquipe({
  aba,
  children,
  className,
}: {
  aba: AbaDaEquipe;
  children: ReactNode;
  className?: string;
}) {
  const semInternet = useSemInternet();
  const abas = useAbasDaEquipe();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main
        data-tela
        className={cn('flex flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(72px+16px)]', className)}
      >
        {semInternet ? (
          <Banner tom="atencao" icone={SemSinal}>
            Sem internet. Mostrando o que ficou salvo; mudanças esperam a conexão.
          </Banner>
        ) : null}
        {children}
      </main>
      <TabBar
        rotulo="Navegação da equipe"
        className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md"
        link={LinkAcademia}
        itens={abas.map((a) => ({ ...a, atual: a.id === aba }))}
      />
    </div>
  );
}
