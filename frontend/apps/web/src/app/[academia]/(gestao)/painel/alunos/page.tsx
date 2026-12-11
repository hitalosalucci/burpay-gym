import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { AlunosDaGestaoTela } from '@/features/gestao/alunos';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao slug={(await params).academia} permissao="alunos:ver" nome="Alunos">
      <AlunosDaGestaoTela />
    </GuardaDePermissao>
  );
}
