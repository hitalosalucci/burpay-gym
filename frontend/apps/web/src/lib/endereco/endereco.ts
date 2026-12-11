import { slugReservado, type EnderecoAcademia } from '@burpay/contracts';

/** Domínio principal e protocolo (ADR 0004). */
export interface Dominio {
  /** "localhost:3000" em dev, "burpay.app" em produção. */
  raiz: string;
  protocolo: 'http' | 'https';
  /**
   * Academia aberta direto no domínio principal, como se fosse o subdomínio dela
   * (`burpay-gym.vercel.app/` abre a Box Prata). Sem ela, o domínio principal mostra a busca.
   */
  padrao?: string | null;
}

/**
 * Domínios só de desenvolvimento, servidos em http: localhost e os DNS curinga
 * que apontam para o IP da rede (`192.168.1.13.nip.io:3000`), para abrir no celular.
 */
export function protocoloDoDominio(raiz: string): Dominio['protocolo'] {
  const host = raiz.toLowerCase().split(':')[0] ?? '';
  const local =
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.nip.io') ||
    host.endsWith('.sslip.io');
  return local ? 'http' : 'https';
}

/**
 * Domínio do ambiente. Sem NEXT_PUBLIC_DOMINIO_RAIZ, usa o domínio de produção que a Vercel
 * expõe no build e, fora dela, o localhost.
 */
export function dominioAtual(): Dominio {
  const raiz =
    process.env.NEXT_PUBLIC_DOMINIO_RAIZ ||
    process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL ||
    'localhost:3000';
  // A Box Prata abre direto no domínio principal. Para voltar à busca do box, deixe vazia.
  const padrao = process.env.NEXT_PUBLIC_ACADEMIA_PADRAO ?? 'boxprata';
  return { raiz, protocolo: protocoloDoDominio(raiz), padrao: padrao || null };
}

/** Garante que o caminho comece com uma barra só. */
function normalizar(caminho: string): string {
  if (!caminho || caminho === '/') return '/';
  return caminho.startsWith('/') ? caminho : `/${caminho}`;
}

/**
 * Caminho visível de uma rota interna da academia.
 * `rotaDaAcademia(usina, '/schedule')` → `/schedule` (subdomínio);
 * `rotaDaAcademia(mare, '/schedule')` → `/mare/agenda` (caminho).
 */
export function rotaDaAcademia(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'>,
  caminho: string,
): string {
  const c = normalizar(caminho);
  if (endereco.modo === 'subdominio') return c;
  return c === '/' ? `/${endereco.slug}` : `/${endereco.slug}${c}`;
}

/** Endereço completo (com host) de uma rota da academia, para ir de uma origem a outra. */
export function urlDaAcademia(
  endereco: Pick<EnderecoAcademia, 'slug' | 'modo'>,
  caminho: string,
  dominio: Dominio = dominioAtual(),
): string {
  const host = endereco.modo === 'subdominio' ? `${endereco.slug}.${dominio.raiz}` : dominio.raiz;
  return `${dominio.protocolo}://${host}${rotaDaAcademia(endereco, caminho)}`;
}

export function urlDoAdmin(caminho: string, dominio: Dominio = dominioAtual()): string {
  return `${dominio.protocolo}://admin.${dominio.raiz}${normalizar(caminho)}`;
}

export function urlDaPlataforma(caminho: string, dominio: Dominio = dominioAtual()): string {
  return `${dominio.protocolo}://${dominio.raiz}${normalizar(caminho)}`;
}

/** Resultado da resolução de uma requisição pelo proxy. */
export type Resolucao =
  /** Domínio principal: busca do box e páginas da plataforma. */
  | { tipo: 'plataforma' }
  /** Área do super-admin; `rota` é o caminho dentro do admin. */
  | { tipo: 'admin'; rota: string }
  /** Academia servida; `rota` é o caminho interno sem o slug. */
  | { tipo: 'academia'; endereco: EnderecoAcademia; rota: string; reescrever: boolean }
  | { tipo: 'redirecionar'; url: string; status: 307 | 308 }
  | { tipo: 'nao-encontrado'; procurado: string };

