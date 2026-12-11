'use client';

import { TabBar } from '@burpay/ui';
import { useCaminhoNaAcademia } from '@/lib/endereco/caminho';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { ABAS_DO_ALUNO, abaDoAluno } from './navegacao';

/**
 * Barra de abas do aluno, no layout da área: fica parada entre as telas e mostra a aba de origem
 * nas telas internas. Some nos fluxos focados e, no celular, enquanto o teclado está aberto.
 */
export function NavegacaoDoAluno() {
  const aba = abaDoAluno(useCaminhoNaAcademia());
  if (!aba) return null;
  return (
    <TabBar
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-md"
      link={LinkAcademia}
      itens={ABAS_DO_ALUNO.map((a) => ({ ...a, atual: a.id === aba }))}
    />
  );
}
