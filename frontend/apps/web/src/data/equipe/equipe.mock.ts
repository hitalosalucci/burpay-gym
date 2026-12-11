import {
  BaixaManual,
  CadastroNoBalcao,
  EdicaoDeWod,
  FalhaApi,
  FichaCompleta,
  NovaAulaExtra,
  pode,
  type Academia,
  type AlunoDaEquipe,
  type Aula,
  type AulaDaEquipe,
  type CandidatoAoEncaixe,
  type CobrancaNoBalcao,
  type Convite,
  type FichasDoAluno,
  type HojeDaRecepcao,
  type ListaDaAula,
  type Permissao,
  type PerfilParaEquipe,
  type PessoaDaAcademia,
  type PessoaNaLista,
  type Recibo,
  type SituacaoDaChamada,
  type SituacaoNoBalcao,
  type TomDaSituacao,
  type WodDaSemana,
  type WodDoDia,
} from '@burpay/contracts';
import {
  DIA,
  MINUTO,
  diaISO,
  diasDaSemana,
  diasEntre,
  emDiaEHora,
  gruposDoAluno,
  horaMinuto,
  marcadorDaPessoa,
  pedeAtencao,
  podeEncaixar,
  prazoDaChamada,
  publicacaoDoWod,
  situacaoDaChamada,
  situacaoNoBalcao,
  statusDoWod,
} from '@burpay/contracts/regras';
import { AGORA_PADRAO, colegasNaAula, fechamentoDoDia, pessoas } from '@burpay/mocks';
import { addDays, addMonths, format, subDays } from 'date-fns';
import { agora } from '../relogio';
import {
  fixturesDa,
  lerEstado,
  meuCheckin,
  mudarEstado,
  usadasNaSemanaDe,
  type ContextoDoAluno,
} from '../mock/aluno.mock';
import { aulaPorId, aulasDoDia, ehExtra, gravarExtra, idDaExtra } from '../mock/aulas.mock';
import { lerConteudo } from '../mock/conteudo.mock';
import { convitesDoBalcao, gravarConvite } from '../mock/convites.mock';
import { atrasoSimulado, gravarStore, lerStore } from '../mock/infra.mock';
import {
  HORA_DO_WOD,
  gravarFichas,
  gravarWod,
  lerFichasGravadas,
  lerWodsGravados,
  wodDaEdicao,
} from '../mock/publicado.mock';
import { quitarMensalidade } from '../pagamentos/pagamentos.mock';
import type { ContextoDaEquipe, EquipeService } from './equipe.service';
import { planosDa } from '../mock/gestao.mock';

/* ------------------------------------------------------------------ estado da equipe */

/** O que a equipe muda, por academia (`burpay:mock:<slug>` → `equipe`). */
interface EstadoDaEquipe {
  chamadas: Record<string, { presentes: string[]; fechadaEm: string | null }>;
  /** Encaixes de quem não é conta de exemplo (as contas de exemplo ganham check-in). */
  encaixes: Record<string, { contaId: string; em: string }[]>;
  notas: Record<string, string>;
  recibos: Recibo[];
}

const VAZIO: EstadoDaEquipe = { chamadas: {}, encaixes: {}, notas: {}, recibos: [] };

export function lerEquipe(academia: Academia): EstadoDaEquipe {
  return { ...VAZIO, ...lerStore(academia.endereco.slug, 'equipe', () => VAZIO) };
}

function mudarEquipe(academia: Academia, mudar: (e: EstadoDaEquipe) => EstadoDaEquipe) {
  gravarStore(academia.endereco.slug, 'equipe', mudar(lerEquipe(academia)));
}

/* ------------------------------------------------------------------ ajudas */

export const hash = (s: string) => {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
};

const semAcento = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Confere a permissão em qualquer perfil da conta, com as liberações da academia. */
export function exigir(ctx: ContextoDaEquipe, permissao: Permissao) {
  const u = pessoas.find((p) => p.id === ctx.contaId && p.academiaId === ctx.academia.id);
  const ok = u?.perfis.some((perfilAtivo) =>
    pode({ perfilAtivo, liberacoes: ctx.academia.liberacoes }, permissao),
  );
  if (!ok) throw new FalhaApi('SEM_PERMISSAO');
}

export const alunoCtx = (academia: Academia, contaId: string): ContextoDoAluno => ({
  academia,
  contaId,
});

/* ------------------------------------------------------------------ diretório */

export interface PessoaDoDiretorio extends PessoaDaAcademia {
  /** Conta de exemplo com estado próprio (check-ins, plano, recordes). */
  real: boolean;
  convite: Convite | null;
  celular: string | null;
}

export function diretorio(academia: Academia): PessoaDoDiretorio[] {
  const fx = fixturesDa(academia);
  const reais = new Set(fx.alunos.map((a) => a.contaId));
  const mapa = new Map<string, PessoaDoDiretorio>();
  for (const t of fx.turma) {
    mapa.set(t.id, {
      contaId: t.id,
      nome: t.nome,
      iniciais: t.iniciais,
      corAvatar: t.corAvatar,
      real: reais.has(t.id),
      convite: null,
      celular: null,
    });
  }
  for (const p of pessoas) {
    if (p.academiaId !== academia.id || !p.perfis.includes('aluno')) continue;
    mapa.set(p.id, {
      contaId: p.id,
      nome: p.nome,
      iniciais: p.iniciais,
      corAvatar: p.corAvatar,
      real: reais.has(p.id),
      convite: null,
      celular: p.celular,
    });
  }
  for (const c of convitesDoBalcao(academia)) {
    const partes = c.nome.trim().split(/\s+/);
    mapa.set(`cv-${c.codigo}`, {
      contaId: `cv-${c.codigo}`,
      nome: c.nome,
      iniciais: (partes[0]![0]! + (partes.length > 1 ? partes.at(-1)![0]! : '')).toUpperCase(),
      corAvatar: ((hash(c.codigo) % 6) + 1) as PessoaDaAcademia['corAvatar'],
      real: false,
      convite: c,
      celular: c.celular,
    });
  }
  return [...mapa.values()];
}

