import { Convite } from '@/features/cadastro/convite';

export default async function PaginaConvite({ params }: { params: Promise<{ code: string }> }) {
  return <Convite codigo={decodeURIComponent((await params).code)} />;
}
