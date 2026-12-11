import { coresPorTema } from '@burpay/tokens/tokens';
import { academiaDoServidor } from '@/data/academias/academias.servidor';
import { rotaDaAcademia } from '@/lib/endereco/endereco';

/** Manifest por academia (ADR 0005): nome, cores e ícones da marca; escopo do endereço. */
export async function GET(_: Request, { params }: { params: Promise<{ academia: string }> }) {
  const academia = await academiaDoServidor((await params).academia);
  if (!academia) return new Response('Academia não encontrada', { status: 404 });
  const m = academia.marca;
  // "/" no subdomínio, "/mare" no caminho. Sem barra no fim: o Next tira a barra com 308 e o
  // início sairia do escopo.
  const escopo = rotaDaAcademia(academia.endereco, '/');
  const icone = (tipo: string) => rotaDaAcademia(academia.endereco, `/icones/${tipo}`);
  const fundo = coresPorTema[m.tema].bg;
  return Response.json(
    {
      id: escopo,
      start_url: escopo,
      scope: escopo,
      name: m.nome,
      short_name: m.nomeCurto,
      description: m.frase,
      lang: 'pt-BR',
      display: 'standalone',
      orientation: 'portrait',
      theme_color: fundo,
      background_color: fundo,
      icons: [
        { src: icone('192'), sizes: '192x192', type: 'image/png', purpose: 'any' },
        { src: icone('512'), sizes: '512x512', type: 'image/png', purpose: 'any' },
        { src: icone('maskable'), sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      ],
    },
    {
      headers: {
        'Content-Type': 'application/manifest+json; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      },
    },
  );
}
