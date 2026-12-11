import {
  aberturaDaMarca,
  type AjustesDaAcademia,
  ConviteDeEquipe,
  EdicaoDaAula,
  EdicaoDePlano,
  FalhaApi,
  FormularioCadastro,
  Liberacoes,
  Marca,
  NovaAulaNaGrade,
  NovaExcecao,
  NovaUnidade,
  NovoAviso,
  NovoEvento,
  PERMISSOES_CONFIGURAVEIS,
  RegrasAgenda,
  RegrasDaRede,
  type Academia,
  type AlunoNaGestao,
  type AreaDoHistorico,
  type Aula,
  type AulaNaGrade,
  type AvisoNaGestao,
  type CobrancaNaGestao,
  type EventoNaGestao,
  type ExcecaoDaAgenda,
  type FormatoDoAviso,
  type MapaDeOcupacao,
  type MembroDaEquipe,
  type PainelDoDono,
  type Plano,
  type PlanoNaGestao,
  type PublicoDoAviso,
  type Unidade,
} from '@burpay/contracts';
import {
  acaoComAluno,
  diaISO,
  emDiaEHora,
  faixasDeAtraso,
  gruposDoAluno,
  inicioDaSemana,
  leituraDaOcupacao,
  MINUTO,
  ocupacaoPct,
  pct,
  precosDoPlano,
  situacaoNaGestao,
} from '@burpay/contracts/regras';
import { diaDaSemana, pessoas, type HorarioDaGrade } from '@burpay/mocks';
import { calcularAbertura, calcularMarca, CONTRASTE_MINIMO } from '@burpay/tokens';
import { addDays, addMonths, format } from 'date-fns';
import { agora } from '../relogio';
import { enviarArquivoDev, gravarAjustesDev } from '../http/dev';

const TIPOS_DE_LOGO = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
import { atrasoSimulado } from '../mock/infra.mock';
import { fixturesDa, lerEstado } from '../mock/aluno.mock';
import { aulasDoDia, ehExtra, gravarExtra, lerExtras, lerIdDaAula } from '../mock/aulas.mock';
import {
  eventosDa,
  fixturesDaGestao,
  formularioDa,
  gradeDa,
  lerGestao,
  listaDeAvisosDa,
  mudarGestao,
  planosDa,
  registrar,
} from '../mock/gestao.mock';
import {
  alunoCtx,
  diretorio,
  exigir,
  financeiro,
  frequencia,
  hash,
  lerEquipe,
  type PessoaDoDiretorio,
} from '../equipe/equipe.mock';
import type { ContextoDaGestao, GestaoService } from './gestao.service';

/* ------------------------------------------------------------------ ajudas */

const somarDias = (dia: string, n: number) =>
  format(addDays(emDiaEHora(dia, '12:00'), n), 'yyyy-MM-dd');
