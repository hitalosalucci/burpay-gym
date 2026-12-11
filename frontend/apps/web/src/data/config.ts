/** Fonte de cada recurso: 'mock' ou 'http' (ADR 0011). Padrão: mock. */
type Fonte = 'mock' | 'http';

const ler = (valor: string | undefined): Fonte => (valor === 'http' ? 'http' : 'mock');

export const fonte = {
  academias: ler(process.env.NEXT_PUBLIC_DADOS_ACADEMIAS),
  sessao: ler(process.env.NEXT_PUBLIC_DADOS_SESSAO),
  relogio: ler(process.env.NEXT_PUBLIC_DADOS_RELOGIO),
  agenda: ler(process.env.NEXT_PUBLIC_DADOS_AGENDA),
  planos: ler(process.env.NEXT_PUBLIC_DADOS_PLANOS),
  pagamentos: ler(process.env.NEXT_PUBLIC_DADOS_PAGAMENTOS),
  cadastro: ler(process.env.NEXT_PUBLIC_DADOS_CADASTRO),
  treinos: ler(process.env.NEXT_PUBLIC_DADOS_TREINOS),
  avisos: ler(process.env.NEXT_PUBLIC_DADOS_AVISOS),
  evolucao: ler(process.env.NEXT_PUBLIC_DADOS_EVOLUCAO),
  eventos: ler(process.env.NEXT_PUBLIC_DADOS_EVENTOS),
  conta: ler(process.env.NEXT_PUBLIC_DADOS_CONTA),
  equipe: ler(process.env.NEXT_PUBLIC_DADOS_EQUIPE),
  gestao: ler(process.env.NEXT_PUBLIC_DADOS_GESTAO),
  plataforma: ler(process.env.NEXT_PUBLIC_DADOS_PLATAFORMA),
} as const;

/** Mocks só rodam em desenvolvimento, testes ou prévias liberadas. */
export function mockPermitido(): boolean {
  return (
    process.env.NODE_ENV !== 'production' ||
    process.env.PERMITIR_MOCK_EM_PRODUCAO === '1' ||
    // Prévia publicada na Vercel: ainda só com dados simulados (fase 1).
    process.env.VERCEL === '1'
  );
}
