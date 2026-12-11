import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { PlanosDaGestaoTela } from '@/features/gestao/planos';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="regras:editar" nome="Planos">
      <PlanosDaGestaoTela />
    </GuardaDePermissao>
  );
}