const hoje = () => diaISO(agora());
const primeiroDoMes = (dia: string) => `${dia.slice(0, 7)}-01`;
const dataBr = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`;
const reais = (c: number) =>
  `R$ ${(c / 100).toLocaleString('pt-BR', { minimumFractionDigits: c % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;

function autorDe(ctx: ContextoDaGestao): string {
  const p = pessoas.find((x) => x.id === ctx.contaId);
  return p ? p.apelido : 'Equipe';
}

function invalido(r: { success: boolean }): void {
  if (!r.success) throw new FalhaApi('DADOS_INVALIDOS');
}

/**
 * Grava marca, regras, permissões ou dias fechados no cookie de ajustes (rota de desenvolvimento).
 * O servidor aplica na próxima renderização; o hook do painel atualiza a tela.
 */
async function gravarAjustes(academia: Academia, ajustes: AjustesDaAcademia): Promise<void> {
  await gravarAjustesDev(academia.endereco.slug, ajustes);
}

/* ------------------------------------------------------------------ alunos */

interface AlunoCalculado {
  linha: AlunoNaGestao;
  pessoa: PessoaDoDiretorio;
  mensalCentavos: number;
  diaDoVencimento: number;
  emAbertoCentavos: number;
  diasDeAtraso: number;
  bloqueado: boolean;
  venceuEm: string | null;
  historico: string | null;
  cancelou: boolean;
  diasSemTreinar: number | null;
}

/** Mensalidade pelo nome do plano ("3x por semana · mensal"). */
function mensalDoPlano(academia: Academia, rotulo: string | null): number {
  const nome = rotulo?.split(' · ')[0]?.toLowerCase();
  const plano = planosDa(academia).find((p) => p.nome.toLowerCase() === nome);
  const preco = plano?.precos.find((p) => p.periodo === 'mensal') ?? plano?.precos[0];
  return preco?.mensalCentavos ?? 0;
}

function alunosCalculados(academia: Academia): AlunoCalculado[] {
  const fx = fixturesDa(academia);
  const t = agora();
  const dia = hoje();
  const hojeNaAula = new Set(
    fx.alunos
      .filter((a) => lerEstado(alunoCtx(academia, a.contaId)).checkins.length)
      .map((a) => a.contaId),
  );
  return diretorio(academia)
    .filter((p) => !p.convite)
    .map((p) => {
      const info = fx.equipe.pessoas[p.contaId];
      const fin = financeiro(academia, p);
      const f = frequencia(academia, p);
      const grupos = gruposDoAluno({ ...f, treinaHoje: hojeNaAula.has(p.contaId) && false });
      const cancelou = !!info?.cancelouAte;
      const emRisco = !cancelou && grupos.includes('risco');
      const novo = grupos.includes('novos');
      const situacao = situacaoNaGestao({
        diasDeAtraso: fin.diasDeAtraso,
        bloqueado: fin.bloqueado,
        venceEmDias: fin.venceEmDias,
        cancelou,
      });
      const mensal = fin.emAbertoCentavos || mensalDoPlano(academia, fin.plano);
      // Dia do vencimento: o real (conta de exemplo e devedor) ou um dia estável do mês.
      const real = p.real ? lerEstado(alunoCtx(academia, p.contaId)).assinatura : null;
      const diaDoVencimento = fin.venceuEm
        ? Number(fin.venceuEm.slice(8, 10))
        : real?.proximoVencimento
          ? Number(real.proximoVencimento.slice(8, 10))
          : fin.venceEmDias !== null
            ? Number(somarDias(dia, fin.venceEmDias).slice(8, 10))
            : 1 + (hash(p.contaId) % 28);
      const proximaData = cancelou
        ? null
        : fin.diasDeAtraso > 0
          ? fin.venceuEm
          : (() => {
              const esteMes = `${dia.slice(0, 7)}-${String(diaDoVencimento).padStart(2, '0')}`;
              return esteMes >= dia
                ? esteMes
                : format(addMonths(emDiaEHora(esteMes, '12:00'), 1), 'yyyy-MM-dd');
            })();
      const proximaCobranca = cancelou
        ? { data: null, centavos: null, texto: `Treina até ${dataBr(info!.cancelouAte!)}` }
        : fin.diasDeAtraso > 0
          ? {
              data: fin.venceuEm,
              centavos: fin.emAbertoCentavos,
              texto: `Venceu ${dataBr(fin.venceuEm!)} · ${reais(fin.emAbertoCentavos)}`,
            }
          : {
              data: proximaData,
              centavos: mensal || null,
              texto: mensal ? `${dataBr(proximaData!)} · ${reais(mensal)}` : dataBr(proximaData!),
            };
      const alvo = p.real
        ? lerEstado(alunoCtx(academia, p.contaId)).meta
        : /(\d)x/.exec(fin.plano ?? '')?.[1]
          ? Number(/(\d)x/.exec(fin.plano!)![1])
          : 3;
      const ultima =
        f.diasSemTreinar === null
          ? null
          : emDiaEHora(somarDias(dia, -f.diasSemTreinar), '18:00').toISOString();
      const linha: AlunoNaGestao = {
        contaId: p.contaId,
        nome: p.nome,
        iniciais: p.iniciais,
        corAvatar: p.corAvatar,
        plano: fin.plano,
        situacao,
        ultimaPresenca: ultima && Date.parse(ultima) <= t.getTime() ? ultima : null,
        semanas: f.semanas,
        meta: { feitas: Math.min(f.semanas[3], alvo), alvo },
        proximaCobranca,
        emRisco,
        novo,
        acao: acaoComAluno(situacao.chave, emRisco),
      };
      return {
        linha,
        pessoa: p,
        mensalCentavos: cancelou ? 0 : mensal,
        diaDoVencimento,
        emAbertoCentavos: fin.emAbertoCentavos,
        diasDeAtraso: fin.diasDeAtraso,
        bloqueado: fin.bloqueado,
        venceuEm: fin.venceuEm,
        historico: fin.historico,
        cancelou,
        diasSemTreinar: f.diasSemTreinar,
      };
    });
}

const PESO: Record<AlunoNaGestao['situacao']['chave'], number> = {
  bloqueado: 0,
  atraso: 1,
  vencendo: 2,
  'em-dia': 3,
  cancelou: 4,
};

/* ------------------------------------------------------------------ dinheiro do mês */

interface Mes {
  previsto: number;
  recebido: number;
  recebidoHoje: number;
  aReceber: number;
  agendadas: number;
  recorrente: number;
  recorrenteAnterior: number;
}

function mesDe(academia: Academia, alunos: AlunoCalculado[]): Mes {
  const dia = Number(hoje().slice(8, 10));
  const recibos = lerEquipe(academia).recibos.filter((r) => diaISO(r.registradoEm) === hoje());
  let recebido = 0;
  let recebidoHoje = recibos.reduce((t, r) => t + r.centavos, 0);
  let aReceber = 0;
  let agendadas = 0;
  let recorrente = 0;
  let mudou = 0;
  for (const a of alunos) {
    if (a.cancelou) {
      mudou += mensalDoPlano(academia, a.linha.plano);
      continue;
    }
    recorrente += a.mensalCentavos;
    if (a.linha.novo) mudou -= a.mensalCentavos;
    if (a.diasDeAtraso > 0) continue;
    if (a.diaDoVencimento <= dia) {
      recebido += a.mensalCentavos;
      if (a.diaDoVencimento === dia) recebidoHoje += a.mensalCentavos;
    } else {
      aReceber += a.mensalCentavos;
      agendadas += 1;
    }
  }
  recebido += lerEquipe(academia).recibos.reduce((t, r) => t + r.centavos, 0);
  const atraso = alunos.reduce((t, a) => t + (a.diasDeAtraso > 0 ? a.emAbertoCentavos : 0), 0);
  return {
    previsto: recebido + aReceber + atraso,
    recebido,
    recebidoHoje,
    aReceber,
    agendadas,
    recorrente,
    recorrenteAnterior: recorrente + mudou,
  };
}

/* ------------------------------------------------------------------ ocupação */

const SIGLAS = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

function mapaDeOcupacao(academia: Academia): MapaDeOcupacao {
  const dia = hoje();
  const somas = new Map<string, { soma: number; n: number }>();
  const dows = new Set<number>();
  for (let i = 1; i <= 28; i++) {
    const d = somarDias(dia, -i);
    const dow = diaDaSemana(d);
    for (const a of aulasDoDia(academia, d)) {
      if (a.capacidade === null) continue;
      const hora = format(
        emDiaEHora(d, '00:00').getTime() +
          (Date.parse(a.inicio) - emDiaEHora(d, '00:00').getTime()),
        'HH:mm',
      );
      const k = `${lerIdDaAula(a.id)?.hora ?? hora}|${dow}`;
      const atual = somas.get(k) ?? { soma: 0, n: 0 };
      somas.set(k, { soma: atual.soma + ocupacaoPct(a.ocupadas, a.capacidade), n: atual.n + 1 });
      dows.add(dow);
    }
  }
  const dias = [...dows].sort((a, b) => a - b);
  const horas = [...new Set([...somas.keys()].map((k) => k.split('|')[0]!))].sort();
  const linhas = horas.map((hora) => ({
    hora,
    celulas: dias.map((d) => {
      const s = somas.get(`${hora}|${d}`);
      return s ? Math.round(s.soma / s.n) : null;
    }),
  }));
  const base = { dias: dias.map((d) => SIGLAS[d - 1]!), linhas };
  return { ...base, leitura: leituraDaOcupacao(base) };
}

/* ------------------------------------------------------------------ avisos */

const ROTULO_DO_PUBLICO: Record<PublicoDoAviso, string> = {
  todos: 'Todos',
  'em-risco': 'Em risco',
  atrasados: 'Em atraso',
  novos: 'Novos',
};

function publicosDe(alunos: AlunoCalculado[]): Record<PublicoDoAviso, number> {
  const ativos = alunos.filter((a) => !a.cancelou);
  return {
    todos: ativos.length,
    'em-risco': ativos.filter((a) => a.linha.emRisco).length,
    atrasados: ativos.filter((a) => a.diasDeAtraso > 0).length,
    novos: ativos.filter((a) => a.linha.novo).length,
  };
}

function avisosNaGestao(academia: Academia, alunos: AlunoCalculado[]): AvisoNaGestao[] {
  const g = lerGestao(academia);
  const publicos = publicosDe(alunos);
  const t = agora().getTime();
  const nomes = alunos.filter((a) => !a.cancelou).map((a) => a.pessoa.nome);
  return listaDeAvisosDa(academia)
    .filter((a) => Date.parse(a.publicadoEm) <= t)
    .sort((a, b) => Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm))
    .map((a) => {
      const meu = g.avisos.find((x) => x.aviso.id === a.id);
      const formatos: FormatoDoAviso[] =
        meu?.formatos ?? (a.pedeConfirmacao ? ['push', 'modal'] : ['push', 'card']);
      const total = meu?.total ?? publicos.todos;
      const horas = Math.max(0, (t - Date.parse(a.publicadoEm)) / (60 * MINUTO));
      // Leitura cresce nas primeiras horas e estabiliza (estável por aviso).
      const teto = 0.55 + (hash(a.id) % 35) / 100;
      const abriram = Math.min(total, Math.round(total * teto * Math.min(1, 0.35 + horas / 12)));
      const lembrado = g.lembretes[a.id] ? 0.12 : 0;
      const confirmaram = a.pedeConfirmacao
        ? Math.min(abriram, Math.round(abriram * (0.78 + lembrado)))
        : null;
      const faltam =
        confirmaram === null
          ? []
          : nomes
              .slice(hash(a.id) % Math.max(1, nomes.length))
              .concat(nomes)
              .slice(0, Math.min(4, total - confirmaram))
              .map((nome, i) => ({
                nome,
                abriuEm:
                  i % 2
                    ? new Date(Date.parse(a.publicadoEm) + (30 + i * 17) * MINUTO).toISOString()
                    : null,
              }));
      return {
        id: a.id,
        categoria: a.categoria,
        titulo: a.titulo,
        publicadoEm: a.publicadoEm,
        autor: meu?.autor ?? 'Equipe',
        formatos,
        publico: { rotulo: ROTULO_DO_PUBLICO[meu?.publico ?? 'todos'], total },
        abriram,
        confirmaram,
        faltam,
      };
    });
}

/* ------------------------------------------------------------------ eventos */

const CAMISETAS = ['P', 'M', 'G', 'M', 'GG', 'P'];

function eventoNaGestao(
  academia: Academia,
  e: ReturnType<typeof eventosDa>[number],
): EventoNaGestao {
  const turma = fixturesDa(academia).turma;
  const inicio = hash(e.id) % Math.max(1, turma.length);
  const lista = Array.from({ length: Math.min(e.inscritos, turma.length) }, (_, i) => {
    const p = turma[(inicio + i) % turma.length]!;
    const cat = e.categorias.length ? e.categorias[i % e.categorias.length]!.nome : null;
    const pago = e.precoCentavos === 0 || i % 7 !== 3;
    return {
      nome: p.nome,
      categoria: cat,
      camiseta: e.pedeCamiseta ? CAMISETAS[i % CAMISETAS.length]! : null,
      pagoEm: pago
        ? new Date(Date.parse(e.inicio) - (20 + i) * 24 * 60 * MINUTO).toISOString()
        : null,
    };
  });
  const pagos = Math.round(
    e.inscritos * (lista.length ? lista.filter((x) => x.pagoEm).length / lista.length : 1),
  );
  return {
    id: e.id,
    titulo: e.titulo,
    resumo: e.resumo,
    inicio: e.inicio,
    fim: e.fim,
    responsavel: e.responsavel,
    precoCentavos: e.precoCentavos,
    capacidade: e.capacidade,
    inscritos: e.inscritos,
    inscricaoAte: e.inscricaoAte,
    categorias: e.categorias.map((c, i) => ({
      nome: c.nome,
      inscritos:
        Math.floor(e.inscritos / e.categorias.length) +
        (i < e.inscritos % e.categorias.length ? 1 : 0),
      vagas: c.vagas,
    })),
    recebidoCentavos: pagos * e.precoCentavos,
    encerrado: Date.parse(e.fim) < agora().getTime(),
    lista,
  };
}

/* ------------------------------------------------------------------ equipe */

const ROTULO_DO_PERFIL = { professor: 'Professor', recepcao: 'Recepção', dono: 'Dono' } as const;

function aulasPorSemanaDo(academia: Academia, coachId: string): number {
  return gradeDa(academia)
    .filter((h) => h.coachId === coachId)
    .reduce((t, h) => t + h.dias.length, 0);
}

function membrosDa(academia: Academia): MembroDaEquipe[] {
  const unidade = academia.marca.unidade;
  const daFixture = pessoas
    .filter((p) => p.academiaId === academia.id && p.perfis.some((x) => x !== 'aluno'))
    .map((p): MembroDaEquipe => {
      const n = aulasPorSemanaDo(academia, p.id);
      const resumo = p.perfis.includes('dono')
        ? 'Dono · a academia toda'
        : p.perfis.includes('professor')
          ? `${unidade} · ${n} ${n === 1 ? 'aula' : 'aulas'}/semana`
          : `${unidade} · balcão`;
      return {
        contaId: p.id,
        nome: p.nome,
        iniciais: p.iniciais,
        corAvatar: p.corAvatar,
        perfis: p.perfis,
        resumo,
        excecoes: null,
        convite: false,
      };
    });
  return [...daFixture, ...lerGestao(academia).equipe];
}

/* ------------------------------------------------------------------ rede */

/** Alunos ativos da rede (todas as unidades), para o painel da plataforma. */
export function alunosDaRede(academia: Academia): number {
  return redeDa(academia, alunosCalculados(academia)).unidades.reduce((t, u) => t + u.alunos, 0);
}

function redeDa(academia: Academia, alunos: AlunoCalculado[]) {
  const fx = fixturesDaGestao(academia);
  const g = lerGestao(academia);
  const mapa = mapaDeOcupacao(academia);
  const celulas = mapa.linhas.flatMap((l) => l.celulas.filter((c): c is number => c !== null));
  const principal: Unidade = {
    id: `un-${academia.endereco.slug}`,
    nome: academia.marca.unidade,
    endereco: `${academia.contato.endereco}`,
    alunos: alunos.filter((a) => !a.cancelou).length,
    aulasPorSemana: gradeDa(academia).reduce((t, h) => t + h.dias.length, 0),
    ocupacaoPct: celulas.length
      ? Math.round(celulas.reduce((t, c) => t + c, 0) / celulas.length)
      : 0,
    horario: fx.gestao.horario,
    recebimento: `Mercado Pago · conta final ${fx.gestao.contaFinal}`,
    codigo: academia.endereco.codigo,
    equipe: membrosDa(academia).length,
  };
  const outras: Unidade[] = fx.gestao.outrasUnidades.map((u) => ({
    ...u,
    recebimento:
      (g.rede.regras?.contaUnica ?? fx.gestao.rede.contaUnica)
        ? 'Mesma conta da rede'
        : 'Conta própria',
  }));
  return {
    unidades: [principal, ...outras, ...g.rede.novas],
    regras: g.rede.regras ?? fx.gestao.rede,
  };
}

/* ------------------------------------------------------------------ serviço */

export const gestaoMock: GestaoService = {
  async painel(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'financeiro:ver');
    const { academia } = ctx;
    const alunos = alunosCalculados(academia);
    const ativos = alunos.filter((a) => !a.cancelou);
    const mes = mesDe(academia, alunos);
    const devedores = ativos.filter((a) => a.diasDeAtraso > 0);
    const ocupacao = mapaDeOcupacao(academia);
    const risco = ativos
      .filter((a) => a.linha.emRisco)
      .sort((a, b) => (b.diasSemTreinar ?? 0) - (a.diasSemTreinar ?? 0))
      .map((a) => a.linha);
    const ultimaSemana = ativos.map((a) => a.linha.semanas[2] ?? 0);
    const batendo = ativos.filter((a) => (a.linha.semanas[2] ?? 0) >= a.linha.meta.alvo).length;
    const avisos = avisosNaGestao(academia, alunos);
    const poucoLido = avisos.find(
      (a) => a.confirmaram !== null && a.publico.total > 0 && a.confirmaram / a.publico.total < 0.5,
    );
    const bloqueados = devedores.filter((d) => d.bloqueado).length;
    const alertas: PainelDoDono['alertas'] = [];
    if (devedores.length) {
      alertas.push({
        id: 'atraso',
        tom: 'perigo',
        texto: `${devedores.length} ${devedores.length === 1 ? 'mensalidade em atraso' : 'mensalidades em atraso'}${bloqueados ? `, ${bloqueados} com check-in bloqueado` : ''}`,
        acao: 'Cobrar',
        destino: '/dashboard/finance?filter=overdue',
      });
    }
    if (ocupacao.leitura) {
      alertas.push({
        id: 'lotada',
        tom: 'atencao',
        texto: ocupacao.leitura,
        acao: 'Abrir extra',
        destino: '/coach/schedule?sheet=extra',
      });
    }
    if (risco.length) {
      alertas.push({
        id: 'risco',
        tom: 'info',
        texto: `${risco.length} ${risco.length === 1 ? 'aluno sumiu' : 'alunos sumiram'} há mais de 10 dias ou caíram pela metade`,
        acao: 'Avisar',
        destino: '/dashboard/notices/new?audience=at-risk',
      });
    }
    if (poucoLido) {
      alertas.push({
        id: 'aviso',
        tom: 'atencao',
        texto: `"${poucoLido.titulo}" ainda sem confirmação de metade`,
        acao: 'Lembrar',
        destino: `/dashboard/notices?notice=${poucoLido.id}`,
      });
    }
    return {
      mes: primeiroDoMes(hoje()),
      ate: agora().toISOString(),
      recebidoCentavos: mes.recebido,
      previstoCentavos: mes.previsto,
      recebidoHojeCentavos: mes.recebidoHoje,
      recorrenteCentavos: mes.recorrente,
      recorrenteAnteriorCentavos: mes.recorrenteAnterior,
      ticketMedioCentavos: ativos.length ? Math.round(mes.recorrente / ativos.length) : 0,
      atraso: {
        centavos: devedores.reduce((t, d) => t + d.emAbertoCentavos, 0),
        alunos: devedores.length,
        bloqueados,
        faixas: faixasDeAtraso(
          devedores.map((d) => ({ dias: d.diasDeAtraso, centavos: d.emAbertoCentavos })),
        ),
      },
      alunos: {
        ativos: ativos.length,
        novos: ativos.filter((a) => a.linha.novo).length,
        cancelaram: alunos.filter((a) => a.cancelou).length,
      },
      meta: {
        batendoPct: pct(batendo, ativos.length),
        mediaSemanal: ativos.length
          ? Math.round((ultimaSemana.reduce((t, n) => t + n, 0) / ativos.length) * 10) / 10
          : 0,
      },
      ocupacao,
      risco,
      alertas,
      aulasHoje: aulasDoDia(academia, hoje()).length,
    };
  },

  async alunos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'alunos:ver');
    return alunosCalculados(ctx.academia)
      .map((a) => a.linha)
      .sort(
        (a, b) => PESO[a.situacao.chave] - PESO[b.situacao.chave] || a.nome.localeCompare(b.nome),
      );
  },

  async financeiro(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'financeiro:ver');
    const { academia } = ctx;
    const alunos = alunosCalculados(academia);
    const ativos = alunos.filter((a) => !a.cancelou);
    const mes = mesDe(academia, alunos);
    const g = lerGestao(academia);
    const dia = hoje();
    const devedores = ativos.filter((a) => a.diasDeAtraso > 0);
    // Formas de pagamento: estáveis por aluno (cartão recorrente é o padrão do Mercado Pago).
    const forma = (a: AlunoCalculado) => {
      const h = hash(`forma-${a.pessoa.contaId}`) % 100;
      return h < 61
        ? 'Cartão recorrente'
        : h < 85
          ? 'Pix a cada mês'
          : h < 97
            ? 'Cartão parcelado'
            : 'Baixa no balcão';
    };
    const contagem = new Map<string, number>();
    for (const a of ativos) contagem.set(forma(a), (contagem.get(forma(a)) ?? 0) + 1);
    const recibos = lerEquipe(academia).recibos;
    const cobrancas: CobrancaNaGestao[] = [
      ...devedores.map((a) => ({
        id: `atraso-${a.pessoa.contaId}`,
        contaId: a.pessoa.contaId,
        nome: a.pessoa.nome,
        referente: a.linha.plano ?? 'Mensalidade',
        forma: g.pixReenviados[a.pessoa.contaId]
          ? `Pix · reenviado ${dataBr(diaISO(g.pixReenviados[a.pessoa.contaId]!))}`
          : 'Pix',
        vencimento: a.venceuEm!,
        centavos: a.emAbertoCentavos,
        situacao: 'atrasada' as const,
        diasDeAtraso: a.diasDeAtraso,
        registradoPor: null,
      })),
      ...recibos.map((r) => ({
        id: `recibo-${r.contaId}-${r.registradoEm}`,
        contaId: r.contaId,
        nome: r.nome,
        referente: r.referente,
        forma: `Balcão · por ${r.registradoPor}`,
        vencimento: diaISO(r.registradoEm),
        centavos: r.centavos,
        situacao: 'manual' as const,
        diasDeAtraso: 0,
        registradoPor: r.registradoPor,
      })),
      ...ativos
        .filter((a) => a.diasDeAtraso === 0 && a.mensalCentavos > 0)
        .sort((a, b) => a.diaDoVencimento - b.diaDoVencimento)
        .map((a) => {
          const data = `${dia.slice(0, 7)}-${String(a.diaDoVencimento).padStart(2, '0')}`;
          const paga = data <= dia;
          return {
            id: `mes-${a.pessoa.contaId}`,
            contaId: a.pessoa.contaId,
            nome: a.pessoa.nome,
            referente: a.linha.plano ?? 'Mensalidade',
            forma: forma(a),
            vencimento: data,
            centavos: a.mensalCentavos,
            situacao: paga ? ('paga' as const) : ('agendada' as const),
            diasDeAtraso: 0,
            registradoPor: null,
          };
        }),
      ...eventosDa(academia)
        .filter((e) => e.precoCentavos > 0 && Date.parse(e.fim) >= agora().getTime())
        .map((e) => {
          const ev = eventoNaGestao(academia, e);
          return {
            id: `evento-${e.id}`,
            contaId: null,
            nome: e.titulo,
            referente: `${e.inscritos} ${e.inscritos === 1 ? 'inscrição' : 'inscrições'}`,
            forma: 'Pix',
            vencimento: e.inscricaoAte,
            centavos: ev.recebidoCentavos,
            situacao: 'recebendo' as const,
            diasDeAtraso: 0,
            registradoPor: null,
          };
        }),
    ];
    const meses = Array.from({ length: 6 }, (_, i) => {
      const m = format(addMonths(emDiaEHora(primeiroDoMes(dia), '12:00'), i - 5), 'yyyy-MM-dd');
      // Meses fechados: a recorrente de cada mês, crescendo até a de hoje (estável por academia).
      const fator = [0.86, 0.9, 0.92, 0.96, 0.98][i] ?? 1;
      return i === 5
        ? { mes: m, centavos: mes.recebido, parcial: true }
        : { mes: m, centavos: Math.round(mes.recorrente * fator), parcial: false };
    });
    const fx = fixturesDaGestao(academia);
    return {
      mes: primeiroDoMes(dia),
      ate: agora().toISOString(),
      recebidoCentavos: mes.recebido,
      previstoCentavos: mes.previsto,
      aReceberCentavos: mes.aReceber,
      cobrancasAgendadas: mes.agendadas,
      atraso: {
        centavos: devedores.reduce((t, d) => t + d.emAbertoCentavos, 0),
        alunos: devedores.length,
        bloqueados: devedores.filter((d) => d.bloqueado).length,
      },
      taxasCentavos: Math.round(mes.recebido * 0.032),
      meses,
      formas: ['Cartão recorrente', 'Pix a cada mês', 'Cartão parcelado', 'Baixa no balcão'].map(
        (rotulo) => ({ rotulo, pct: pct(contagem.get(rotulo) ?? 0, ativos.length) }),
      ),
      conta: {
        titular: `${academia.marca.nome} Treinamento LTDA`,
        final: fx.gestao.contaFinal,
        conectada: true,
      },
      cobrancas,
    };
  },

  async reenviarPix(ctx, contaIds) {
    await atrasoSimulado();
    exigir(ctx, 'financeiro:ver');
    const alvo = alunosCalculados(ctx.academia)
      .filter((a) => a.diasDeAtraso > 0 && (!contaIds || contaIds.includes(a.pessoa.contaId)))
      .map((a) => a.pessoa.contaId);
    const em = agora().toISOString();
    mudarGestao(ctx.academia, (d) => ({
      ...d,
      pixReenviados: { ...d.pixReenviados, ...Object.fromEntries(alvo.map((id) => [id, em])) },
    }));
    return alvo.length;
  },

  async planos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    const alunos = alunosCalculados(ctx.academia).filter((a) => !a.cancelou);
    return planosDa(ctx.academia).map((p) => ({
      ...p,
      assinantes: alunos.filter(
        (a) => a.linha.plano?.split(' · ')[0]?.toLowerCase() === p.nome.toLowerCase(),
      ).length,
    }));
  },

  async salvarPlano(ctx, edicao) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    const r = EdicaoDePlano.safeParse(edicao);
    invalido(r);
    const e = r.data!;
    const { academia } = ctx;
    const todos = planosDa(academia);
    if (todos.some((p) => p.id !== e.id && p.nome.toLowerCase() === e.nome.toLowerCase())) {
      throw new FalhaApi('DADOS_INVALIDOS', 'Já existe um plano com esse nome.');
    }
    const id =
      e.id ?? `pl-${academia.endereco.slug}-${Date.parse(agora().toISOString()).toString(36)}`;
    const plano: Plano = {
      id,
      academiaId: academia.id,
      nome: e.nome,
      descricao: e.descricao,
      limite:
        e.aulasPorSemana === 0 ? { tipo: 'livre' } : { tipo: 'semana', aulas: e.aulasPorSemana },
      precos: precosDoPlano(e),
      vendaNoApp: e.vendaNoApp,
    };
    const novo = !todos.some((p) => p.id === id);
    mudarGestao(academia, (d) => ({
      ...d,
      planos: novo
        ? { ...d.planos, novos: [...d.planos.novos, plano] }
        : { ...d.planos, editados: { ...d.planos.editados, [id]: plano } },
    }));
    registrar(
      academia,
      autorDe(ctx),
      'planos',
      `${novo ? 'Criou' : 'Editou'} o plano ${plano.nome}`,
    );
    return { ...plano, assinantes: 0 } satisfies PlanoNaGestao;
  },

  async grade(ctx, segunda) {
    await atrasoSimulado();
    exigir(ctx, 'grade:editar');
    const { academia } = ctx;
    const g = lerGestao(academia).grade;
    const seg = diaISO(inicioDaSemana(emDiaEHora(segunda, '12:00')));
    const dias = Array.from({ length: 7 }, (_, i) => somarDias(seg, i));
    const novas = new Set(g.novas.map((h) => h.hora));
    const fx = fixturesDa(academia);
    const aulas: AulaNaGrade[] = dias.flatMap((d) =>
      aulasDoDia(academia, d).map((a): AulaNaGrade => {
        const hora = lerIdDaAula(a.id)?.hora ?? format(new Date(a.inicio), 'HH:mm');
        return {
          id: a.id,
          data: d,
          hora,
          modalidadeId: a.modalidadeId,
          professorId: a.coach?.id ?? null,
          professor: a.coach?.apelido ?? null,
          capacidade: a.capacidade,
          extra: ehExtra(academia, a.id),
          alterada: !!g.alteradas[`${diaDaSemana(d)} ${hora}`] || novas.has(hora),
        };
      }),
    );
    const hojeIso = hoje();
    const excecoes: ExcecaoDaAgenda[] = [
      ...academia.fechamentos.map((f) => ({
        id: `fe-${f.data}`,
        data: f.data,
        tipo: 'fechado' as const,
        motivo: f.motivo,
        horas: [],
      })),
      ...g.canceladas.map((c) => ({ ...c, tipo: 'canceladas' as const })),
    ]
      .filter((e) => e.data >= hojeIso)
      .sort((a, b) => a.data.localeCompare(b.data));
    return {
      segunda: seg,
      dias,
      horas: [...new Set(aulas.map((a) => a.hora))].sort(),
      aulas,
      aulasPorSemana: aulas.filter((a) => !a.extra).length,
      excecoes,
      professores: fx.coaches.map((c) => ({ contaId: c.id, nome: c.nome })),
    };
  },

  async editarAula(ctx, edicao) {
    await atrasoSimulado();
    exigir(ctx, 'grade:editar');
    const r = EdicaoDaAula.safeParse(edicao);
    invalido(r);
    const { academia } = ctx;
    const extra = lerExtras(academia).find((x) => x.id === edicao.aulaId);
    if (extra) {
      gravarExtra(academia, {
        ...extra,
        capacidade: edicao.capacidade,
        coachId: edicao.professorId ?? extra.coachId,
      });
      return;
    }
    const lido = lerIdDaAula(edicao.aulaId);
    if (!lido) throw new FalhaApi('NAO_ENCONTRADO');
    const chave = `${diaDaSemana(lido.dia)} ${lido.hora}`;
    mudarGestao(academia, (d) => ({
      ...d,
      grade: {
        ...d.grade,
        alteradas: {
          ...d.grade.alteradas,
          [chave]: { coachId: edicao.professorId, capacidade: edicao.capacidade },
        },
      },
    }));
    registrar(
      academia,
      autorDe(ctx),
      'agenda',
      `Mudou a aula de ${SIGLAS[diaDaSemana(lido.dia) - 1]!.toLowerCase()} ${lido.hora}: ${edicao.capacidade} vagas`,
    );
  },

  async novaAula(ctx, aula) {
    await atrasoSimulado();
    exigir(ctx, 'grade:editar');
    const r = NovaAulaNaGrade.safeParse(aula);
    invalido(r);
    const { academia } = ctx;
    const ocupado = gradeDa(academia).some(
      (h) => h.hora === aula.hora && h.dias.some((d) => aula.diasDaSemana.includes(d)),
    );
    if (ocupado) throw new FalhaApi('HORARIO_OCUPADO');
    const fx = fixturesDa(academia);
    const nova: HorarioDaGrade = {
      dias: [...aula.diasDaSemana].sort(),
      hora: aula.hora,
      modalidadeId: aula.modalidadeId,
      coachId: aula.professorId ?? fx.coaches[0]!.id,
      capacidade: aula.capacidade,
      sala: fx.grade[0]?.sala ?? 'Sala principal',
      duracaoMin: aula.duracaoMin,
    };
    mudarGestao(academia, (d) => ({
      ...d,
      grade: { ...d.grade, novas: [...d.grade.novas, nova] },
    }));
    registrar(
      academia,
      autorDe(ctx),
      'agenda',
      `Nova aula às ${aula.hora} (${nova.dias.map((n) => SIGLAS[n - 1]!.toLowerCase()).join(', ')})`,
    );
  },

  async novaExcecao(ctx, excecao) {
    await atrasoSimulado();
    exigir(ctx, 'grade:editar');
    const r = NovaExcecao.safeParse(excecao);
    invalido(r);
    const e = r.data!;
    const { academia } = ctx;
    if (e.data < hoje())
      throw new FalhaApi('DADOS_INVALIDOS', 'Escolha uma data de hoje em diante.');
    if (e.tipo === 'fechado') {
      if (academia.fechamentos.some((f) => f.data === e.data))
        throw new FalhaApi('HORARIO_OCUPADO');
      await gravarAjustes(academia, {
        fechamentos: [...academia.fechamentos, { data: e.data, motivo: e.motivo }].sort((a, b) =>
          a.data.localeCompare(b.data),
        ),
      });
      registrar(academia, autorDe(ctx), 'agenda', `Fechou ${dataBr(e.data)}: ${e.motivo}`);
      return { id: `fe-${e.data}`, data: e.data, tipo: 'fechado', motivo: e.motivo, horas: [] };
    }
    const c = {
      id: `ca-${e.data}-${e.horas.join('').replaceAll(':', '')}`,
      data: e.data,
      horas: e.horas,
      motivo: e.motivo,
    };
    mudarGestao(academia, (d) => ({
      ...d,
      grade: { ...d.grade, canceladas: [...d.grade.canceladas.filter((x) => x.id !== c.id), c] },
    }));
    registrar(
      academia,
      autorDe(ctx),
      'agenda',
      `Cancelou ${e.horas.join(', ')} em ${dataBr(e.data)}`,
    );
    return { ...c, tipo: 'canceladas' };
  },

  async removerExcecao(ctx, id) {
    await atrasoSimulado();
    exigir(ctx, 'grade:editar');
    const { academia } = ctx;
    if (id.startsWith('fe-')) {
      const data = id.slice(3);
      await gravarAjustes(academia, {
        fechamentos: academia.fechamentos.filter((f) => f.data !== data),
      });
    } else {
      mudarGestao(academia, (d) => ({
        ...d,
        grade: { ...d.grade, canceladas: d.grade.canceladas.filter((c) => c.id !== id) },
      }));
    }
    registrar(academia, autorDe(ctx), 'agenda', 'Desfez uma exceção da agenda');
  },

  async eventos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'eventos:gerenciar');
    return eventosDa(ctx.academia)
      .map((e) => eventoNaGestao(ctx.academia, e))
      .sort(
        (a, b) =>
          Number(a.encerrado) - Number(b.encerrado) ||
          (a.encerrado ? -1 : 1) * a.inicio.localeCompare(b.inicio),
      );
  },

  async criarEvento(ctx, evento) {
    await atrasoSimulado();
    exigir(ctx, 'eventos:gerenciar');
    const r = NovoEvento.safeParse(evento);
    invalido(r);
    const e = r.data!;
    if (e.data < hoje())
      throw new FalhaApi('DADOS_INVALIDOS', 'Escolha uma data de hoje em diante.');
    if (e.inscricaoAte > e.data) {
      throw new FalhaApi('DADOS_INVALIDOS', 'As inscrições fecham até o dia do evento.');
    }
    const { academia } = ctx;
    const inicio = emDiaEHora(e.data, e.hora);
    const id = `ev-${academia.endereco.slug}-${inicio.getTime().toString(36)}`;
    const novo = {
      id,
      titulo: e.titulo,
      resumo: e.resumo || 'Evento da academia',
      descricao: e.resumo,
      inicio: inicio.toISOString(),
      fim: new Date(inicio.getTime() + e.duracaoMin * MINUTO).toISOString(),
      responsavel: autorDe(ctx),
      precoCentavos: e.precoCentavos,
      capacidade: e.capacidade,
      inscritos: 0,
      inscricaoAte: e.inscricaoAte,
      categorias: e.categorias.map((nome, i) => ({
        id: `${id}-c${i}`,
        nome,
        descricao: '',
        vagas: null,
      })),
      pedeCamiseta: e.pedeCamiseta,
      chegada: null,
      observacao: null,
    };
    mudarGestao(academia, (d) => ({ ...d, eventos: [...d.eventos, novo] }));
    return eventoNaGestao(academia, novo);
  },

  async avisos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'avisos:publicar');
    return avisosNaGestao(ctx.academia, alunosCalculados(ctx.academia));
  },

  async publicos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'avisos:publicar');
    return publicosDe(alunosCalculados(ctx.academia));
  },

  async publicarAviso(ctx, aviso) {
    await atrasoSimulado();
    exigir(ctx, 'avisos:publicar');
    const r = NovoAviso.safeParse(aviso);
    invalido(r);
    const a = r.data!;
    const { academia } = ctx;
    const alunos = alunosCalculados(academia);
    const em = agora().toISOString();
    const id = `av-${academia.endereco.slug}-${Date.parse(em).toString(36)}`;
    const resumo = a.texto.split('\n')[0]!.slice(0, 90);
    mudarGestao(academia, (d) => ({
      ...d,
      avisos: [
        {
          aviso: {
            id,
            categoria: a.categoria,
            titulo: a.titulo,
            resumo: resumo.length < a.texto.length ? `${resumo.trimEnd()}…` : resumo,
            texto: a.texto,
            publicadoEm: em,
            prioridade:
              a.formatos.includes('modal') || a.formatos.includes('banner')
                ? 'importante'
                : 'normal',
            pedeConfirmacao: a.formatos.includes('modal'),
            mudancas: [],
            destino: null,
          },
          formatos: a.formatos,
          publico: a.publico,
          total: publicosDe(alunos)[a.publico],
          autor: autorDe(ctx),
          ate: a.ate,
        },
        ...d.avisos,
      ],
    }));
    return avisosNaGestao(academia, alunos).find((x) => x.id === id)!;
  },

  async lembrarAviso(ctx, id) {
    await atrasoSimulado();
    exigir(ctx, 'avisos:publicar');
    const aviso = avisosNaGestao(ctx.academia, alunosCalculados(ctx.academia)).find(
      (a) => a.id === id,
    );
    if (!aviso || aviso.confirmaram === null) throw new FalhaApi('NAO_ENCONTRADO');
    mudarGestao(ctx.academia, (d) => ({
      ...d,
      lembretes: { ...d.lembretes, [id]: agora().toISOString() },
    }));
    return aviso.publico.total - aviso.confirmaram;
  },

  async equipe(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    return { membros: membrosDa(ctx.academia), liberacoes: ctx.academia.liberacoes };
  },

  async salvarLiberacoes(ctx, liberacoes) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    const r = Liberacoes.safeParse(liberacoes);
    invalido(r);
    // Só o que é configurável por perfil entra (o resto é fixo do perfil).
    const limpas: Liberacoes = {};
    for (const perfil of ['professor', 'recepcao'] as const) {
      const a = r.data![perfil];
      if (!a) continue;
      const ok = PERMISSOES_CONFIGURAVEIS[perfil];
      limpas[perfil] = {
        liberar: a.liberar.filter((p) => ok.includes(p)),
        bloquear: a.bloquear.filter((p) => ok.includes(p)),
      };
    }
    await gravarAjustes(ctx.academia, { liberacoes: limpas });
    registrar(ctx.academia, autorDe(ctx), 'equipe', 'Mudou as permissões da equipe');
    return limpas;
  },

  async convidarParaEquipe(ctx, convite) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    const r = ConviteDeEquipe.safeParse(convite);
    invalido(r);
    const c = r.data!;
    const { academia } = ctx;
    if (
      pessoas.some((p) => p.academiaId === academia.id && p.celular === c.celular) ||
      lerGestao(academia).equipe.some((m) => m.contaId === `eq-${c.celular}`)
    ) {
      throw new FalhaApi('CELULAR_JA_CADASTRADO');
    }
    const partes = c.nome.trim().split(/\s+/);
    const membro: MembroDaEquipe = {
      contaId: `eq-${c.celular}`,
      nome: c.nome.trim(),
      iniciais: (partes[0]![0]! + (partes.length > 1 ? partes.at(-1)![0]! : '')).toUpperCase(),
      corAvatar: ((hash(c.celular) % 6) + 1) as MembroDaEquipe['corAvatar'],
      perfis: [c.perfil],
      resumo: `Convite enviado · ${ROTULO_DO_PERFIL[c.perfil]}`,
      excecoes: null,
      convite: true,
    };
    mudarGestao(academia, (d) => ({ ...d, equipe: [...d.equipe, membro] }));
    registrar(
      academia,
      autorDe(ctx),
      'equipe',
      `Convidou ${membro.nome} (${ROTULO_DO_PERFIL[c.perfil]})`,
    );
    return membro;
  },

  async salvarRegras(ctx, regras) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    const r = RegrasAgenda.safeParse(regras);
    invalido(r);
    const antes = ctx.academia.regras;
    const mudou = (Object.keys(r.data!) as (keyof RegrasAgenda)[]).filter(
      (k) => JSON.stringify(antes[k]) !== JSON.stringify(r.data![k]),
    );
    await gravarAjustes(ctx.academia, { regras: r.data! });
    registrar(
      ctx.academia,
      autorDe(ctx),
      'regras',
      mudou.length
        ? `Mudou ${mudou.length} ${mudou.length === 1 ? 'regra' : 'regras'}`
        : 'Salvou as regras',
    );
    return r.data!;
  },

  async salvarMarca(ctx, marca) {
    await atrasoSimulado();
    exigir(ctx, 'marca:editar');
    const r = Marca.safeParse(marca);
    invalido(r);
    if (calcularMarca(r.data!).contraste.onAccent < CONTRASTE_MINIMO) {
      throw new FalhaApi('CONTRASTE_INSUFICIENTE');
    }
    const abertura = aberturaDaMarca(r.data!);
    if (!calcularAbertura(abertura.fundo, r.data!.corPrincipal).legivel) {
      throw new FalhaApi('CONTRASTE_INSUFICIENTE', 'fundo da abertura');
    }
    await gravarAjustes(ctx.academia, { marca: r.data! });
    registrar(ctx.academia, autorDe(ctx), 'marca', 'Publicou a marca');
    return r.data!;
  },

  async enviarLogo(ctx, arquivo) {
    exigir(ctx, 'marca:editar');
    if (!TIPOS_DE_LOGO.includes(arquivo.type)) {
      throw new FalhaApi('DADOS_INVALIDOS', 'Use PNG, JPG, WebP ou SVG.');
    }
    if (arquivo.size > 1024 * 1024) throw new FalhaApi('DADOS_INVALIDOS', 'Use até 1 MB.');
    return enviarArquivoDev(arquivo);
  },

  async formulario(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    return formularioDa(ctx.academia);
  },

  async salvarFormulario(ctx, formulario) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    const r = FormularioCadastro.safeParse(formulario);
    invalido(r);
    mudarGestao(ctx.academia, (d) => ({ ...d, formulario: r.data! }));
    registrar(ctx.academia, autorDe(ctx), 'formulario', 'Publicou o formulário de cadastro');
    return r.data!;
  },

  async rede(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    return redeDa(ctx.academia, alunosCalculados(ctx.academia));
  },

  async salvarRegrasDaRede(ctx, regras) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    const r = RegrasDaRede.safeParse(regras);
    invalido(r);
    mudarGestao(ctx.academia, (d) => ({ ...d, rede: { ...d.rede, regras: r.data! } }));
    registrar(ctx.academia, autorDe(ctx), 'unidades', 'Mudou as regras da rede');
    return r.data!;
  },

  async novaUnidade(ctx, unidade) {
    await atrasoSimulado();
    exigir(ctx, 'equipe:gerenciar');
    const r = NovaUnidade.safeParse(unidade);
    invalido(r);
    const { academia } = ctx;
    const rede = redeDa(academia, alunosCalculados(academia));
    const nome = r.data!.nome.toLocaleLowerCase('pt-BR');
    if (rede.unidades.some((u) => u.nome.toLocaleLowerCase('pt-BR') === nome)) {
      throw new FalhaApi('NOME_EM_USO');
    }
    const nova: Unidade = {
      id: `un-${academia.endereco.slug}-${rede.unidades.length + 1}`,
      nome: r.data!.nome,
      endereco: r.data!.endereco,
      alunos: 0,
      aulasPorSemana: 0,
      ocupacaoPct: 0,
      horario: r.data!.horario || 'A definir',
      recebimento: rede.regras.contaUnica ? 'Mesma conta da rede' : 'Conectar conta',
      codigo: `${academia.endereco.codigo}${rede.unidades.length + 1}`,
      equipe: 0,
    };
    mudarGestao(academia, (d) => ({ ...d, rede: { ...d.rede, novas: [...d.rede.novas, nova] } }));
    registrar(academia, autorDe(ctx), 'unidades', `Abriu a unidade ${nova.nome}`);
    return nova;
  },

  async historico(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'regras:editar');
    return lerGestao(ctx.academia).historico;
  },
};

export type { AreaDoHistorico, Aula };
