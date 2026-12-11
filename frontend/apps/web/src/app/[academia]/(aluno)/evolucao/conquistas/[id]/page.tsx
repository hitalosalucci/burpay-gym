import { ConquistaDesbloqueada } from '@/features/evolucao/conquista';

export default async function PaginaConquista({ params }: { params: Promise<{ id: string }> }) {
  return <ConquistaDesbloqueada id={(await params).id} />;
}