const pessoaSo = (p: PessoaDoDiretorio): PessoaDaAcademia => ({
  contaId: p.contaId,
  nome: p.nome,
  iniciais: p.iniciais,
  corAvatar: p.corAvatar,
});

/* ------------------------------------------------------------------ dinheiro */

export interface Financeiro {
  plano: string | null;
  diasDeAtraso: number;
  emAbertoCentavos: number;
  venceuEm: string | null;
  venceEmDias: number | null;
  historico: string | null;
  bloqueado: boolean;
}

const ROTULO_DO_PERIODO: Record<string, string> = {
  mensal: 'mensal',
  trimestral: 'trimestral',
  semestral: 'semestral',
  anual: 'anual',
};

/** Plano estável de quem não tem plano nas fixtures (aluno da turma de exemplo). */
function planoDeExemplo(academia: Academia, p: PessoaDoDiretorio): string | null {
  const planos = planosDa(academia).filter((x) => x.vendaNoApp);
  if (!planos.length) return null;
  const plano = planos[hash(p.contaId) % planos.length]!;
  return `${plano.nome} · mensal`;
}

export function financeiro(academia: Academia, p: PessoaDoDiretorio): Financeiro {
  const fx = fixturesDa(academia);
  const t = agora();
  const bloqueia = (dias: number) => dias >= academia.regras.bloqueioAtrasoDias;
  if (p.real) {
    const a = lerEstado(alunoCtx(academia, p.contaId)).assinatura;
    const plano = a ? planosDa(academia).find((x) => x.id === a.planoId) : undefined;
    const vence = a?.proximoVencimento ? emDiaEHora(a.proximoVencimento, '12:00') : null;
    const dias = a?.diasDeAtraso ?? 0;
    return {
      plano: plano ? `${plano.nome} · ${ROTULO_DO_PERIODO[a!.periodo] ?? a!.periodo}` : null,
      diasDeAtraso: dias,
      emAbertoCentavos: a?.emAbertoCentavos ?? 0,
      venceuEm: dias > 0 ? (a?.proximoVencimento ?? null) : null,
      venceEmDias: vence && dias === 0 ? Math.max(0, diasEntre(t, vence)) : null,
      historico: null,
      bloqueado: bloqueia(dias),
    };
  }
  const info = fx.equipe.pessoas[p.contaId];
  const pago = lerEquipe(academia).recibos.some((r) => r.contaId === p.contaId);
  const devedor = pago ? undefined : fx.equipe.devedores.find((d) => d.id === p.contaId);
  const dias = devedor ? Math.max(0, diasEntre(emDiaEHora(devedor.venceuEm, '00:00'), t)) : 0;
  return {
    plano:
      devedor?.plano ??
      (info?.plano ? `${info.plano} · mensal` : p.convite ? null : planoDeExemplo(academia, p)),
    diasDeAtraso: dias,
    emAbertoCentavos: devedor?.centavos ?? 0,
    venceuEm: devedor?.venceuEm ?? null,
    venceEmDias: info?.venceEmDias ?? null,
    historico: devedor?.historico ?? null,
    bloqueado: bloqueia(dias),
  };
}

/* ------------------------------------------------------------------ quem está na aula */

interface NaAula {
  pessoa: PessoaDoDiretorio;
  checkinEm: string;
  encaixe: boolean;
}

/** A reserva de uma conta na aula, mesmo depois da chamada (presente ou falta). */
const reservaNaAula = (e: ReturnType<typeof lerEstado>, aulaId: string) =>
  e.checkins.find((c) => c.aulaId === aulaId && c.status !== 'cancelado');

function quemEstaNaAula(academia: Academia, aula: Aula): NaAula[] {
  const fx = fixturesDa(academia);
  const dir = new Map(diretorio(academia).map((p) => [p.contaId, p]));
  const reais = new Set(fx.alunos.map((a) => a.contaId));
  const lista: NaAula[] = [];
  for (const a of fx.alunos) {
    const ck = reservaNaAula(lerEstado(alunoCtx(academia, a.contaId)), aula.id);
    const p = dir.get(a.contaId);
    if (ck && p)
      lista.push({ pessoa: p, checkinEm: ck.criadoEm, encaixe: ck.origem === 'encaixe' });
  }
  // Quem está com o check-in bloqueado não reserva vaga.
  const pool = fx.turma.filter(
    (t) => !reais.has(t.id) && !(dir.get(t.id) && financeiro(academia, dir.get(t.id)!).bloqueado),
  );
  const colegas = colegasNaAula({ ...fx, turma: pool }, aula.id, aula.ocupadas);
  // Check-ins dos colegas: espalhados nas horas antes da aula (ou de agora, se ainda não começou).
  const referencia = Math.min(agora().getTime(), Date.parse(aula.inicio));
  let t = referencia;
  colegas.forEach((c, i) => {
    t -= (23 + (hash(aula.id + c.id) % 41)) * MINUTO;
    const p = dir.get(c.id);
    if (p)
      lista.push({ pessoa: p, checkinEm: new Date(t - i * MINUTO).toISOString(), encaixe: false });
  });
  for (const e of lerEquipe(academia).encaixes[aula.id] ?? []) {
    const p = dir.get(e.contaId);
    if (p && !lista.some((x) => x.pessoa.contaId === e.contaId)) {
      lista.push({ pessoa: p, checkinEm: e.em, encaixe: true });
    }
  }
  return lista.sort((a, b) => b.checkinEm.localeCompare(a.checkinEm));
}

