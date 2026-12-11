import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { EventosDaGestaoTela } from '@/features/gestao/eventos';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="eventos:gerenciar" nome="Eventos">
      <EventosDaGestaoTela />
    </GuardaDePermissao>
  );
}
