import type { Academia, AcademiaPublica, EnderecoAcademia } from '@burpay/contracts';

export type EnderecoComId = EnderecoAcademia & { academiaId: string };

/** Academias: endereço, marca, regras e modalidades (dados estáveis). */
export interface AcademiasService {
  /** Para o proxy resolver subdomínio, caminho e código. */
  listarEnderecos(): Promise<EnderecoComId[]>;
  porSlug(slug: string): Promise<Academia | null>;
  porId(id: string): Promise<Academia | null>;
  /** Busca do box por código ou nome, no domínio principal. */
  buscar(termo: string): Promise<AcademiaPublica[]>;
}