function marcador(academia: Academia, aula: Aula, n: NaAula) {
  const fx = fixturesDa(academia);
  const info = fx.equipe.pessoas[n.pessoa.contaId];
  const fin = financeiro(academia, n.pessoa);
  let metaBatida = false;
  if (n.pessoa.real) {
    const e = lerEstado(alunoCtx(academia, n.pessoa.contaId));
    metaBatida = usadasNaSemanaDe(e, aula.inicio) >= e.meta;
  }
  return marcadorDaPessoa({
    saude: info?.saude ?? null,
    diasDeAtraso: fin.diasDeAtraso,
    primeiraAula: fx.primeiraAula.includes(n.pessoa.contaId) || !!n.pessoa.convite,
    diasSemTreinar: info?.ultimoTreino
      ? diasEntre(emDiaEHora(info.ultimoTreino, '12:00'), aula.inicio)
      : null,
    aniversarioHoje: info?.aniversario === diaISO(aula.inicio).slice(5),
    metaBatida,
    encaixe: n.encaixe,
  });
}

/** Aulas que terminaram antes do relógio padrão já vêm com a chamada feita pelo coach. */
const chamadaDeExemplo = (aula: Aula) =>
  Date.parse(aula.fim) + 20 * MINUTO <= Date.parse(AGORA_PADRAO);

interface Chamada {
  situacao: SituacaoDaChamada;
  presentes: Set<string>;
  fechadaEm: string | null;
}

function chamadaDa(academia: Academia, aula: Aula, gente: NaAula[]): Chamada {
  const t = agora();
  if (academia.regras.presenca === 'checkin') {
    const situacao: SituacaoDaChamada =
      t < new Date(aula.inicio) ? 'antes' : t < new Date(aula.fim) ? 'aberta' : 'fechada';
    return { situacao, presentes: new Set(gente.map((g) => g.pessoa.contaId)), fechadaEm: null };
  }
  const gravada = lerEquipe(academia).chamadas[aula.id];
  const encaixados = gente.filter((g) => g.encaixe).map((g) => g.pessoa.contaId);
  let presentes: Set<string>;
  let fechadaEm: string | null = null;
  if (gravada) {
    presentes = new Set([...gravada.presentes, ...encaixados]);
    fechadaEm = gravada.fechadaEm;
  } else if (chamadaDeExemplo(aula)) {
    presentes = new Set(
      gente.filter((g) => hash(aula.id + g.pessoa.contaId) % 6 !== 0).map((g) => g.pessoa.contaId),
    );
    fechadaEm = new Date(Date.parse(aula.fim) + 10 * MINUTO).toISOString();
  } else {
    presentes = new Set(encaixados);
  }
  const situacao = situacaoDaChamada({
    inicio: aula.inicio,
    fim: aula.fim,
    agora: t,
    fechadaEm,
    horasDePrazo: academia.regras.prazoChamadaHoras,
  });
  return { situacao, presentes, fechadaEm };
}

function aulaDaEquipe(academia: Academia, aula: Aula): AulaDaEquipe {
  const gente = quemEstaNaAula(academia, aula);
  const chamada = chamadaDa(academia, aula, gente);
  const marcadores = gente.map((g) => marcador(academia, aula, g));
  const presentes = gente.filter((g) => chamada.presentes.has(g.pessoa.contaId)).length;
  return {
    id: aula.id,
    modalidadeId: aula.modalidadeId,
    inicio: aula.inicio,
    fim: aula.fim,
    coach: aula.coach,
    capacidade: aula.capacidade,
    ocupadas: gente.length,
    naFila: aula.naFila,
    primeiras: marcadores.filter((m) => m.tipo === 'primeira').length,
    atencao: marcadores.filter(pedeAtencao).length,
    extra: ehExtra(academia, aula.id),
    cancelada: aula.cancelada,
    chamada: {
      situacao: chamada.situacao,
      presentes,
      faltas: academia.regras.presenca === 'chamada' ? gente.length - presentes : 0,
    },
  };
}

function listaDa(academia: Academia, aula: Aula): ListaDaAula {
  const gente = quemEstaNaAula(academia, aula);
  const chamada = chamadaDa(academia, aula, gente);
  const pessoasNaLista: PessoaNaLista[] = gente.map((g) => ({
    ...pessoaSo(g.pessoa),
    marcador: marcador(academia, aula, g),
    checkinEm: g.checkinEm,
    presente: chamada.presentes.has(g.pessoa.contaId),
    encaixe: g.encaixe,
  }));
  return {
    aula: aulaDaEquipe(academia, aula),
    pessoas: pessoasNaLista,
    modo: academia.regras.presenca,
    prazoDaChamada: prazoDaChamada(aula.fim, academia.regras.prazoChamadaHoras).toISOString(),
  };
}

function aulaOuErro(academia: Academia, aulaId: string): Aula {
  const aula = aulaPorId(academia, aulaId);
  if (!aula) throw new FalhaApi('NAO_ENCONTRADO');
  return aula;
}

/** Quem é coach da grade vê as próprias aulas; o resto da equipe vê todas. */
function filtrarDoCoach(ctx: ContextoDaEquipe, aulas: Aula[]): Aula[] {
  const ehCoach = fixturesDa(ctx.academia).coaches.some((c) => c.id === ctx.contaId);
  return ehCoach ? aulas.filter((a) => a.coach.id === ctx.contaId) : aulas;
}

function chamadaAberta(academia: Academia, aula: Aula) {
  if (academia.regras.presenca !== 'chamada') throw new FalhaApi('NAO_ENCONTRADO');
  const c = chamadaDa(academia, aula, quemEstaNaAula(academia, aula));
  if (c.situacao === 'antes') throw new FalhaApi('AULA_NAO_COMECOU');
  if (c.situacao !== 'aberta') throw new FalhaApi('CHAMADA_ENCERRADA');
  return c;
}

/* ------------------------------------------------------------------ WOD */

const chaveDoWod = (dia: string, modalidadeId: string) => `${dia}|${modalidadeId}`;

function edicaoDe(w: WodDoDia): EdicaoDeWod {
  const principal = w.blocos.at(-1)!;
  const forca = w.blocos.find((b) => b !== principal && b.id !== 'a');
  return {
    data: w.data,
    modalidadeId: w.modalidadeId,
    aquecimento: w.blocos[0]?.texto ?? '',
    forca: forca?.texto ?? '',
    formato: w.formato,
    esquema: principal.esquema ?? '',
    resultado: w.resultado.tipo,
    capMin: w.resultado.capMin,
    versoes: {
      rx: (principal.versoes?.rx ?? []).join('\n'),
      scaled: (principal.versoes?.scaled ?? []).join('\n'),
      iniciante: (principal.versoes?.iniciante ?? []).join('\n'),
    },
    publicar: true,
  };
}

