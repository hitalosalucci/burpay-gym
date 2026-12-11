'use client';

import type { ReactNode } from 'react';
import { Banner, TabBar, cn, type ItemDeAba } from '@burpay/ui';
import { Agenda, Evolucao, Inicio, Pessoa, SemSinal, Treino } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';
import { LinkAcademia } from '@/lib/endereco/link-academia';

export type AbaDoAluno = 'inicio' | 'agenda' | 'treino' | 'evolucao' | 'conta';

const ABAS: (Omit<ItemDeAba, 'atual'> & { id: AbaDoAluno })[] = [
  { id: 'inicio', rotulo: 'Início', icone: Inicio, href: '/' },
  { id: 'agenda', rotulo: 'Agenda', icone: Agenda, href: '/schedule' },
  { id: 'treino', rotulo: 'Treino', icone: Treino, href: '/workout' },
  { id: 'evolucao', rotulo: 'Evolução', icone: Evolucao, href: '/progress' },
  { id: 'conta', rotulo: 'Conta', icone: Pessoa, href: '/account' },
];

export interface CascaDoAlunoProps {
  aba: AbaDoAluno;
  children: ReactNode;
  /** Aviso de sem internet próprio da tela (ex.: "Agenda salva às 16:50"); senão, o padrão. */
  avisoSemInternet?: ReactNode;
  /** Cards entram em sequência (início, evolução); sem isso, a tela entra inteira. */
  entrada?: boolean;
  className?: string;
}

/** Casca das abas do aluno: conteúdo rolável e barra de 5 abas fixa embaixo. */
export function CascaDoAluno({
  aba,
  children,
  avisoSemInternet,
  entrada,
  className,
}: CascaDoAlunoProps) {
  const semInternet = useSemInternet();
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col">
      <main
        data-tela={entrada ? undefined : ''}
        data-entrada={entrada ? '' : undefined}
        className={cn('flex flex-1 flex-col gap-3 px-4 pt-4 pb-[calc(72px+16px)]', className)}
      >
        {semInternet
          ? (avisoSemInternet ?? (
              <Banner tom="atencao" icone={SemSinal}>
                Sem internet. Mostrando o que ficou salvo.
              </Banner>
            ))
          : null}
        {children}
      </main>
      <TabBar
        className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md"
        link={LinkAcademia}
        itens={ABAS.map((a) => ({ ...a, atual: a.id === aba }))}
      />
    </div>
  );
}
