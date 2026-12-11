import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { UnidadesTela } from '@/features/gestao/unidades';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="equipe:gerenciar" nome="Unidades">
      <UnidadesTela />
    </GuardaDePermissao>
  );
}
