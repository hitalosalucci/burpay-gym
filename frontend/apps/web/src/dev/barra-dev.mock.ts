import { gravarAjustesDev } from '@/data/http/dev';
import { academias } from '@burpay/mocks';

export { avancarRelogio, zerarRelogio, agora } from '@burpay/mocks/relogio';
export { lerFalhas, gravarFalhas, zerarDadosSimulados, type Falhas } from '@/data/mock/infra.mock';
export { pessoasDaAcademia } from '@/data/sessao/sessao.mock';

/** Academias de exemplo para a barra de desenvolvimento. */
export const academiasDeExemplo = academias.map((a) => ({
  id: a.id,
  nome: a.marca.nome,
  endereco: a.endereco,
}));

/** Volta marca, regras e permissões ao padrão da academia (cookie de ajustes do painel). */
export async function zerarAjustes(slug: string | null): Promise<void> {
  if (!slug) return;
  await gravarAjustesDev(slug, null).catch(() => undefined);
}
