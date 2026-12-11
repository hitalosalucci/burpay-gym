import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { FinanceiroTela } from '@/features/gestao/financeiro';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="financeiro:ver" nome="Financeiro">
      <FinanceiroTela />
    </GuardaDePermissao>
  );
}
