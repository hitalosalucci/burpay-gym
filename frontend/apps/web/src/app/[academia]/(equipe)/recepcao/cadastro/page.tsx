import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { CadastroNoBalcaoTela } from '@/features/equipe/cadastro';

export default async function PaginaCadastro({
  params,
}: {
  params: Promise<{ academia: string }>;
}) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="alunos:editar" nome="Cadastro">
      <CadastroNoBalcaoTela />
    </GuardaDePermissao>
  );
}
