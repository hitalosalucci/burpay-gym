import { Convite } from '@/features/cadastro/convite';

export default async function PaginaConvite({ params }: { params: Promise<{ codigo: string }> }) {
  return <Convite codigo={decodeURIComponent((await params).codigo)} />;
}
