import { EmptyState } from '@burpay/ui';

/** Área do super-admin sem a permissão da plataforma. Não há academia em volta. */
export function SemAcessoDaPlataforma() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-5">
      <p className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
        Super-admin · Burpay Gym
      </p>
      <EmptyState
        tamanho="tela"
        objeto="cadeado"
        titulo="Área fechada para você"
        texto="Esta área é só da equipe do Burpay Gym. Entre com a conta da plataforma."
      />
    </main>
  );
}
