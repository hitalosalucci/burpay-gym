import { FalhaApi, Sessao, type CookieSessao, type Perfil, type Usuario } from '@burpay/contracts';
import { academias, pessoas, superadmins, CODIGO_LOGIN_MOCK } from '@burpay/mocks';
import { chamarRotaDeSessaoDev } from '../http/dev';
import { atrasoSimulado } from '../mock/infra.mock';
import type { SessaoService } from './sessao.service';

export { CODIGO_LOGIN_MOCK };

const soDigitos = (s: string) => s.replace(/\D/g, '');

/** Conta da academia pelo celular (contas são por academia, ADR 0004). */
export function contaPorCelular(academiaId: string, celular: string): Usuario | undefined {
  const digitos = soDigitos(celular);
  return pessoas.find((p) => p.academiaId === academiaId && p.celular === digitos);
}

export function contaPorId(academiaId: string | null, contaId: string) {
  if (academiaId === null) return superadmins.find((s) => s.id === contaId);
  return pessoas.find((p) => p.academiaId === academiaId && p.id === contaId);
}

/** Pessoas de exemplo de uma academia (barra de desenvolvimento). */
export function pessoasDaAcademia(academiaId: string | null) {
  if (academiaId === null) return superadmins;
  return pessoas.filter((p) => p.academiaId === academiaId);
}

export function montarSessaoMock(cookie: CookieSessao): Sessao | null {
  if (cookie.academiaId === null) {
    const conta = superadmins.find((s) => s.id === cookie.contaId);
    if (!conta || !(conta.perfis as string[]).includes(cookie.perfilAtivo)) return null;
    return Sessao.parse({
      contaId: conta.id,
      academiaId: null,
      nome: conta.nome,
      apelido: conta.nome.split(' ')[0],
      iniciais: conta.iniciais,
      corAvatar: 3,
      perfis: conta.perfis,
      perfilAtivo: 'superadmin',
    });
  }
  const conta = pessoas.find((p) => p.academiaId === cookie.academiaId && p.id === cookie.contaId);
  const academia = academias.find((a) => a.id === cookie.academiaId);
  if (!conta || !academia) return null;
  const perfilAtivo = conta.perfis.includes(cookie.perfilAtivo as never)
    ? cookie.perfilAtivo
    : conta.perfis[0]!;
  return Sessao.parse({
    contaId: conta.id,
    academiaId: academia.id,
    nome: conta.nome,
    apelido: conta.apelido,
    iniciais: conta.iniciais,
    corAvatar: conta.corAvatar,
    perfis: conta.perfis,
    perfilAtivo,
    liberacoes: academia.liberacoes,
  });
}

function mascarar(celular: string): string {
  const d = soDigitos(celular);
  return `(${d.slice(0, 2)}) •••••-${d.slice(-4)}`;
}

export const sessaoMock: SessaoService = {
  async entrar(academia, celular) {
    await atrasoSimulado();
    if (soDigitos(celular).length < 10) throw new FalhaApi('CODIGO_INVALIDO', 'celular inválido');
    // Como no login real, não revela se o celular tem conta: sempre "enviamos o código".
    void academia;
    return { mascara: mascarar(celular) };
  },
  async confirmarCodigo(academia, celular, codigo) {
    await atrasoSimulado();
    const resposta = await chamarRotaDeSessaoDev('POST', { academia, celular, codigo });
    if (!resposta) throw new FalhaApi('CODIGO_INVALIDO');
    return resposta;
  },
  async atual(academia) {
    return chamarRotaDeSessaoDev('GET', { academia });
  },
  async trocarPerfil(academia, perfil: Perfil) {
    await atrasoSimulado();
    const resposta = await chamarRotaDeSessaoDev('PATCH', { academia, perfilAtivo: perfil });
    if (!resposta) throw new FalhaApi('SESSAO_EXPIRADA');
    return resposta;
  },
  async sair(academia) {
    await chamarRotaDeSessaoDev('DELETE', { academia });
  },
  async montar(cookie) {
    return montarSessaoMock(cookie);
  },
};
