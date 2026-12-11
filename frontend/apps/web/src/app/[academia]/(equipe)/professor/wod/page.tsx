import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { WodDaSemanaTela } from '@/features/equipe/wod';

export default async function PaginaWod({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="wod:editar" nome="Treinos">
      <WodDaSemanaTela />
    </GuardaDePermissao>
  );
}
