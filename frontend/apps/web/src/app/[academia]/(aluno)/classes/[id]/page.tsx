import { Aula } from '@/features/aula/aula';

export default async function PaginaAula({ params }: { params: Promise<{ id: string }> }) {
  return <Aula aulaId={(await params).id} />;
}
