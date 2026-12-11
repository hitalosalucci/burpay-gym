import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { AgendaDaGestaoTela } from '@/features/gestao/agenda';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="regras:editar" nome="Agenda">
      <AgendaDaGestaoTela />
    </GuardaDePermissao>
  );
}
