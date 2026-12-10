import { PaginaDeTeste } from '@/componentes/pagina-de-teste';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';

export default async function PaginaAdmin() {
  return (
    <PaginaDeTeste grupo="super-admin" academia={null} sessao={await sessaoDoServidor(null)} />
  );
}
