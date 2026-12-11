import {
  AcademiaNaPlataforma,
  FalhaApi,
  NovaAcademia,
  pode,
  type AcessoAssistido,
  type FaturaDaPlataforma,
  type ModoEndereco,
  type SituacaoNaPlataforma,
} from '@burpay/contracts';
import { conflitosDeEndereco } from '@burpay/contracts/regras';
import {
  academias as academiasDeExemplo,
  academiasDaPlataforma,
  faturasDaPlataforma,
  saudeDaPlataforma,
} from '@burpay/mocks';
import { format } from 'date-fns';
import { alunosDaRede } from '../gestao/gestao.mock';
import { atrasoSimulado, gravarStore, lerStore } from '../mock/infra.mock';
import { agora } from '../relogio';
import type { ContextoDaPlataforma, PlataformaService } from './plataforma.service';

/** O que a equipe da plataforma mudou, no navegador (fase de mocks). */
interface DadosDaPlataforma {
  novas: AcademiaNaPlataforma[];
  mudancas: Record<string, { situacao?: SituacaoNaPlataforma; modo?: ModoEndereco }>;
  cobradas: Record<string, string>;
  acessos: Record<string, AcessoAssistido>;
  respondidos: string[];
}

const LOJA = 'plataforma';
const CHAVE = 'painel';
const vazio = (): DadosDaPlataforma => ({
  novas: [],
  mudancas: {},
  cobradas: {},
  acessos: {},
  respondidos: [],
});
const ler = (): DadosDaPlataforma => ({ ...vazio(), ...lerStore(LOJA, CHAVE, vazio) });
const mudar = (f: (d: DadosDaPlataforma) => DadosDaPlataforma) =>
  gravarStore(LOJA, CHAVE, f(ler()));

function exigir(ctx: ContextoDaPlataforma) {
  if (!pode(ctx, 'academias:gerenciar')) throw new FalhaApi('SEM_PERMISSAO');
}

/** Lista com as mudanças da equipe e os alunos reais das academias de exemplo. */
function lista(): AcademiaNaPlataforma[] {
  const d = ler();
  return [...academiasDaPlataforma, ...d.novas].map((a) => {
    const exemplo = academiasDeExemplo.find((x) => x.id === a.id);
    return {
      ...a,
      ...(exemplo ? { alunos: alunosDaRede(exemplo) } : {}),
      ...d.mudancas[a.id],
    };
  });
}

function porId(id: string): AcademiaNaPlataforma {
  const a = lista().find((x) => x.id === id);
  if (!a) throw new FalhaApi('NAO_ENCONTRADO');
  return a;
}

const sigla = (nome: string) =>
  nome
    .split(/\s+/)
    .filter((p) => p.length > 2 || /\d/.test(p))
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('')
    .padEnd(2, nome[1]?.toUpperCase() ?? 'X');

