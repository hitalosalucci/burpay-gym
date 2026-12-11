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
import { useCaminhoNaAcademia } from '@/lib/endereco/caminho';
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

/** Fluxos focados da equipe: a chamada e o cadastro no balcão ficam sem a barra. */
const SEM_BARRA = [/^\/coach\/classes\/[^/]+\/attendance$/, /^\/front-desk\/sign-up$/];

const POR_PREFIXO: [RegExp, AbaDaEquipe][] = [
  [/^\/coach\/schedule(\/|$)/, 'agenda'],
  [/^\/coach\/wod(\/|$)/, 'treinos'],
  [/^\/coach\/students(\/|$)/, 'alunos'],
  [/^\/front-desk\/payment(\/|$)/, 'cobrancas'],
  [/^\/staff(\/|$)/, 'mais'],
  [/^\/(coach|front-desk)(\/|$)/, 'hoje'],
];

/** Aba destacada para o caminho dentro da academia; `null` = tela sem barra. */
export function abaDaEquipe(caminho: string): AbaDaEquipe | null {
  if (SEM_BARRA.some((r) => r.test(caminho))) return null;
  return POR_PREFIXO.find(([r]) => r.test(caminho))?.[1] ?? null;
}

/** Barra de abas da equipe, no layout da área: parada entre as telas, some nos fluxos focados. */
export function NavegacaoDaEquipe() {
  const abas = useAbasDaEquipe();
  const aba = abaDaEquipe(useCaminhoNaAcademia());
  if (!aba) return null;
  return (
    <TabBar
      rotulo="Navegação da equipe"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md"
      link={LinkAcademia}
      itens={abas.map((a) => ({ ...a, atual: a.id === aba }))}
    />
  );
}

/** Casca das abas da equipe: conteúdo rolável com o espaço da barra (que vem do layout). */
export function CascaDaEquipe({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const semInternet = useSemInternet();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main
        data-tela
        className={cn(
          'flex flex-1 flex-col gap-4 px-4 pt-4 pb-[calc(72px+16px+env(safe-area-inset-bottom,0px))]',
          className,
        )}
      >
        {semInternet ? (
          <Banner tom="atencao" icone={SemSinal}>
            Sem internet. Mostrando o que ficou salvo; mudanças esperam a conexão.
          </Banner>
        ) : null}
        {children}
      </main>
    </div>
  );
}
