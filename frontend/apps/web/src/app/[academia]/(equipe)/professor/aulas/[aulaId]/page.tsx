import { ListaDaAulaTela } from '@/features/equipe/lista';

export default async function PaginaListaDaAula({
  params,
}: {
  params: Promise<{ aulaId: string }>;
}) {
  return <ListaDaAulaTela aulaId={(await params).aulaId} />;
}
