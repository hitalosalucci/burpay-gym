import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { FormularioDaGestaoTela } from '@/features/gestao/formulario';

export default async function Pagina({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao
      slug={(await params).academia}
      permissao="regras:editar"
      nome="Cadastro do aluno"
    >
      <FormularioDaGestaoTela />
    </GuardaDePermissao>
  );
}
