import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { calcularMarca } from '@burpay/tokens';
import { academiaDoServidor } from '@/data/academias/academias.servidor';

/** Barlow Condensed 800, a fonte dos títulos (ADR 0006). Lida do disco, fora do bundle. */
const fonteDaSigla = readFile(
  join(
    process.cwd(),
    'node_modules/@fontsource/barlow-condensed/files/barlow-condensed-latin-800-normal.woff',
  ),
);

const TAMANHOS: Record<string, { lado: number; margem: number }> = {
  '192': { lado: 192, margem: 0 },
  '512': { lado: 512, margem: 0 },
  // Área segura do maskable: o símbolo fica nos 80% do meio.
  maskable: { lado: 512, margem: 0.1 },
  apple: { lado: 180, margem: 0 },
};

/**
 * Ícone do app instalado, gerado da marca (sigla na cor principal). Na fase 2, o backend
 * gera a partir do logo que o dono envia (ADR 0005).
 */
export async function GET(
  _: Request,
  { params }: { params: Promise<{ academia: string; type: string }> },
) {
  const { academia: slug, type: tipo } = await params;
  const t = TAMANHOS[tipo];
  const academia = await academiaDoServidor(slug);
  if (!t || !academia) return new Response('Não encontrado', { status: 404 });
  // Ícones prontos da academia (ADR 0023): servidos como vieram, sem recorte.
  const prontos = academia.marca.icones;
  if (prontos) {
    const arquivo = {
      '192': prontos.png192,
      '512': prontos.png512,
      maskable: prontos.maskable512,
      apple: prontos.apple180,
    }[tipo];
    if (arquivo?.startsWith('/')) {
      const bytes = await readFile(join(process.cwd(), 'public', arquivo.replace(/^\/+/, '')));
      return new Response(new Uint8Array(bytes), {
        headers: { 'Content-Type': 'image/png', 'Cache-Control': 'public, max-age=604800' },
      });
    }
  }
  const { cores } = calcularMarca(academia.marca);
  const fonte = Math.round(
    t.lado * (1 - t.margem * 2) * (academia.marca.sigla.length > 2 ? 0.4 : 0.52),
  );
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: cores.accent,
        color: cores.onAccent,
        fontSize: fonte,
        fontFamily: 'Barlow Condensed',
        fontWeight: 800,
        letterSpacing: -fonte * 0.04,
      }}
    >
      {academia.marca.sigla}
    </div>,
    {
      width: t.lado,
      height: t.lado,
      fonts: [{ name: 'Barlow Condensed', data: await fonteDaSigla, weight: 800, style: 'normal' }],
      headers: { 'Cache-Control': 'public, max-age=604800' },
    },
  );
}