export const plataformaMock: PlataformaService = {
  async academias(ctx) {
    await atrasoSimulado();
    exigir(ctx);
    const academias = lista();
    const mes = format(agora(), 'yyyy-MM');
    const vivas = academias.filter((a) => a.situacao !== 'cancelada');
    return {
      academias,
      resumo: {
        ativas: vivas.filter((a) => a.situacao === 'ativa').length,
        novasNoMes: academias.filter((a) => a.criadaEm.slice(0, 7) === mes).length,
        emImplantacao: academias.filter((a) => a.situacao === 'implantacao').length,
        alunos: vivas.reduce((t, a) => t + a.alunos, 0),
        checkinsNaSemana: vivas.reduce((t, a) => t + a.checkinsPorSemana.at(-1)! * 7, 0),
        mercadoPagoConectado: vivas.filter((a) => a.mercadoPago === 'conectado').length,
        soBaixaManual: vivas.filter((a) => a.mercadoPago === 'manual').length,
      },
    };
  },

  async criarAcademia(ctx, nova) {
    await atrasoSimulado();
    exigir(ctx);
    const r = NovaAcademia.safeParse(nova);
    if (!r.success) throw new FalhaApi('DADOS_INVALIDOS');
    const n = r.data;
    const conflito = conflitosDeEndereco(n, lista());
    if (conflito.slug || conflito.codigo) throw new FalhaApi('NOME_EM_USO', undefined, conflito);
    const criada = AcademiaNaPlataforma.parse({
      id: `ac-${n.slug}`,
      nome: n.nome,
      sigla: sigla(n.nome),
      cidade: n.cidade,
      tipo: n.tipo,
      faixa: n.faixa,
      slug: n.slug,
      codigo: n.codigo,
      modo: n.modo,
      corPrincipal: n.corPrincipal.toUpperCase(),
      alunos: 0,
      checkinsPorSemana: [0, 0, 0, 0, 0, 0, 0, 0],
      mercadoPago: 'pendente',
      situacao: 'implantacao',
      testeAte: null,
      diasDeAtraso: 0,
      dono: { nome: n.donoNome, email: n.donoEmail },
      criadaEm: agora().toISOString(),
      noApp: false,
    } satisfies AcademiaNaPlataforma);
    mudar((d) => ({ ...d, novas: [...d.novas, criada] }));
    return criada;
  },

  async mudarSituacao(ctx, academiaId, situacao) {
    await atrasoSimulado();
    exigir(ctx);
    porId(academiaId);
    mudar((d) => ({
      ...d,
      mudancas: { ...d.mudancas, [academiaId]: { ...d.mudancas[academiaId], situacao } },
    }));
    return porId(academiaId);
  },

  async mudarEndereco(ctx, academiaId, modo) {
    await atrasoSimulado();
    exigir(ctx);
    const a = porId(academiaId);
    // As academias de exemplo têm o endereço nos dados do app (proxy): ficam como estão.
    if (a.noApp) throw new FalhaApi('DADOS_INVALIDOS');
    mudar((d) => ({
      ...d,
      mudancas: { ...d.mudancas, [academiaId]: { ...d.mudancas[academiaId], modo } },
    }));
    return porId(academiaId);
  },

  async cobranca(ctx) {
    await atrasoSimulado();
    exigir(ctx);
    const d = ler();
    const academias = lista();
    const faturas: FaturaDaPlataforma[] = faturasDaPlataforma.map((f) => ({
      ...f,
      alunos: academias.find((a) => a.id === f.academiaId)?.alunos ?? f.alunos,
      cobradaEm: d.cobradas[f.id] ?? f.cobradaEm,
    }));
    return { mes: `${format(agora(), 'yyyy-MM')}-01`, faturas };
  },

  async cobrar(ctx, faturaId) {
    await atrasoSimulado();
    exigir(ctx);
    const f = faturasDaPlataforma.find((x) => x.id === faturaId);
    if (!f) throw new FalhaApi('NAO_ENCONTRADO');
    if (f.situacao === 'paga' || f.situacao === 'teste') throw new FalhaApi('DADOS_INVALIDOS');
    mudar((d) => ({ ...d, cobradas: { ...d.cobradas, [faturaId]: agora().toISOString() } }));
  },

  async saude(ctx) {
    await atrasoSimulado();
    exigir(ctx);
    const d = ler();
    const t = agora();
    return {
      ...saudeDaPlataforma,
      chamados: saudeDaPlataforma.chamados.map((c) => {
        const acesso = d.acessos[c.id] ?? c.acesso;
        return {
          ...c,
          // Acesso ativo que passou do prazo volta a "nenhum".
          acesso:
            acesso.estado === 'ativo' && Date.parse(acesso.ate) <= t.getTime()
              ? { estado: 'nenhum' as const }
              : acesso,
          respondido: c.respondido || d.respondidos.includes(c.id),
        };
      }),
    };
  },

  async pedirAcesso(ctx, chamadoId) {
    await atrasoSimulado();
    exigir(ctx);
    const c = saudeDaPlataforma.chamados.find((x) => x.id === chamadoId);
    if (!c?.precisaDeAcesso) throw new FalhaApi('NAO_ENCONTRADO');
    mudar((d) => ({
      ...d,
      acessos: { ...d.acessos, [chamadoId]: { estado: 'pedido', pedidoEm: agora().toISOString() } },
    }));
  },

  async responder(ctx, chamadoId) {
    await atrasoSimulado();
    exigir(ctx);
    if (!saudeDaPlataforma.chamados.some((x) => x.id === chamadoId))
      throw new FalhaApi('NAO_ENCONTRADO');
    mudar((d) => ({ ...d, respondidos: [...new Set([...d.respondidos, chamadoId])] }));
  },
};
