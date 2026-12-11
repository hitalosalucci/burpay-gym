import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { AlunosDaEquipe } from '@/features/equipe/alunos';

export default async function PaginaAlunos({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="alunos:ver" nome="Alunos">
      <AlunosDaEquipe />
    </GuardaDePermissao>
  );
}
