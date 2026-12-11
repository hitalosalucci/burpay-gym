import { DetalheDoEvento } from '@/features/eventos/evento';

export default async function PaginaEvento({ params }: { params: Promise<{ id: string }> }) {
  return <DetalheDoEvento id={(await params).id} />;
}