function wodDaSemana(academia: Academia, dia: string, modalidadeId: string): WodDaSemana {
  const gravado = lerWodsGravados(academia)[chaveDoWod(dia, modalidadeId)];
  const doExemplo = fixturesDa(academia).wods.find(
    (w) => w.data === dia && w.modalidadeId === modalidadeId,
  );
  const publicaEm = publicacaoDoWod(dia, HORA_DO_WOD);
  const existe = !!gravado || !!doExemplo;
  return {
    data: dia,
    modalidadeId,
    status: statusDoWod({
      existe,
      publicar: gravado ? gravado.edicao.publicar : true,
      publicaEm,
      agora: agora(),
    }),
    wod: gravado ? wodDaEdicao(gravado.edicao) : (doExemplo ?? null),
    publicaEm: publicaEm.toISOString(),
  };
}

/* ------------------------------------------------------------------ alunos */

export interface Frequencia {
  semanas: [number, number, number, number];
  diasSemTreinar: number | null;
  diasDeCasa: number;
  desde: string;
}

export function frequencia(academia: Academia, p: PessoaDoDiretorio): Frequencia {
  const fx = fixturesDa(academia);
  const info = fx.equipe.pessoas[p.contaId];
  const t = agora();
  if (p.convite) {
    return { semanas: [0, 0, 0, 0], diasSemTreinar: null, diasDeCasa: 0, desde: diaISO(t) };
  }
  const dados = fx.alunos.find((a) => a.contaId === p.contaId);
  const primeira = fx.primeiraAula.includes(p.contaId);
  const desde =
    info?.desde ??
    dados?.desde ??
    (primeira ? diaISO(subDays(t, 3)) : diaISO(subDays(t, 120 + (hash(p.contaId) % 400))));
  const diasDeCasa = diasEntre(emDiaEHora(desde, '12:00'), t);
  let semanas: Frequencia['semanas'];
  if (info?.semanas) semanas = info.semanas;
  else if (primeira) semanas = [0, 0, 0, 1];
  else {
    const h = hash(p.contaId);
    semanas = [2 + (h % 3), 2 + ((h >>> 3) % 3), 2 + ((h >>> 6) % 3), 2 + ((h >>> 9) % 2)];
  }
  const diasSemTreinar = info?.ultimoTreino
    ? diasEntre(emDiaEHora(info.ultimoTreino, '12:00'), t)
    : primeira
      ? null
      : 1 + (hash(p.contaId) % 4);
  return { semanas, diasSemTreinar, diasDeCasa, desde };
}

const PESO_DO_TOM: Record<TomDaSituacao, number> = { perigo: 0, atencao: 1, info: 2, neutro: 3 };

function situacaoDoAluno(
  academia: Academia,
  p: PessoaDoDiretorio,
  f: Frequencia,
  grupos: AlunoDaEquipe['grupos'],
): AlunoDaEquipe['situacao'] {
  const info = fixturesDa(academia).equipe.pessoas[p.contaId];
  const fin = financeiro(academia, p);
  const n = fin.diasDeAtraso;
  if (p.convite) return { texto: 'Convite enviado · termina o cadastro no app', tom: 'info' };
  if (fin.bloqueado) return { texto: `Check-in bloqueado · atraso de ${n} dias`, tom: 'perigo' };
  if (n > 0) return { texto: `Plano em atraso · ${n} ${n === 1 ? 'dia' : 'dias'}`, tom: 'atencao' };
  if (grupos.includes('novos')) {
    return { texto: f.diasDeCasa <= 7 ? 'Primeira semana' : 'Primeiro mês', tom: 'info' };
  }
  if (grupos.includes('risco')) {
    return f.diasSemTreinar !== null && f.diasSemTreinar >= 10
      ? { texto: `Sem treinar há ${f.diasSemTreinar} dias`, tom: 'atencao' }
      : { texto: 'Frequência caiu pela metade', tom: 'atencao' };
  }
  if (info?.saude) return { texto: `Restrição: ${info.saude}`, tom: 'atencao' };
  const plano = fin.plano?.split(' · ')[0];
  return { texto: plano ? `Em dia · ${plano}` : 'Em dia', tom: 'neutro' };
}

/** Dias treinados nas últimas 4 semanas (de segunda a hoje). */
function diasTreinados(academia: Academia, p: PessoaDoDiretorio, f: Frequencia): string[] {
  const fx = fixturesDa(academia);
  const t = agora();
  const hoje = diaISO(t);
  const segundas = [3, 2, 1, 0].map((k) => diasDaSemana(subDays(t, k * 7))[0]!);
  if (p.real) {
    const d = fx.alunos.find((a) => a.contaId === p.contaId);
    const e = lerEstado(alunoCtx(academia, p.contaId));
    const doEstado = e.checkins
      .filter((c) => c.status === 'feito' || c.status === 'presente')
      .map((c) => aulaPorId(academia, c.aulaId))
      .filter((a): a is Aula => !!a && Date.parse(a.inicio) <= t.getTime())
      .map((a) => diaISO(a.inicio));
    return [...new Set([...(d?.historico.diasTreinados ?? []), ...doEstado])]
      .filter((x) => x >= segundas[0]! && x <= hoje)
      .sort();
  }
  const dias: string[] = [];
  segundas.forEach((seg, w) => {
    const semana = diasDaSemana(emDiaEHora(seg, '12:00')).slice(0, 6);
    const quantos = f.semanas[w]!;
    const ordem = [...semana].sort(
      (a, b) => (hash(p.contaId + a) % 97) - (hash(p.contaId + b) % 97),
    );
    for (const d of ordem.slice(0, quantos)) if (d <= hoje) dias.push(d);
  });
  return dias.sort();
}

