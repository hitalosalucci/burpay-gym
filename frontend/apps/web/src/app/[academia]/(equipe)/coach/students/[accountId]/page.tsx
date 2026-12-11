import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { AlunoParaEquipe } from '@/features/equipe/aluno';

export default async function PaginaAluno({
  params,
}: {
  params: Promise<{ academia: string; accountId: string }>;
}) {
  const { academia, accountId: contaId } = await params;
  return (
    <GuardaDePermissao slug={academia} permissao="alunos:ver" nome="Alunos">
      <AlunoParaEquipe contaId={contaId} />
    </GuardaDePermissao>
  );
}
