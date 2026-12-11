import { ListaDaAulaTela } from '@/features/equipe/lista';

export default async function PaginaListaDaAula({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  return <ListaDaAulaTela aulaId={(await params).classId} />;
}
