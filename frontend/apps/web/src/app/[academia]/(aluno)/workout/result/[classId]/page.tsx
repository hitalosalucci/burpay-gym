import { Resultado } from '@/features/treino/resultado';

export default async function PaginaResultado({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  return <Resultado aulaId={(await params).classId} />;
}