export interface Requisicao {
  host: string;
  caminho: string;
  /** Query string com "?" ou vazia. */
  busca?: string;
}

/**
 * Decide a academia de cada requisição (tabela do ADR 0004).
 * Função pura: o proxy só aplica o resultado.
 */
export function resolverRequisicao(
  req: Requisicao,
  enderecos: readonly EnderecoAcademia[],
  dominio: Dominio = dominioAtual(),
): Resolucao {
  const host = req.host.toLowerCase();
  const raiz = dominio.raiz.toLowerCase();
  const busca = req.busca ?? '';
  const caminho = normalizar(req.caminho);
  const trechos = caminho.split('/').filter(Boolean);

  // admin.burpay.app/...
  if (host === `admin.${raiz}`) return { tipo: 'admin', rota: caminho };

  // <slug>.burpay.app/...
  if (host !== raiz && host.endsWith(`.${raiz}`)) {
    const sub = host.slice(0, -(raiz.length + 1));
    const endereco = enderecos.find((e) => e.slug === sub);
    if (!endereco) return { tipo: 'nao-encontrado', procurado: sub };
    if (endereco.modo === 'caminho') {
      return {
        tipo: 'redirecionar',
        url: urlDaAcademia(endereco, caminho, dominio) + busca,
        status: 308,
      };
    }
    return { tipo: 'academia', endereco, rota: caminho, reescrever: true };
  }

  const primeiro = trechos[0];
  // Academia padrão: o domínio principal serve como o subdomínio dela (menos /c, /admin e as
  // outras academias).
  const padrao = dominio.padrao ? enderecos.find((e) => e.slug === dominio.padrao) : undefined;
  if (padrao && primeiro !== 'c' && primeiro !== 'admin') {
    const outra = primeiro ? enderecos.find((e) => e.slug === primeiro) : undefined;
    if (!outra) return { tipo: 'academia', endereco: padrao, rota: caminho, reescrever: true };
  }

  // burpay.app/
  if (!primeiro) return { tipo: 'plataforma' };

  // burpay.app/c/USINA → endereço da academia do código
  if (primeiro === 'c') {
    const codigo = (trechos[1] ?? '').toUpperCase();
    const endereco = enderecos.find((e) => e.codigo === codigo);
    if (!endereco) return { tipo: 'nao-encontrado', procurado: codigo };
    return { tipo: 'redirecionar', url: urlDaAcademia(endereco, '/', dominio), status: 307 };
  }

  // burpay.app/admin → admin.burpay.app
  if (primeiro === 'admin') {
    const resto = '/' + trechos.slice(1).join('/');
    return { tipo: 'redirecionar', url: urlDoAdmin(resto, dominio) + busca, status: 308 };
  }

  if (slugReservado(primeiro)) return { tipo: 'plataforma' };

  // burpay.app/<slug>/...
  const endereco = enderecos.find((e) => e.slug === primeiro);
  if (!endereco) return { tipo: 'nao-encontrado', procurado: primeiro };
  const rota = '/' + trechos.slice(1).join('/');
  if (endereco.modo === 'subdominio') {
    return {
      tipo: 'redirecionar',
      url: urlDaAcademia(endereco, rota, dominio) + busca,
      status: 308,
    };
  }
  return { tipo: 'academia', endereco, rota, reescrever: false };
}

/** Rotas da academia abertas sem sessão. */
const ROTAS_PUBLICAS = [
  '/welcome',
  '/sign-in',
  '/invite',
  '/sign-up',
  '/install',
  '/manifest.webmanifest',
  '/icons',
];

export function ehRotaPublica(rota: string): boolean {
  return ROTAS_PUBLICAS.some((p) => rota === p || rota.startsWith(`${p}/`));
}
