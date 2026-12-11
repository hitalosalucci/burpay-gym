import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { PainelDoDonoTela } from '@/features/gestao/painel';

export default async function PaginaPainel({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="financeiro:ver" nome="Painel">
      <PainelDoDonoTela />
    </GuardaDePermissao>
  );
}
