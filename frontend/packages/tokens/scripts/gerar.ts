/**
 * Gera dist/tokens.css e dist/tokens.ts a partir de tokens.json (cópia do Design System).
 * Rode depois de atualizar tokens.json: `pnpm --filter @burpay/tokens gerar`.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

type Valor = string | number | { escuro: string; claro: string };
interface Token {
  name: string;
  value: Valor;
}
interface EstiloTipo {
  name: string;
  fontSize: string;
  lineHeight: number;
  fontWeight: number;
  letterSpacing?: string;
}
interface TokensJson {
  color: { tokens: Token[] };
  type: {
    families: { display: string; text: string };
    groups: { family: 'display' | 'text'; styles: EstiloTipo[] }[];
  };
  spacing: { tokens: Token[] };
  radius: { tokens: Token[] };
  size: { tokens: Token[] };
  shadow: { tokens: Token[] };
  motion: { tokens: Token[] };
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const json = JSON.parse(readFileSync(join(raiz, 'tokens.json'), 'utf8')) as TokensJson;

const ref = (v: string) => v.replace(/\{([a-z0-9-]+)\}/g, 'var(--$1)');
const ehTemado = (v: Valor): v is { escuro: string; claro: string } =>
  typeof v === 'object' && v !== null && 'escuro' in v;

const raizCss: string[] = [];
const escuro: string[] = [];
const claro: string[] = [];
const temados = (lista: Token[]) => {
  for (const t of lista) {
    if (ehTemado(t.value)) {
      escuro.push(`  --${t.name}: ${ref(t.value.escuro)};`);
      claro.push(`  --${t.name}: ${ref(t.value.claro)};`);
    } else {
      raizCss.push(`  --${t.name}: ${ref(String(t.value))};`);
    }
  }
};

temados(json.color.tokens);
temados(json.shadow.tokens);
for (const lista of [
  json.spacing.tokens,
  json.radius.tokens,
  json.size.tokens,
  json.motion.tokens,
]) {
  for (const t of lista) raizCss.push(`  --${t.name}: ${String(t.value)};`);
}

// Tipografia: vai para dist/tema.css como bloco @theme do Tailwind (classes text-title-1, text-caption…).
// As famílias vêm de next/font (--fonte-barlow, --fonte-barlow-condensed), com o fallback do DS.
// Ficam num @theme inline: a classe font-display resolve a variável do next/font no próprio
// elemento, e não no :root (onde ela só existe se o <html> tiver as classes da fonte).
const familiasTw = [
  `  --font-display: var(--fonte-barlow-condensed), ${json.type.families.display};`,
  `  --font-body: var(--fonte-barlow), ${json.type.families.text};`,
];
const estilosTipo: Record<string, EstiloTipo & { family: string }> = {};
const temaTw: string[] = [];
for (const g of json.type.groups) {
  for (const s of g.styles) {
    estilosTipo[s.name] = { ...s, family: g.family };
    temaTw.push(`  --text-${s.name}: ${s.fontSize};`);
    temaTw.push(`  --text-${s.name}--line-height: ${s.lineHeight};`);
    temaTw.push(`  --text-${s.name}--font-weight: ${s.fontWeight};`);
    if (s.letterSpacing) temaTw.push(`  --text-${s.name}--letter-spacing: ${s.letterSpacing};`);
  }
}

// Presets de cantos (ADR 0006). Sem atributo = Retos.
const cantos = `:root {
  --r-card: 0px;
  --r-ctl: 0px;
  --r-day: 0px;
}
[data-corners='suaves'] {
  --r-card: 8px;
  --r-ctl: 8px;
  --r-day: 6px;
}
[data-corners='arredondados'] {
  --r-card: 20px;
  --r-ctl: 28px;
  --r-day: 999px;
}`;

const css = `/* Gerado por scripts/gerar.ts a partir de tokens.json. Não edite à mão. */
:root {
${raizCss.join('\n')}
}
:root,
[data-theme='escuro'] {
${escuro.join('\n')}
  color-scheme: dark;
}
[data-theme='claro'] {
${claro.join('\n')}
  color-scheme: light;
}
${cantos}
`;

const valoresTema = (tema: 'escuro' | 'claro') =>
  Object.fromEntries(
    json.color.tokens.map((t) => [t.name, ehTemado(t.value) ? t.value[tema] : String(t.value)]),
  );

const ts = `/* Gerado por scripts/gerar.ts a partir de tokens.json. Não edite à mão. */
export const coresPorTema = ${JSON.stringify({ escuro: valoresTema('escuro'), claro: valoresTema('claro') }, null, 2)} as const;

export const estilosTipo = ${JSON.stringify(estilosTipo, null, 2)} as const;
`;

mkdirSync(join(raiz, 'dist'), { recursive: true });
writeFileSync(join(raiz, 'dist/tokens.css'), css);
writeFileSync(join(raiz, 'dist/tokens.ts'), ts);
writeFileSync(
  join(raiz, 'dist/tema.css'),
  `/* Gerado por scripts/gerar.ts. Tipografia do Design System para o Tailwind. */\n@theme inline {\n${familiasTw.join('\n')}\n}\n@theme {\n${temaTw.join('\n')}\n}\n`,
);
console.log('tokens: dist/tokens.css, dist/tema.css e dist/tokens.ts gerados');
