/** Como convidar a instalar: direto pelo navegador, pelas instruções ou não convidar. */
export type Convite = 'direto' | 'instrucoes' | null;

export interface SituacaoDeInstalacao {
  /** Aberto como app instalado. */
  instalado: boolean;
  /** O navegador ofereceu a instalação direta (Chrome no Android e no desktop). */
  podeDireto: boolean;
  /** Celular ou tablet: sem instalação direta, ainda dá para instalar pelo menu. */
  celular: boolean;
  /** A pessoa fechou o banner nesta sessão. */
  dispensado: boolean;
  /** Rota dentro da academia (a tela /install já é o convite). */
  rota: string;
}

/** Decide o banner de instalação. No desktop, só aparece quando o navegador instala direto. */
export function conviteDeInstalacao(s: SituacaoDeInstalacao): Convite {
  if (s.instalado || s.dispensado) return null;
  if (s.rota === '/install' || s.rota.startsWith('/install/')) return null;
  if (s.podeDireto) return 'direto';
  return s.celular ? 'instrucoes' : null;
}

/** Celular ou tablet pelo navegador (o iPad se apresenta como Mac, mas tem toque). */
export function ehCelular(userAgent: string, pontosDeToque: number): boolean {
  if (/android|iphone|ipad|ipod|mobile/i.test(userAgent)) return true;
  return /macintosh/i.test(userAgent) && pontosDeToque > 1;
}

/** Arquivos que o app instalado precisa ter no aparelho: manifest e ícones da academia. */
export function arquivosDoAppInstalado(rota: (caminho: string) => string): string[] {
  return [
    '/manifest.webmanifest',
    '/icons/192',
    '/icons/512',
    '/icons/maskable',
    '/icons/apple',
  ].map(rota);
}
