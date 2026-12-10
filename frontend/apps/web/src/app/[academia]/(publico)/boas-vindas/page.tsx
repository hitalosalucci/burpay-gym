import { notFound } from 'next/navigation';
import { PaginaDeTeste } from '@/componentes/pagina-de-teste';
import { academiaDoServidor } from '@/data/academias/academias.servidor';
import { sessaoDoServidor } from '@/data/sessao/sessao.servidor';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  const academia = await academiaDoServidor((await params).academia);
  if (!academia) notFound();
  const sessao = await sessaoDoServidor(academia.id);
  return <PaginaDeTeste grupo="público · boas-vindas" academia={academia} sessao={sessao} />;
}
