'use client';

import type { ReactNode } from 'react';
import { Banner, cn } from '@burpay/ui';
import { SemSinal } from '@burpay/ui/icones';
import { useSemInternet } from '@/data/rede/rede.hooks';

export type { AbaDoAluno } from './navegacao';

export interface CascaDoAlunoProps {
  children: ReactNode;
  /** Aviso de sem internet próprio da tela (ex.: "Agenda salva às 16:50"); senão, o padrão. */
  avisoSemInternet?: ReactNode;
  /** Cards entram em sequência (início, evolução); sem isso, a tela entra inteira. */
  entrada?: boolean;
  className?: string;
}

/**
 * Casca das abas do aluno: conteúdo rolável com o espaço da barra de abas, que vem do layout da
 * área (`NavegacaoDoAluno`) e fica parada entre as telas.
 */
export function CascaDoAluno({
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
        className={cn(
          'flex flex-1 flex-col gap-3 px-4 pt-4 pb-[calc(72px+16px+env(safe-area-inset-bottom,0px))]',
          className,
        )}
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
    </div>
  );
}
