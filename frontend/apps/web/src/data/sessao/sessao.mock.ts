import {
  Apelido,
  FalhaApi,
  Sessao,
  type CookieSessao,
  type Perfil,
  type Usuario,
} from '@burpay/contracts';
import { academias, pessoas, superadmins, CODIGO_LOGIN_MOCK } from '@burpay/mocks';
import { chamarRotaDeSessaoDev } from '../http/dev';
import { atrasoSimulado } from '../mock/infra.mock';
import { corDaConta, iniciaisDe, lerContaNova } from '../mock/conta-nova.mock';
import type { SessaoService } from './sessao.service';

export { CODIGO_LOGIN_MOCK };

const soDigitos = (s: string) => s.replace(/\D/g, '');

const ehEmail = (s: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim());

/** Conta da academia pelo celular ou e-mail (contas são por academia, ADR 0004). */
export function contaPorCelular(academiaId: string, login: string): Usuario | undefined {
  if (ehEmail(login)) {
    const email = login.trim().toLowerCase();
    return pessoas.find((p) => p.academiaId === academiaId && p.email?.toLowerCase() === email);
  }
  const digitos = soDigitos(login);
  return pessoas.find((p) => p.academiaId === academiaId && p.celular === digitos);
}

/** Conta da equipe da plataforma pelo e-mail (login do super-admin). */
export function superadminPorEmail(login: string) {
  const email = login.trim().toLowerCase();
  return superadmins.find((s) => s.email.toLowerCase() === email);
}

export function contaPorId(academiaId: string | null, contaId: string) {
  if (academiaId === null) return superadmins.find((s) => s.id === contaId);
  return pessoas.find((p) => p.academiaId === academiaId && p.id === contaId);
}

/** Conta criada no cadastro (mock): os dados vêm do próprio id (ver conta-nova.mock). */
function contaNova(academiaId: string, contaId: string): Usuario | undefined {
  const nova = lerContaNova(contaId);
  if (!nova) return undefined;
  return {
    id: contaId,
    academiaId,
    nome: nova.nome,
    apelido: nova.nome.split(' ')[0] ?? nova.nome,
    iniciais: iniciaisDe(nova.nome),
    email: nova.email,
    celular: nova.celular,
    perfis: ['aluno'],
    corAvatar: corDaConta(contaId),
  };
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
  const conta =
    pessoas.find((p) => p.academiaId === cookie.academiaId && p.id === cookie.contaId) ??
    contaNova(cookie.academiaId, cookie.contaId);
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
  if (ehEmail(celular)) {
    const [nome = '', dominio = ''] = celular.trim().toLowerCase().split('@');
    return `${nome.slice(0, 1)}•••@${dominio}`;
  }
  const d = soDigitos(celular);
  return `(${d.slice(0, 2)}) •••••-${d.slice(-4)}`;
}

export const sessaoMock: SessaoService = {
  async entrar(academia, celular) {
    await atrasoSimulado();
    if (!ehEmail(celular) && soDigitos(celular).length < 10) {
      throw new FalhaApi('CODIGO_INVALIDO', 'celular ou e-mail inválido');
    }
    // Como no login real, não revela se a conta existe: sempre "enviamos o código".
    void academia;
    return { mascara: mascarar(celular) };
  },
  async confirmarCodigo(academia, celular, codigo) {
    await atrasoSimulado();
    const resposta = await chamarRotaDeSessaoDev('POST', { academia, celular, codigo });
    if (!resposta) throw new FalhaApi('CODIGO_INVALIDO');
    return resposta;
  },
  async criarConta(academia, conta, codigo) {
    await atrasoSimulado();
    const resposta = await chamarRotaDeSessaoDev('POST', { academia, codigo, cadastro: conta });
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
  async concluirBoasVindas(academia, apelido) {
    await atrasoSimulado();
    const r = Apelido.safeParse(apelido);
    if (!r.success) throw new FalhaApi('DADOS_INVALIDOS', r.error.issues[0]?.message);
    const resposta = await chamarRotaDeSessaoDev('PUT', {
      academia,
      apelido: r.data,
      boasVindas: 'feita',
    });
    if (!resposta) throw new FalhaApi('SESSAO_EXPIRADA');
    return resposta;
  },
  async reverBoasVindas(academia) {
    const resposta = await chamarRotaDeSessaoDev('PUT', { academia, boasVindas: 'pendente' });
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
