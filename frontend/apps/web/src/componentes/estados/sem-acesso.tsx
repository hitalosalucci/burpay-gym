/**
 * "Sem acesso" provisório da Fase 1. Na Fase 2 vira componente de estado de @burpay/ui
 * (quadro aluno/conta/Estados).
 */
export function SemAcesso({ nomeCurto, area }: { nomeCurto: string; area: string }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-5">
      <p className="text-overline text-text-muted uppercase">{area}</p>
      <h1 className="font-display text-title-2 uppercase">Área fechada para você</h1>
      <p className="text-body-lg text-text-muted">Só o dono da {nomeCurto} libera esta área.</p>
    </main>
  );
}
