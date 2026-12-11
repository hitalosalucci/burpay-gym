import { NextResponse, type NextRequest } from 'next/server';
import type { ErroApi } from '@burpay/contracts';
import { mockPermitido } from '@/data/config';
import { guardar, TAMANHO_MAXIMO, TIPOS, type TipoAceito } from './armazenamento';

const erro = (codigo: ErroApi['codigo'], status: number, mensagem: string = codigo) =>
  NextResponse.json({ codigo, mensagem } satisfies ErroApi, { status });

/** Envio de arquivo simulado: o corpo é o próprio arquivo, com o tipo no content-type. */
export async function POST(req: NextRequest) {
  if (!mockPermitido()) return erro('NAO_ENCONTRADO', 404);
  const tipo = req.headers.get('content-type')?.split(';')[0]?.trim() ?? '';
  if (!(tipo in TIPOS)) return erro('DADOS_INVALIDOS', 415, 'Use PNG, JPG, WebP ou SVG.');
  const bytes = Buffer.from(await req.arrayBuffer());
  if (!bytes.length) return erro('DADOS_INVALIDOS', 400, 'Arquivo vazio.');
  if (bytes.length > TAMANHO_MAXIMO)
    return erro('DADOS_INVALIDOS', 413, 'Use um arquivo de até 1 MB.');
  const nome = await guardar(bytes, tipo as TipoAceito);
  return NextResponse.json({ url: `/api/dev/arquivos/${nome}` }, { status: 201 });
}
