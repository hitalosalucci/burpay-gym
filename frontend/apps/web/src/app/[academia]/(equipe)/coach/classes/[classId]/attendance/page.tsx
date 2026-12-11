import { ChamadaTela } from '@/features/equipe/chamada';

export default async function PaginaChamada({ params }: { params: Promise<{ classId: string }> }) {
  return <ChamadaTela aulaId={(await params).classId} />;
}
