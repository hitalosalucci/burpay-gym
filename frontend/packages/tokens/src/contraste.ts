/** Cor RGB de 0 a 255. */
export type Rgb = readonly [number, number, number];

/** "#C8F03C" ou "#ccc" → [200, 240, 60]. Devolve null se não for hex válido. */
export function hexParaRgb(hex: string): Rgb | null {
  let h = String(hex ?? '')
    .replace('#', '')
    .trim();
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbParaHex(c: Rgb): string {
  return (
    '#' +
    c
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/** Luminância relativa (WCAG 2.x). */
export function luminancia(c: Rgb): number {
  const pesos = [0.2126, 0.7152, 0.0722] as const;
  return c.reduce((acc, v, i) => {
    const s = v / 255;
    const lin = s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    return acc + pesos[i]! * lin;
  }, 0);
}

/** Razão de contraste entre duas cores (1 a 21). */
export function razaoContraste(a: Rgb, b: Rgb): number {
  const la = luminancia(a);
  const lb = luminancia(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Mistura `a` com `b` na proporção t (0 = só a, 1 = só b). */
export function misturar(a: Rgb, b: Rgb, t: number): Rgb {
  return [0, 1, 2].map((i) => Math.round(a[i]! * (1 - t) + b[i]! * t)) as unknown as Rgb;
}
