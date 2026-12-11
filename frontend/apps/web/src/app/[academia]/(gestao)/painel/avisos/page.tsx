import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { AvisosDaGestaoTela } from '@/features/gestao/avisos';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="avisos:publicar" nome="Avisos">
      <AvisosDaGestaoTela />
    </GuardaDePermissao>
  );
}
