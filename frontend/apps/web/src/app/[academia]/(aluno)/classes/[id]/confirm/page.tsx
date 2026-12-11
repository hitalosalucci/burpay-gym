import { Confirmar } from '@/features/aula/confirmar';

export default async function PaginaConfirmar({ params }: { params: Promise<{ id: string }> }) {
  return <Confirmar aulaId={(await params).id} />;
}
