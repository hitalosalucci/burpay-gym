import { ChamadaTela } from '@/features/equipe/chamada';

export default async function PaginaChamada({ params }: { params: Promise<{ aulaId: string }> }) {
  return <ChamadaTela aulaId={(await params).aulaId} />;
}
