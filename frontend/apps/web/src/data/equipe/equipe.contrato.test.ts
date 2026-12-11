import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  AlunoDaEquipe,
  AulaDaEquipe,
  CandidatoAoEncaixe,
  CobrancaNoBalcao,
  FichasDoAluno,
  HojeDaRecepcao,
  HojeDoProfessor,
  ListaDaAula,
  PerfilParaEquipe,
  Recibo,
  WodDaSemana,
} from '@burpay/contracts';
import { avancarRelogio } from '@burpay/mocks/relogio';
import { agendaMock } from '../agenda/agenda.mock';
import { cadastroMock } from '../cadastro/cadastro.mock';
import { lerEstado } from '../mock/aluno.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { treinosMock } from '../treinos/treinos.mock';
import { equipeHttp } from './equipe.http';
import { equipeMock } from './equipe.mock';
import type { EquipeService } from './equipe.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const bia = contextoDe('ac-usina', 'us-bia');
const ju = contextoDe('ac-usina', 'us-ju');
const rafa = contextoDe('ac-usina', 'us-rafa');
const vitor = contextoDe('ac-forja', 'fb-vitor');
const sofia = contextoDe('ac-forja', 'fb-sofia');
const caio = contextoDe('ac-mare', 'am-caio');
const HORA = 60 * 60 * 1000;

const aula = (prefixo: string, dia: string, hora: string) =>
  `aula-${prefixo}-${dia.replaceAll('-', '')}-${hora.replace(':', '')}`;

