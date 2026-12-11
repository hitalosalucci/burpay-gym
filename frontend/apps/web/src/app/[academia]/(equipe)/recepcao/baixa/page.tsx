import { GuardaDePermissao } from '@/componentes/guarda-de-area';
import { BaixaNoBalcao } from '@/features/equipe/baixa';

export default async function PaginaBaixa({ params }: { params: Promise<{ academia: string }> }) {
  return (
    <GuardaDePermissao
      slug={(await params).academia}
      permissao="pagamentos:baixar"
      nome="Cobranças"
    >
      <BaixaNoBalcao />
    </GuardaDePermissao>
  );
}
