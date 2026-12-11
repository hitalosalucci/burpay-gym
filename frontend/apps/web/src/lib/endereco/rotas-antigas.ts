import { CHAVES_NA_URL, valorNaUrl, type ChaveDaUrl } from '@/lib/url/parametros';

/**
 * Endereços em português de antes do ADR 0020. Convites, avisos e atalhos de
 * app instalado ainda apontam para eles: o proxy redireciona com 308.
 */
const SEGMENTOS: Readonly<Record<string, string>> = {
  'boas-vindas': 'welcome',
  entrar: 'sign-in',
  convite: 'invite',
  cadastro: 'sign-up',
  instalar: 'install',
  icones: 'icons',
  agenda: 'schedule',
  aulas: 'classes',
  confirmar: 'confirm',
  limite: 'limit',
  treino: 'workout',
  ficha: 'program',
  resultado: 'result',
  evolucao: 'progress',
  recordes: 'records',
  conquistas: 'achievements',
  plano: 'plan',
  trocar: 'change',
  cancelar: 'cancel',
  avisos: 'notices',
  eventos: 'events',
  conta: 'account',
  dados: 'details',
  meta: 'goal',
  preferencias: 'preferences',
  perfil: 'profile',
  saude: 'health',
  pagamento: 'payment',
  notificacoes: 'notifications',
  professor: 'coach',
  chamada: 'attendance',
  alunos: 'students',
  recepcao: 'front-desk',
  baixa: 'payment',
  painel: 'dashboard',
  financeiro: 'finance',
  planos: 'plans',
  regras: 'rules',
  formulario: 'sign-up-form',
  marca: 'brand',
  unidades: 'locations',
  mais: 'more',
  novo: 'new',
  nova: 'new',
  academias: 'gyms',
  cobranca: 'billing',
};

/** Primeiro segmento que só existia nas rotas antigas. */
const INICIOS = new Set([
  'boas-vindas',
  'entrar',
  'convite',
  'cadastro',
  'instalar',
  'icones',
  'agenda',
  'aulas',
  'treino',
  'evolucao',
  'plano',
  'avisos',
  'eventos',
  'conta',
  'professor',
  'recepcao',
  'equipe',
  'painel',
  'academias',
  'cobranca',
  'saude',
]);

function traduzirBusca(busca: string): string {
  if (!busca || busca === '?') return '';
  const antes = new URLSearchParams(busca);
  const depois = new URLSearchParams();
  for (const [k, v] of antes) {
    const chave = CHAVES_NA_URL[k as ChaveDaUrl];
    depois.append(chave ?? k, chave ? valorNaUrl(v) : v);
  }
  const texto = depois.toString();
  return texto ? `?${texto}` : '';
}

/**
 * Rota antiga → rota nova, com a busca traduzida. `null` quando a rota já é a nova.
 * `rota` é a interna da academia (sem o `/<slug>` do modo caminho).
 */
export function rotaAtual(rota: string, busca = ''): string | null {
  const segs = rota.split('/').filter(Boolean);
  if (!segs.length || !INICIOS.has(segs[0]!)) return null;
  const novos = segs.map((s, i) =>
    s === 'equipe' ? (i === 0 ? 'staff' : 'team') : (SEGMENTOS[s] ?? s),
  );
  return `/${novos.join('/')}${traduzirBusca(busca)}`;
}
