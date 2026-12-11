import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { MarcaTela } from '@/features/gestao/marca';

export default async function PaginaMarca({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="marca:editar" nome="Marca">
      <MarcaTela />
    </GuardaDePermissao>
  );
}
