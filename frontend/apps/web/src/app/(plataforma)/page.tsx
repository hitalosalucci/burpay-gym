import { Suspense } from 'react';
import { Encontre } from '@/features/plataforma/encontre';

export default function PaginaPlataforma() {
  // A busca lê ?codigo e ?busca (nuqs): a página estática espera a URL no cliente.
  return (
    <Suspense>
      <Encontre />
    </Suspense>
  );
}
