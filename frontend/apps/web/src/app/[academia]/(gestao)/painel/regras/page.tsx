import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { RegrasTela } from '@/features/gestao/regras';

export default async function PaginaRegras({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="regras:editar" nome="Regras">
      <RegrasTela />
    </GuardaDePermissao>
  );
}
