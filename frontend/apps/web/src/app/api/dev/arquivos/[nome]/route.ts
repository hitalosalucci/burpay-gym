import { NextResponse, type NextRequest } from 'next/server';
import { mockPermitido } from '@/data/config';
import { ler } from '../armazenamento';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ nome: string }> }) {
  if (!mockPermitido()) return new NextResponse(null, { status: 404 });
  const arquivo = await ler((await params).nome);
  if (!arquivo) return new NextResponse(null, { status: 404 });
  return new NextResponse(new Uint8Array(arquivo.bytes), {
    headers: {
      'content-type': arquivo.tipo,
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
      // SVG aberto direto não roda script: só serve como imagem.
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; sandbox",
    },
  });
}
