/** Fonte de cada recurso: 'mock' ou 'http' (ADR 0011). Padrão: mock. */
type Fonte = 'mock' | 'http';

const ler = (valor: string | undefined): Fonte => (valor === 'http' ? 'http' : 'mock');

export const fonte = {
  academias: ler(process.env.NEXT_PUBLIC_DADOS_ACADEMIAS),
  sessao: ler(process.env.NEXT_PUBLIC_DADOS_SESSAO),
  relogio: ler(process.env.NEXT_PUBLIC_DADOS_RELOGIO),
} as const;

/** Mocks só rodam em desenvolvimento, testes ou prévias liberadas. */
export function mockPermitido(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.PERMITIR_MOCK_EM_PRODUCAO === '1';
}
