/** Máscaras de digitação dos formulários. Guardam só o que a pessoa digitou, formatado. */
const digitos = (s: string) => s.replace(/\D/g, '');

export function mascaraData(s: string): string {
  const d = digitos(s).slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/');
}

/** "14/03/1994" → "1994-03-14"; null se a data não existe. */
export function dataParaIso(s: string): string | null {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s);
  if (!m) return null;
  const [, d, mes, a] = m as unknown as [string, string, string, string];
  const dt = new Date(Date.UTC(Number(a), Number(mes) - 1, Number(d)));
  if (dt.getUTCDate() !== Number(d) || dt.getUTCMonth() !== Number(mes) - 1) return null;
  return `${a}-${mes}-${d}`;
}

export function isoParaData(iso: string | null | undefined): string {
  if (!iso) return '';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

export function mascaraCpf(s: string): string {
  const d = digitos(s).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

export function mascaraCelular(s: string): string {
  const d = digitos(s).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  const meio = d.length === 11 ? 5 : 4;
  if (d.length <= 2 + meio) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 2 + meio)}-${d.slice(2 + meio)}`;
}

export function mascaraCartao(s: string): string {
  return digitos(s)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function mascaraValidade(s: string): string {
  const d = digitos(s).slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

/** "742" → "7:42"; "0742" → "07:42" (tempo de WOD, minutos e segundos). */
export function mascaraTempo(s: string): string {
  const d = s.replace(/\D/g, '').slice(0, 4);
  if (d.length <= 2) return d;
  return `${d.slice(0, -2)}:${d.slice(-2)}`;
}

/** "57,5" ou "57.5" → 57.5; vazio ou inválido → null. */
export function lerNumero(s: string): number | null {
  const n = Number(s.replace(',', '.').trim());
  return s.trim() && Number.isFinite(n) ? n : null;
}
