import { Encontre } from '@/features/plataforma/encontre';

/** /c/CODIGO que não existe: a busca do box, com o aviso de que o código não foi achado. */
export default async function BoxNaoEncontrado({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  return <Encontre naoEncontrado={decodeURIComponent(codigo).toUpperCase()} />;
}
