import { Limite } from '@/features/aula/limite';

export default async function PaginaLimite({ params }: { params: Promise<{ id: string }> }) {
  return <Limite aulaId={(await params).id} />;
}
