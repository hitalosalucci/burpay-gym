import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { EquipeDaGestaoTela } from '@/features/gestao/equipe';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao
      slug={(await params).academia}
      permissao="equipe:gerenciar"
      nome="Equipe e permissões"
    >
      <EquipeDaGestaoTela />
    </GuardaDePermissao>
  );
}
