/** Box não encontrado (código ou slug inexistente). A busca completa chega com a tela Encontre. */
export default async function BoxNaoEncontrado({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 p-5">
      <p className="text-overline text-text-muted uppercase">Burpay Gym</p>
      <h1 className="font-display text-title-1 uppercase" data-testid="titulo">
        Box não encontrado
      </h1>
      <p className="text-body-lg text-text-muted">
        Não achamos nenhum box com “{decodeURIComponent(codigo)}”. Confira o link que o seu box
        mandou.
      </p>
    </main>
  );
}
