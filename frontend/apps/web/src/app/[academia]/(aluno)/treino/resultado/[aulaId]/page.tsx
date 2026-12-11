import { Resultado } from '@/features/treino/resultado';

export default async function PaginaResultado({ params }: { params: Promise<{ aulaId: string }> }) {
  return <Resultado aulaId={(await params).aulaId} />;
}
