import { DetalheDoAviso } from '@/features/avisos/aviso';

export default async function PaginaAviso({ params }: { params: Promise<{ id: string }> }) {
  return <DetalheDoAviso id={(await params).id} />;
}
