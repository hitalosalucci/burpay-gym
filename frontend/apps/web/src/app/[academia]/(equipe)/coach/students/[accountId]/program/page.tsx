import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { EditorDeFicha } from '@/features/equipe/ficha';

export default async function PaginaFicha({
  params,
}: {
  params: Promise<{ academia: string; accountId: string }>;
}) {
  const { academia, accountId: contaId } = await params;
  return (
    <GuardaDePermissao slug={academia} permissao="wod:editar" nome="Fichas">
      <EditorDeFicha contaId={contaId} />
    </GuardaDePermissao>
  );
}