suiteDeContrato<EquipeService>('EquipeService', { mock: equipeMock, http: equipeHttp }, (s) => {
  beforeEach(zerarTudo);
  afterEach(() => vi.restoreAllMocks());

  it('hoje do professor: só as aulas dele, fila, primeiras e o próximo dia sem WOD', async () => {
    const h = await s.hoje(bia);
    expect(() => HojeDoProfessor.parse(h)).not.toThrow();
    expect(h.aulas.map((a) => a.inicio.slice(11, 16))).toEqual([
      '09:00',
      '15:00',
      '21:00',
      '22:00',
    ]);
    expect(h.aulas.every((a) => a.coach.id === 'us-bia')).toBe(true);
    expect(h.maiorFila).toEqual({ hora: '19:00', pessoas: 3 });
    expect(h.semWod).toBe('2026-12-11');
    expect(h.reservas).toBe(h.aulas.reduce((t, a) => t + a.ocupadas, 0));
    // Modo A: aula que já acabou está fechada; a das 18h ainda não começou.
    expect(h.aulas[0]!.chamada.situacao).toBe('fechada');
    expect(h.aulas[2]!.chamada.situacao).toBe('antes');
    // Quem não é coach (recepção) vê todas as aulas do dia.
    expect((await s.hoje(ju)).aulas.length).toBeGreaterThan(h.aulas.length);
  });

  it('aluno não entra nas telas da equipe', async () => {
    await expect(s.hoje(rafa)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    await expect(s.cobrancas(bia)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    await expect(
      s.convidar(bia, { nome: 'Ana Lima', celular: '11900000000', planoId: null, aulaId: null }),
    ).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
  });

  it('lista da aula: check-in pelo app vale presença e cada linha diz o que importa', async () => {
    const l = await s.lista(bia, aula('usina', '2026-12-09', '18:00'));
    expect(() => ListaDaAula.parse(l)).not.toThrow();
    expect(l!.modo).toBe('checkin');
    expect(l!.pessoas.every((p) => p.presente)).toBe(true);
    const carla = l!.pessoas.find((p) => p.contaId === 'us-carla');
    expect(carla?.marcador).toEqual({ tipo: 'primeira', texto: 'Primeira aula' });
    expect(l!.aula.primeiras).toBeGreaterThanOrEqual(1);
    expect(l!.aula.ocupadas).toBe(l!.pessoas.length);
    expect(await s.lista(bia, 'aula-usina-20261209-0330')).toBeNull();
  });

  it('encaixe: lotada só com confirmação; bloqueado e quem já está não entram', async () => {
    const id = aula('usina', '2026-12-09', '19:00');
    const naAula = (await s.lista(bia, id))!.pessoas.map((p) => p.contaId);
    const fora = (await s.alunos(bia)).find(
      (a) =>
        !naAula.includes(a.contaId) && a.situacao.tom !== 'perigo' && a.contaId.startsWith('tu-'),
    )!;
    const primeiroNome = fora.nome.split(' ')[0]!;
    const achados = await s.buscarParaEncaixe(bia, id, primeiroNome.toUpperCase());
    for (const c of achados) expect(() => CandidatoAoEncaixe.parse(c)).not.toThrow();
    expect(achados.find((c) => c.contaId === fora.contaId)?.pode).toBe(true);
    expect(await s.buscarParaEncaixe(bia, id, 'g')).toEqual([]);
    const dentro = (await s.buscarParaEncaixe(bia, id, naAula[0]!.slice(3)))[0];
    if (dentro) expect(dentro.jaNaAula || dentro.contaId !== naAula[0]).toBe(true);

    const caioRibeiro = (await s.buscarParaEncaixe(bia, id, 'caio'))[0]!;
    expect(caioRibeiro).toMatchObject({
      pode: false,
      motivo: 'Plano em atraso: check-in bloqueado',
    });
    await expect(s.encaixar(bia, id, 'tu-caio', true)).rejects.toMatchObject({
      codigo: 'PLANO_BLOQUEADO',
    });

    await expect(s.encaixar(bia, id, fora.contaId, false)).rejects.toMatchObject({
      codigo: 'AULA_LOTADA',
    });
    const l = await s.encaixar(bia, id, fora.contaId, true);
    expect(l.aula.ocupadas).toBe(17);
    expect(l.pessoas[0]).toMatchObject({ contaId: fora.contaId, encaixe: true });
    expect(l.pessoas[0]!.marcador.tipo).not.toBe('nenhum');
    await expect(s.encaixar(bia, id, fora.contaId, true)).rejects.toMatchObject({
      codigo: 'JA_NA_AULA',
    });
    // Conta de exemplo encaixada ganha o check-in e vê no app.
    await s.encaixar(bia, aula('usina', '2026-12-09', '18:00'), 'us-gabi', true);
    const gabi = lerEstado(contextoDe('ac-usina', 'us-gabi'));
    expect(gabi.checkins.at(-1)).toMatchObject({ origem: 'encaixe', status: 'feito' });
  });

  it('chamada (modo B): abre com a aula, marca, fecha com faltas e respeita o prazo', async () => {
    const id = aula('forja', '2026-12-09', '18:30');
    await expect(s.marcarPresenca(vitor, id, null, true)).rejects.toMatchObject({
      codigo: 'AULA_NAO_COMECOU',
    });
    const manha = await s.lista(vitor, aula('forja', '2026-12-09', '06:30'));
    expect(manha!.aula.chamada.situacao).toBe('fechada');

    avancarRelogio(2 * HORA); // 18:50
    let l = (await s.lista(vitor, id))!;
    expect(l.modo).toBe('chamada');
    expect(l.aula.chamada.situacao).toBe('aberta');
    expect(l.pessoas.every((p) => !p.presente)).toBe(true);
    l = await s.marcarPresenca(vitor, id, null, true);
    expect(l.pessoas.every((p) => p.presente)).toBe(true);
    const primeiro = l.pessoas[0]!.contaId;
    l = await s.marcarPresenca(vitor, id, primeiro, false);
    expect(l.aula.chamada).toMatchObject({ presentes: l.pessoas.length - 1, faltas: 1 });

    l = await s.fecharChamada(vitor, id);
    expect(l.aula.chamada.situacao).toBe('fechada');
    expect(l.aula.chamada.faltas).toBe(1);
    await expect(s.marcarPresenca(vitor, id, primeiro, true)).rejects.toMatchObject({
      codigo: 'CHAMADA_ENCERRADA',
    });
    // Modo A não tem chamada.
    await expect(
      s.marcarPresenca(bia, aula('usina', '2026-12-09', '06:00'), null, true),
    ).rejects.toMatchObject({ codigo: 'NAO_ENCONTRADO' });
  });

  it('chamada não feita no prazo fica como não confirmada', async () => {
    const id = aula('forja', '2026-12-09', '18:30');
    avancarRelogio(5 * HORA); // 21:50: fim às 19:30 + 2 h de prazo
    const l = (await s.lista(vitor, id))!;
    expect(l.aula.chamada.situacao).toBe('nao-feita');
    expect(l.prazoDaChamada).toBe(new Date('2026-12-09T21:30:00-03:00').toISOString());
    await expect(s.fecharChamada(vitor, id)).rejects.toMatchObject({
      codigo: 'CHAMADA_ENCERRADA',
    });
  });

  it('fechar a chamada marca presença ou falta na semana do aluno', async () => {
    const id = aula('forja', '2026-12-09', '18:30');
    const diego = contextoDe('ac-forja', 'fb-diego');
    // Diego está em atraso; a recepção recebe no balcão.
    const [cobranca] = (await s.cobrancas(sofia)).filter((c) => c.contaId === 'fb-diego');
    await s.darBaixa(sofia, {
      contaId: 'fb-diego',
      forma: 'dinheiro',
      centavos: cobranca!.centavos,
      observacao: '',
    });
    expect(await s.cobrancas(sofia)).toEqual([expect.objectContaining({ contaId: 'tf-jonas' })]);
    avancarRelogio(2 * HORA);
    const l = (await s.lista(vitor, id))!;
    expect(l.pessoas.map((p) => p.contaId)).toContain('fb-diego');
    await s.marcarPresenca(vitor, id, null, true);
    await s.marcarPresenca(vitor, id, 'fb-diego', false);
    const fechada = await s.fecharChamada(vitor, id);
    const ck = lerEstado(diego).checkins.find((c) => c.aulaId === id);
    expect(ck?.status).toBe('falta');
    // Quem faltou continua na lista, desmarcado, e conta no resumo.
    expect(fechada.pessoas.find((p) => p.contaId === 'fb-diego')).toMatchObject({
      presente: false,
    });
    expect(fechada.aula.chamada).toMatchObject({ situacao: 'fechada', faltas: 1 });
  });

  it('aula extra: aparece na agenda do professor e do aluno; horário ocupado é recusado', async () => {
    const nova = {
      dia: '2026-12-11',
      hora: '19:00',
      duracaoMin: 60,
      modalidadeId: 'crossfit',
      capacidade: 12,
      avisar: true,
    };
    await expect(s.criarExtra(bia, nova)).rejects.toMatchObject({ codigo: 'HORARIO_OCUPADO' });
    await expect(s.criarExtra(bia, { ...nova, dia: '2026-12-08' })).rejects.toMatchObject({
      codigo: 'HORARIO_OCUPADO',
    });
    const a = await s.criarExtra(bia, { ...nova, hora: '20:00' });
    expect(() => AulaDaEquipe.parse(a)).not.toThrow();
    expect(a).toMatchObject({ extra: true, capacidade: 12, ocupadas: 0 });
    const sexta = (await s.agenda(bia, '2026-12-09')).find((d) => d.dia === '2026-12-11')!;
    expect(sexta.aulas.map((x) => x.id)).toContain(a.id);
    expect((await agendaMock.aula(rafa, a.id))?.coach.apelido).toBe('Bia');
    // Na Maré, o professor não tem a liberação de aula extra.
    await expect(
      s.criarExtra(caio, { ...nova, hora: '06:00', modalidadeId: 'funcional' }),
    ).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
  });

  it('WOD da semana: publicado, agendado, vazio e rascunho; o aluno vê o publicado', async () => {
    const semana = await s.wodsDaSemana(bia, '2026-12-09', 'crossfit');
    for (const w of semana) expect(() => WodDaSemana.parse(w)).not.toThrow();
    expect(semana.map((w) => [w.data.slice(8), w.status])).toEqual([
      ['07', 'publicado'],
      ['08', 'publicado'],
      ['09', 'publicado'],
      ['10', 'agendado'],
      ['11', 'vazio'],
      ['12', 'vazio'],
    ]);
    const vazia = await s.edicaoDoWod(bia, '2026-12-11', 'crossfit');
    expect(vazia.versoes.rx).toBe('');
    const existente = await s.edicaoDoWod(bia, '2026-12-09', 'crossfit');
    expect(existente.formato).toBe('FOR TIME · CAP 12');
    expect(existente.versoes.rx).toContain('\n');

    const edicao = {
      ...vazia,
      aquecimento: '3 rounds: 250 m bike',
      formato: 'AMRAP 14',
      esquema: '14 min',
      resultado: 'rounds' as const,
      capMin: null,
      versoes: {
        rx: '10 wall balls 9/6 kg\n10 toes-to-bar',
        scaled: '10 wall balls 6/4 kg',
        iniciante: '',
      },
    };
    expect((await s.salvarWod(bia, { ...edicao, publicar: false })).status).toBe('rascunho');
    expect((await s.salvarWod(bia, edicao)).status).toBe('agendado');
    avancarRelogio(2 * 24 * HORA);
    expect((await treinosMock.doDia(rafa))?.formato).toBe('AMRAP 14');
  });

  it('alunos: grupos, situação e frequência das 4 semanas', async () => {
    const lista = await s.alunos(bia);
    for (const a of lista) expect(() => AlunoDaEquipe.parse(a)).not.toThrow();
    const por = (id: string) => lista.find((a) => a.contaId === id)!;
    expect(por('tu-diego').grupos).toContain('risco');
    expect(por('tu-diego').situacao.texto).toBe('Sem treinar há 17 dias');
    expect(por('tu-helena').situacao).toEqual({
      texto: 'Frequência caiu pela metade',
      tom: 'atencao',
    });
    expect(por('us-carla').grupos).toContain('novos');
    expect(por('tu-caio').situacao.tom).toBe('perigo');
    expect(lista[0]!.situacao.tom).toBe('perigo');
  });

  it('perfil do aluno: saúde, recordes e notas da equipe', async () => {
    const m = await s.aluno(bia, 'tu-marina');
    expect(() => PerfilParaEquipe.parse(m)).not.toThrow();
    expect(m!.saude?.texto).toContain('Tendinite');
    expect(m!.recordes).toHaveLength(3);
    expect(m!.mediaPorSemana).toBe(3.5);
    expect(m!.diasTreinados.length).toBeGreaterThan(0);
    await s.salvarNota(bia, 'tu-marina', '  Subiu para 27,5 kg.  ');
    expect((await s.aluno(bia, 'tu-marina'))!.notas).toBe('Subiu para 27,5 kg.');
    expect(await s.aluno(bia, 'ninguem')).toBeNull();
  });

  it('fichas: só em academia; publicar muda a ficha que o aluno vê', async () => {
    expect(await s.fichas(bia, 'us-rafa')).toBeNull();
    const amRafa = contextoDe('ac-mare', 'am-rafa');
    const f = (await s.fichas(caio, 'am-rafa'))!;
    expect(() => FichasDoAluno.parse(f)).not.toThrow();
    expect(f.fichas.map((x) => x.nome)).toEqual(['Ficha A', 'Ficha B', 'Ficha C']);
    const fichas = f.fichas.map((x) =>
      x.id === 'fi-b' ? { ...x, itens: x.itens.slice(0, 2) } : x,
    );
    const rascunho = await s.salvarFichas(caio, 'am-rafa', fichas, false);
    expect(rascunho.rascunhoEm).not.toBeNull();
    expect((await treinosMock.fichaCompleta(amRafa))!.itens.length).toBeGreaterThan(2);
    const pub = await s.salvarFichas(caio, 'am-rafa', fichas, true);
    expect(pub.rascunhoEm).toBeNull();
    const vista = (await treinosMock.fichaCompleta(amRafa))!;
    expect(vista.itens).toHaveLength(2);
    expect(vista.autoria).toBe('Prof. Caio atualizou em 09/12');
  });

  it('recepção: quem chega, cobranças e baixa que libera o check-in', async () => {
    const r = await s.recepcao(ju);
    expect(() => HojeDaRecepcao.parse(r)).not.toThrow();
    expect(r.proxima?.inicio).toBe(new Date('2026-12-09T17:00:00-03:00').toISOString());
    expect(r.bloqueados).toBe(1);
    const cobrancas = await s.cobrancas(ju);
    for (const c of cobrancas) expect(() => CobrancaNoBalcao.parse(c)).not.toThrow();
    expect(cobrancas.map((c) => [c.nome, c.diasDeAtraso, c.bloqueado])).toEqual([
      ['Caio Ribeiro', 6, true],
      ['Renata Dias', 2, false],
    ]);
    await expect(
      s.darBaixa(ju, { contaId: 'tu-caio', forma: 'maquininha', centavos: 100, observacao: '' }),
    ).rejects.toMatchObject({ codigo: 'VALOR_INSUFICIENTE' });
    const recibo = await s.darBaixa(ju, {
      contaId: 'tu-caio',
      forma: 'maquininha',
      centavos: 28900,
      observacao: 'Maquininha do balcão',
    });
    expect(() => Recibo.parse(recibo)).not.toThrow();
    expect(recibo).toMatchObject({
      referente: 'Livre · 03/12 a 02/01',
      registradoPor: 'Ju',
      proximaCobranca: '2027-01-03',
    });
    expect((await s.cobrancas(ju)).map((c) => c.nome)).toEqual(['Renata Dias']);
    expect((await s.recepcao(ju)).bloqueados).toBe(0);
  });

  it('cadastro no balcão: convite que o aluno abre e vaga guardada na primeira aula', async () => {
    const aulaId = aula('usina', '2026-12-10', '07:00');
    const c = await s.convidar(ju, {
      nome: 'Rafael Teixeira',
      celular: '11912345678',
      planoId: 'us-livre',
      aulaId,
    });
    expect(c.link).toBe(`/convite/${c.codigo}`);
    expect(c.aula?.inicio).toBe(new Date('2026-12-10T07:00:00-03:00').toISOString());
    const aberto = await cadastroMock.convite(ju.academia, c.codigo);
    expect(aberto?.convite).toMatchObject({ nome: 'Rafael Teixeira', primeiraAulaId: aulaId });
    expect(aberto?.convite.convidadoPor).toEqual({ apelido: 'Ju', papel: 'recepcao' });
    const l = (await s.lista(ju, aulaId))!;
    expect(l.pessoas.find((p) => p.nome === 'Rafael Teixeira')?.marcador.tipo).toBe('primeira');
    await expect(
      s.convidar(ju, { nome: 'Outro Rafa', celular: '11987654321', planoId: null, aulaId: null }),
    ).rejects.toMatchObject({ codigo: 'CELULAR_JA_CADASTRADO' });
    expect((await s.alunos(ju)).find((a) => a.nome === 'Rafael Teixeira')?.grupos).toEqual([
      'novos',
    ]);
  });
});
