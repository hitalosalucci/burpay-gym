import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Arquivos enviados no painel (logo da abertura) na fase de mocks: ficam numa pasta
 * temporária do computador. Na fase 2, um storage de verdade devolve a URL.
 */
const PASTA = join(tmpdir(), 'burpay-gym-arquivos');

export const TIPOS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
} as const;
export type TipoAceito = keyof typeof TIPOS;

export const TAMANHO_MAXIMO = 1024 * 1024;

const NOME = /^[a-f0-9]{24}\.(png|jpg|webp|svg)$/;

export async function guardar(bytes: Buffer, tipo: TipoAceito): Promise<string> {
  const nome = `${createHash('sha256').update(bytes).digest('hex').slice(0, 24)}.${TIPOS[tipo]}`;
  await mkdir(PASTA, { recursive: true });
  await writeFile(join(PASTA, nome), bytes);
  return nome;
}

export async function ler(nome: string): Promise<{ bytes: Buffer; tipo: TipoAceito } | null> {
  if (!NOME.test(nome)) return null;
  const ext = nome.split('.').pop();
  const tipo = (Object.keys(TIPOS) as TipoAceito[]).find((t) => TIPOS[t] === ext)!;
  try {
    return { bytes: await readFile(join(PASTA, nome)), tipo };
  } catch {
    return null;
  }
}