/* ------------------------------------------------------------------ fichas */

function fichasDe(academia: Academia, p: PessoaDoDiretorio): FichasDoAluno {
  const g = lerFichasGravadas(academia)[p.contaId];
  if (g) {
    return {
      aluno: pessoaSo(p),
      objetivo: g.objetivo,
      semanas: g.semanas,
      fichas: g.fichas,
      publicadaEm: g.publicadaEm,
      rascunhoEm: g.rascunhoEm,
    };
  }
  const ex = fixturesDa(academia).equipe.fichas[p.contaId];
  return {
    aluno: pessoaSo(p),
    objetivo: ex?.objetivo ?? 'Condicionamento',
    semanas: ex?.semanas ?? 8,
    fichas: ex?.fichas ?? [],
    publicadaEm: ex?.publicadaEm ?? null,
    rascunhoEm: null,
  };
}

/* ------------------------------------------------------------------ balcão */

function cobrancasDa(academia: Academia): CobrancaNoBalcao[] {
  return diretorio(academia)
    .map((p) => ({ p, fin: financeiro(academia, p) }))
    .filter(({ fin }) => fin.emAbertoCentavos > 0 && fin.diasDeAtraso > 0)
    .map(({ p, fin }): CobrancaNoBalcao => ({
      ...pessoaSo(p),
      centavos: fin.emAbertoCentavos,
      diasDeAtraso: fin.diasDeAtraso,
      bloqueado: fin.bloqueado,
      plano: fin.plano ?? 'Mensalidade',
      venceuEm: fin.venceuEm ?? diaISO(agora()),
      historico: fin.historico,
    }))
    .sort((a, b) => b.diasDeAtraso - a.diasDeAtraso || a.nome.localeCompare(b.nome));
}

const ORDEM_NO_BALCAO: Record<SituacaoNoBalcao, number> = {
  bloqueado: 0,
  termo: 1,
  vence: 2,
  'em-dia': 3,
};

function textoNoBalcao(s: SituacaoNoBalcao, fin: Financeiro, primeira: boolean): string {
  const n = fin.diasDeAtraso;
  if (s === 'bloqueado') return `Check-in bloqueado · atraso de ${n} dias`;
  if (s === 'termo') return primeira ? 'Primeira aula · falta o termo assinado' : 'Falta o termo';
  if (s === 'vence') {
    if (n > 0) return `Em atraso · ${n} ${n === 1 ? 'dia' : 'dias'}`;
    return fin.venceEmDias === 0 ? 'Vence hoje' : `Vence em ${fin.venceEmDias} dias`;
  }
  return 'Em dia';
}

const LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function novoCodigo(semente: string): string {
  let h = hash(semente + Date.now());
  let c = '';
  for (let i = 0; i < 5; i++) {
    c += LETRAS[h % LETRAS.length];
    h = Math.floor(h / LETRAS.length) + hash(c);
  }
  return c;
}

/* ------------------------------------------------------------------ serviço */

