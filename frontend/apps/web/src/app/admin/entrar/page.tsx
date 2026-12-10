import { PaginaDeTeste } from '@/componentes/pagina-de-teste';

/** Entrada do super-admin. O login real chega na Fase 7; até lá, use a barra de desenvolvimento. */
export default function EntrarAdmin() {
  return <PaginaDeTeste grupo="super-admin · entrar" academia={null} sessao={null} />;
}