export const equipeMock: EquipeService = {
  async hoje(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'chamada:marcar');
    const { academia } = ctx;
    const hoje = diaISO(agora());
    const aulas = filtrarDoCoach(ctx, aulasDoDia(academia, hoje)).map((a) =>
      aulaDaEquipe(academia, a),
    );
    const comFila = [...aulas].sort((a, b) => b.naFila - a.naFila)[0];
    let semWod: string | null = null;
    if (academia.tipo === 'box') {
      const modalidade = aulas[0]?.modalidadeId ?? academia.modalidades[0]?.id;
      for (let k = 1; k <= 6 && modalidade && !semWod; k++) {
        const d = format(addDays(emDiaEHora(hoje, '12:00'), k), 'yyyy-MM-dd');
        if (!aulasDoDia(academia, d).some((a) => a.modalidadeId === modalidade)) continue;
        if (wodDaSemana(academia, d, modalidade).status === 'vazio') semWod = d;
      }
    }
    return {
      reservas: aulas.reduce((t, a) => t + a.ocupadas, 0),
      primeiras: aulas.reduce((t, a) => t + a.primeiras, 0),
      maiorFila:
        comFila && comFila.naFila > 0
          ? { hora: horaMinuto(comFila.inicio), pessoas: comFila.naFila }
          : null,
      semWod,
      aulas,
    };
  },

  async agenda(ctx, desde) {
    await atrasoSimulado();
    exigir(ctx, 'chamada:marcar');
    return Array.from({ length: 7 }, (_, k) =>
      format(addDays(emDiaEHora(desde, '12:00'), k), 'yyyy-MM-dd'),
    ).map((dia) => ({
      dia,
      aulas: filtrarDoCoach(ctx, aulasDoDia(ctx.academia, dia)).map((a) =>
        aulaDaEquipe(ctx.academia, a),
      ),
    }));
  },

  async criarExtra(ctx, nova) {
    await atrasoSimulado();
    exigir(ctx, 'eventos:gerenciar');
    const n = NovaAulaExtra.parse(nova);
    const { academia } = ctx;
    if (fechamentoDoDia(academia, n.dia)) throw new FalhaApi('HORARIO_OCUPADO');
    if (emDiaEHora(n.dia, n.hora) <= agora()) throw new FalhaApi('HORARIO_OCUPADO');
    if (aulasDoDia(academia, n.dia).some((a) => horaMinuto(a.inicio) === n.hora)) {
      throw new FalhaApi('HORARIO_OCUPADO');
    }
    const id = idDaExtra(academia, n.dia, n.hora);
    gravarExtra(academia, {
      id,
      dia: n.dia,
      hora: n.hora,
      duracaoMin: n.duracaoMin,
      modalidadeId: n.modalidadeId,
      capacidade: n.capacidade,
      coachId: ctx.contaId,
      avisar: n.avisar,
      criadaEm: agora().toISOString(),
    });
    return aulaDaEquipe(academia, aulaOuErro(academia, id));
  },

  async lista(ctx, aulaId) {
    await atrasoSimulado();
    exigir(ctx, 'chamada:marcar');
    const aula = aulaPorId(ctx.academia, aulaId);
    return aula ? listaDa(ctx.academia, aula) : null;
  },

  async buscarParaEncaixe(ctx, aulaId, termo) {
    await atrasoSimulado();
    exigir(ctx, 'checkin:encaixar');
    const { academia } = ctx;
    const aula = aulaOuErro(academia, aulaId);
    const q = semAcento(termo.trim());
    const digitos = termo.replace(/\D/g, '');
    if (q.length < 2) return [];
    const naAula = new Set(quemEstaNaAula(academia, aula).map((g) => g.pessoa.contaId));
    return diretorio(academia)
      .filter(
        (p) =>
          semAcento(p.nome).includes(q) ||
          (digitos.length >= 4 && !!p.celular && p.celular.includes(digitos)),
      )
      .slice(0, 8)
      .map((p): CandidatoAoEncaixe => {
        const fin = financeiro(academia, p);
        const jaNaAula = naAula.has(p.contaId);
        const situacao = fin.bloqueado
          ? 'Plano em atraso: check-in bloqueado'
          : [fin.diasDeAtraso > 0 ? 'Em atraso' : 'Em dia', fin.plano].filter(Boolean).join(' · ');
        return {
          ...pessoaSo(p),
          situacao: jaNaAula ? 'Já está na aula' : situacao,
          pode: !jaNaAula && !fin.bloqueado,
          motivo: jaNaAula ? 'Já está na aula' : fin.bloqueado ? situacao : null,
          jaNaAula,
        };
      });
  },

  async encaixar(ctx, aulaId, contaId, confirmaLotacao) {
    await atrasoSimulado();
    exigir(ctx, 'checkin:encaixar');
    const { academia } = ctx;
    const aula = aulaOuErro(academia, aulaId);
    const pessoa = diretorio(academia).find((p) => p.contaId === contaId);
    if (!pessoa) throw new FalhaApi('NAO_ENCONTRADO');
    const gente = quemEstaNaAula(academia, aula);
    const c = chamadaDa(academia, aula, gente);
    if (c.situacao === 'fechada' || c.situacao === 'nao-feita') {
      throw new FalhaApi('CHAMADA_ENCERRADA');
    }
    const r = podeEncaixar({
      capacidade: aula.capacidade,
      ocupadas: gente.length,
      bloqueado: financeiro(academia, pessoa).bloqueado,
      jaNaAula: gente.some((g) => g.pessoa.contaId === contaId),
      confirmaLotacao,
    });
    if (r.motivo === 'ja-na-aula') throw new FalhaApi('JA_NA_AULA');
    if (r.motivo === 'bloqueado') throw new FalhaApi('PLANO_BLOQUEADO');
    if (r.motivo === 'lotada') throw new FalhaApi('AULA_LOTADA');
    const em = agora().toISOString();
    if (pessoa.real) {
      mudarEstado(alunoCtx(academia, contaId), (e) => ({
        ...e,
        checkins: [
          ...e.checkins,
          {
            id: `ck-${aulaId}-encaixe`,
            aulaId,
            contaId,
            status: 'feito',
            origem: 'encaixe',
            avulsa: false,
            criadoEm: em,
          },
        ],
      }));
    } else {
      mudarEquipe(academia, (e) => ({
        ...e,
        encaixes: { ...e.encaixes, [aulaId]: [...(e.encaixes[aulaId] ?? []), { contaId, em }] },
      }));
    }
    if (academia.regras.presenca === 'chamada') {
      mudarEquipe(academia, (e) => ({
        ...e,
        chamadas: {
          ...e.chamadas,
          [aulaId]: { presentes: [...c.presentes, contaId], fechadaEm: null },
        },
      }));
    }
    return listaDa(academia, aula);
  },

  async marcarPresenca(ctx, aulaId, contaId, presente) {
    await atrasoSimulado();
    exigir(ctx, 'chamada:marcar');
    const { academia } = ctx;
    const aula = aulaOuErro(academia, aulaId);
    const c = chamadaAberta(academia, aula);
    const todos = quemEstaNaAula(academia, aula).map((g) => g.pessoa.contaId);
    const alvo = contaId === null ? todos : [contaId];
    if (contaId !== null && !todos.includes(contaId)) throw new FalhaApi('NAO_ENCONTRADO');
    const presentes = new Set(c.presentes);
    for (const id of alvo) {
      if (presente) presentes.add(id);
      else presentes.delete(id);
    }
    mudarEquipe(academia, (e) => ({
      ...e,
      chamadas: { ...e.chamadas, [aulaId]: { presentes: [...presentes], fechadaEm: null } },
    }));
    return listaDa(academia, aula);
  },

  async fecharChamada(ctx, aulaId) {
    await atrasoSimulado();
    exigir(ctx, 'chamada:marcar');
    const { academia } = ctx;
    const aula = aulaOuErro(academia, aulaId);
    const c = chamadaAberta(academia, aula);
    const fechadaEm = agora().toISOString();
    mudarEquipe(academia, (e) => ({
      ...e,
      chamadas: { ...e.chamadas, [aulaId]: { presentes: [...c.presentes], fechadaEm } },
    }));
    // Contas de exemplo: a reserva vira presença ou falta (o aluno vê na semana dele).
    for (const a of fixturesDa(academia).alunos) {
      const e = lerEstado(alunoCtx(academia, a.contaId));
      const ck = meuCheckin(e, aulaId);
      if (!ck) continue;
      const status = c.presentes.has(a.contaId) ? 'presente' : 'falta';
      mudarEstado(alunoCtx(academia, a.contaId), (x) => ({
        ...x,
        checkins: x.checkins.map((k) => (k.id === ck.id ? { ...k, status } : k)),
      }));
    }
    return listaDa(academia, aula);
  },

  async wodsDaSemana(ctx, dia, modalidadeId) {
    await atrasoSimulado();
    exigir(ctx, 'wod:editar');
    return diasDaSemana(emDiaEHora(dia, '12:00'))
      .slice(0, 6)
      .map((d) => wodDaSemana(ctx.academia, d, modalidadeId));
  },

  async edicaoDoWod(ctx, dia, modalidadeId) {
    await atrasoSimulado();
    exigir(ctx, 'wod:editar');
    const gravado = lerWodsGravados(ctx.academia)[chaveDoWod(dia, modalidadeId)];
    if (gravado) return gravado.edicao;
    const ex = fixturesDa(ctx.academia).wods.find(
      (w) => w.data === dia && w.modalidadeId === modalidadeId,
    );
    if (ex) return edicaoDe(ex);
    return {
      data: dia,
      modalidadeId,
      aquecimento: '',
      forca: '',
      formato: 'FOR TIME',
      esquema: '',
      resultado: 'tempo',
      capMin: 12,
      versoes: { rx: '', scaled: '', iniciante: '' },
      publicar: true,
    };
  },

  async salvarWod(ctx, edicao) {
    await atrasoSimulado();
    exigir(ctx, 'wod:editar');
    const e = EdicaoDeWod.parse(edicao);
    gravarWod(ctx.academia, e);
    return wodDaSemana(ctx.academia, e.data, e.modalidadeId);
  },

  async alunos(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'alunos:ver');
    const { academia } = ctx;
    const hoje = new Set(
      aulasDoDia(academia, diaISO(agora())).flatMap((a) =>
        quemEstaNaAula(academia, a).map((g) => g.pessoa.contaId),
      ),
    );
    return diretorio(academia)
      .map((p): AlunoDaEquipe => {
        const f = frequencia(academia, p);
        const grupos = p.convite
          ? (['novos'] as AlunoDaEquipe['grupos'])
          : gruposDoAluno({ ...f, treinaHoje: hoje.has(p.contaId) });
        return {
          ...pessoaSo(p),
          situacao: situacaoDoAluno(academia, p, f, grupos),
          semanas: f.semanas,
          grupos,
        };
      })
      .sort(
        (a, b) =>
          PESO_DO_TOM[a.situacao.tom] - PESO_DO_TOM[b.situacao.tom] ||
          a.nome.localeCompare(b.nome, 'pt-BR'),
      );
  },

  async aluno(ctx, contaId) {
    await atrasoSimulado();
    exigir(ctx, 'alunos:ver');
    const { academia } = ctx;
    const p = diretorio(academia).find((x) => x.contaId === contaId);
    if (!p) return null;
    const info = fixturesDa(academia).equipe.pessoas[contaId];
    const f = frequencia(academia, p);
    const dias = diasTreinados(academia, p, f);
    const media = f.semanas.reduce((t, n) => t + n, 0) / 4;
    const fin = financeiro(academia, p);
    const fichas = academia.tipo === 'academia' ? fichasDe(academia, p) : null;
    const perfil: PerfilParaEquipe = {
      ...pessoaSo(p),
      idade: info?.idade ?? null,
      desde: f.desde,
      plano: fin.plano,
      mediaPorSemana: Math.round(media * 10) / 10,
      semanasNaMeta: p.convite
        ? 0
        : Math.min(Math.floor(f.diasDeCasa / 7), 2 + (hash(contaId) % 12)),
      aulas: p.convite ? 0 : Math.max(dias.length, Math.round((f.diasDeCasa / 7) * media)),
      saude: info?.saude
        ? { texto: info.saudeDetalhe ?? info.saude, detalhe: info.saudeDetalhe ? info.saude : null }
        : null,
      notas: lerEquipe(academia).notas[contaId] ?? info?.nota ?? '',
      recordes: p.real ? lerConteudo(alunoCtx(academia, contaId)).recordes : (info?.recordes ?? []),
      diasTreinados: dias,
      temFicha: !!fichas?.publicadaEm,
    };
    return perfil;
  },

  async salvarNota(ctx, contaId, nota) {
    await atrasoSimulado();
    exigir(ctx, 'alunos:ver');
    if (nota.length > 1000) throw new FalhaApi('NAO_ENCONTRADO');
    mudarEquipe(ctx.academia, (e) => ({ ...e, notas: { ...e.notas, [contaId]: nota.trim() } }));
  },

  async fichas(ctx, contaId) {
    await atrasoSimulado();
    exigir(ctx, 'wod:editar');
    if (ctx.academia.tipo !== 'academia') return null;
    const p = diretorio(ctx.academia).find((x) => x.contaId === contaId);
    return p ? fichasDe(ctx.academia, p) : null;
  },

  async salvarFichas(ctx, contaId, fichas, publicar) {
    await atrasoSimulado();
    exigir(ctx, 'wod:editar');
    const { academia } = ctx;
    const p = diretorio(academia).find((x) => x.contaId === contaId);
    if (!p || academia.tipo !== 'academia') throw new FalhaApi('NAO_ENCONTRADO');
    const validas = fichas.map((f) => FichaCompleta.parse(f));
    if (publicar && !validas.length) throw new FalhaApi('NAO_ENCONTRADO');
    const atual = fichasDe(academia, p);
    const eu = pessoas.find((x) => x.id === ctx.contaId);
    const t = agora();
    const autoria = `Prof. ${eu?.apelido ?? 'da equipe'} atualizou em ${format(t, 'dd/MM')}`;
    const comAutoria = validas.map((f) => ({ ...f, autoria }));
    const anterior = lerFichasGravadas(academia)[contaId];
    const publicadasAntes =
      anterior?.publicadas ?? fixturesDa(academia).equipe.fichas[contaId]?.fichas ?? null;
    gravarFichas(academia, contaId, {
      objetivo: atual.objetivo,
      semanas: atual.semanas,
      fichas: comAutoria,
      publicadas: publicar ? comAutoria : publicadasAntes,
      publicadaEm: publicar ? t.toISOString() : atual.publicadaEm,
      rascunhoEm: publicar ? null : t.toISOString(),
    });
    return fichasDe(academia, p);
  },

  async recepcao(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'checkin:encaixar');
    const { academia } = ctx;
    const fx = fixturesDa(academia);
    const t = agora();
    const aulas = aulasDoDia(academia, diaISO(t));
    const porAula = aulas.map((a) => ({ aula: a, gente: quemEstaNaAula(academia, a) }));
    const proxima = porAula.find(
      ({ aula }) => Date.parse(aula.inicio) >= t.getTime() - 10 * MINUTO,
    );
    const dir = diretorio(academia);
    const bloqueados = dir.filter((p) => financeiro(academia, p).bloqueado);
    // Quem está bloqueado não reserva pelo app: aparece aqui para acertar no balcão.
    const naFrente = proxima
      ? bloqueados.map((pessoa): NaAula => ({ pessoa, checkinEm: t.toISOString(), encaixe: false }))
      : [];
    const chegando = [...naFrente, ...(proxima?.gente ?? [])]
      .map((g) => {
        const fin = financeiro(academia, g.pessoa);
        const info = fx.equipe.pessoas[g.pessoa.contaId];
        const primeira = fx.primeiraAula.includes(g.pessoa.contaId) || !!g.pessoa.convite;
        const situacao = situacaoNoBalcao({
          diasDeAtraso: fin.diasDeAtraso,
          bloqueioAtrasoDias: academia.regras.bloqueioAtrasoDias,
          termoPendente: !!info?.termoPendente || !!g.pessoa.convite,
          venceEmDias: fin.venceEmDias,
        });
        return { ...pessoaSo(g.pessoa), situacao, texto: textoNoBalcao(situacao, fin, primeira) };
      })
      .sort(
        (a, b) =>
          ORDEM_NO_BALCAO[a.situacao] - ORDEM_NO_BALCAO[b.situacao] ||
          a.nome.localeCompare(b.nome, 'pt-BR'),
      );
    const resumo: HojeDaRecepcao = {
      checkinsHoje: porAula.reduce((n, x) => n + x.gente.length, 0),
      primeiras: porAula.reduce(
        (n, x) =>
          n +
          x.gente.filter((g) => fx.primeiraAula.includes(g.pessoa.contaId) || !!g.pessoa.convite)
            .length,
        0,
      ),
      bloqueados: bloqueados.length,
      proxima: proxima
        ? {
            aulaId: proxima.aula.id,
            inicio: proxima.aula.inicio,
            ocupadas: proxima.gente.length,
            capacidade: proxima.aula.capacidade,
          }
        : null,
      chegando,
    };
    return resumo;
  },

  async convidar(ctx, cadastro) {
    await atrasoSimulado();
    exigir(ctx, 'alunos:editar');
    const c = CadastroNoBalcao.parse(cadastro);
    const { academia } = ctx;
    const jaExiste = diretorio(academia).some((p) => p.celular === c.celular);
    if (jaExiste) throw new FalhaApi('CELULAR_JA_CADASTRADO');
    const aula = c.aulaId ? aulaOuErro(academia, c.aulaId) : null;
    const t = agora();
    const eu = pessoas.find((x) => x.id === ctx.contaId);
    const papel = eu?.perfis.includes('recepcao')
      ? 'recepcao'
      : eu?.perfis.includes('dono')
        ? 'dono'
        : 'professor';
    const codigo = novoCodigo(c.nome + c.celular);
    const validoAte = diaISO(new Date(t.getTime() + 7 * DIA));
    gravarConvite(academia, {
      codigo,
      academiaId: academia.id,
      nome: c.nome.trim(),
      celular: c.celular,
      email: null,
      plano: c.planoId ? { planoId: c.planoId, periodo: 'mensal' } : null,
      primeiraAulaId: aula?.id ?? null,
      convidadoPor: { apelido: eu?.apelido ?? 'Equipe', papel },
      validoAte,
    });
    if (aula) {
      mudarEquipe(academia, (e) => ({
        ...e,
        encaixes: {
          ...e.encaixes,
          [aula.id]: [
            ...(e.encaixes[aula.id] ?? []),
            { contaId: `cv-${codigo}`, em: t.toISOString() },
          ],
        },
      }));
    }
    return {
      codigo,
      link: `/convite/${codigo}`,
      validoAte: emDiaEHora(validoAte, '23:59').toISOString(),
      nome: c.nome.trim(),
      celular: c.celular,
      aula: aula ? { inicio: aula.inicio } : null,
    };
  },

  async cobrancas(ctx) {
    await atrasoSimulado();
    exigir(ctx, 'pagamentos:baixar');
    return cobrancasDa(ctx.academia);
  },

  async darBaixa(ctx, baixa) {
    await atrasoSimulado();
    exigir(ctx, 'pagamentos:baixar');
    const b = BaixaManual.parse(baixa);
    const { academia } = ctx;
    const cobranca = cobrancasDa(academia).find((c) => c.contaId === b.contaId);
    if (!cobranca) throw new FalhaApi('NAO_ENCONTRADO');
    if (b.centavos < cobranca.centavos) throw new FalhaApi('VALOR_INSUFICIENTE');
    const pessoa = diretorio(academia).find((p) => p.contaId === b.contaId)!;
    const t = agora();
    const eu = pessoas.find((x) => x.id === ctx.contaId);
    const venceu = emDiaEHora(cobranca.venceuEm, '12:00');
    const proxima = addMonths(venceu, 1);
    const recibo: Recibo = {
      contaId: b.contaId,
      nome: cobranca.nome,
      referente: `${cobranca.plano.split(' · ')[0]} · ${format(venceu, 'dd/MM')} a ${format(subDays(proxima, 1), 'dd/MM')}`,
      forma: b.forma,
      centavos: b.centavos,
      registradoPor: eu?.apelido ?? 'Equipe',
      registradoEm: t.toISOString(),
      proximaCobranca: diaISO(proxima),
    };
    if (pessoa.real) quitarMensalidade(alunoCtx(academia, b.contaId));
    mudarEquipe(academia, (e) => ({ ...e, recibos: [...e.recibos, recibo] }));
    return recibo;
  },
};
