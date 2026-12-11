import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import {
  AlunoNaGestao,
  AvisoNaGestao,
  EquipeDaAcademia,
  EventoNaGestao,
  GradeDaSemana,
  PainelDoDono,
  PlanoNaGestao,
  RedeDaAcademia,
  ResumoFinanceiro,
  type EdicaoDePlano,
} from '@burpay/contracts';
import { agendaMock } from '../agenda/agenda.mock';
import { avisosMock } from '../avisos/avisos.mock';
import { cadastroMock } from '../cadastro/cadastro.mock';
import { eventosMock } from '../eventos/eventos.mock';
import { planosMock } from '../planos/planos.mock';
import { suiteDeContrato } from '../testes/contrato';
import { contextoDe, zerarTudo } from '../testes/preparar.mock';
import { gestaoHttp } from './gestao.http';
import { gestaoMock } from './gestao.mock';
import type { GestaoService } from './gestao.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

// O cookie de ajustes é gravado por uma rota do Next; aqui basta saber o que foi pedido.
const gravarAjustesDev = vi.hoisted(() => vi.fn(async () => {}));
vi.mock('../http/dev', () => ({ gravarAjustesDev, chamarRotaDeSessaoDev: vi.fn() }));

const marcos = contextoDe('ac-usina', 'us-marcos');
const paula = contextoDe('ac-mare', 'am-paula');
const bruno = contextoDe('ac-forja', 'fb-bruno');
const bia = contextoDe('ac-usina', 'us-bia');
const ju = contextoDe('ac-usina', 'us-ju');
const rafa = contextoDe('ac-usina', 'us-rafa');

const aula = (prefixo: string, dia: string, hora: string) =>
  `aula-${prefixo}-${dia.replaceAll('-', '')}-${hora.replace(':', '')}`;

const planoNovo: EdicaoDePlano = {
  id: null,
  nome: 'Só LPO',
  descricao: 'Duas aulas de LPO por semana',
  mensalCentavos: 18900,
  aulasPorSemana: 2,
  periodos: [
    { periodo: 'mensal', ativo: true, descontoPct: 0 },
    { periodo: 'trimestral', ativo: true, descontoPct: 5 },
    { periodo: 'semestral', ativo: false, descontoPct: 10 },
    { periodo: 'anual', ativo: false, descontoPct: 15 },
  ],
  vendaNoApp: true,
};

suiteDeContrato<GestaoService>('GestaoService', { mock: gestaoMock, http: gestaoHttp }, (s) => {
  beforeEach(() => {
    zerarTudo();
    gravarAjustesDev.mockClear();
  });
  afterEach(() => vi.restoreAllMocks());

  it('painel: números do mês, atraso por faixa, ocupação e alertas nas três academias', async () => {
    for (const ctx of [marcos, paula, bruno]) {
      const p = await s.painel(ctx);
      expect(() => PainelDoDono.parse(p)).not.toThrow();
      expect(p.recebidoCentavos).toBeLessThanOrEqual(p.previstoCentavos);
      expect(p.atraso.faixas.reduce((t, f) => t + f.centavos, 0)).toBe(p.atraso.centavos);
      expect(p.atraso.faixas.reduce((t, f) => t + f.alunos, 0)).toBe(p.atraso.alunos);
      expect(p.ocupacao.linhas.length).toBeGreaterThan(0);
      expect(p.alunos.ativos).toBeGreaterThan(0);
    }
    const usina = await s.painel(marcos);
    expect(usina.atraso.alunos).toBeGreaterThan(0);
    expect(usina.alertas[0]).toMatchObject({ id: 'atraso', tom: 'perigo', acao: 'Cobrar' });
  });

  it('painel e financeiro: só quem vê o financeiro', async () => {
    await expect(s.painel(bia)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    await expect(s.financeiro(ju)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    await expect(s.painel(rafa)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    await expect(s.salvarRegras(bia, marcos.academia.regras)).rejects.toMatchObject({
      codigo: 'SEM_PERMISSAO',
    });
  });

  it('alunos: quem está bloqueado ou em atraso vem primeiro, com a ação certa', async () => {
    const lista = await s.alunos(marcos);
    lista.forEach((a) => expect(() => AlunoNaGestao.parse(a)).not.toThrow());
    const chaves = lista.map((a) => a.situacao.chave);
    const ordem = ['bloqueado', 'atraso', 'vencendo', 'em-dia', 'cancelou'];
    expect(chaves).toEqual([...chaves].sort((a, b) => ordem.indexOf(a) - ordem.indexOf(b)));
    const devendo = lista.find(
      (a) => a.situacao.chave === 'atraso' || a.situacao.chave === 'bloqueado',
    );
    expect(devendo?.acao).toBe('cobrar');
    expect(lista.some((a) => a.situacao.chave === 'cancelou')).toBe(true);
    // A recepção também vê a lista de alunos.
    await expect(s.alunos(ju)).resolves.toHaveLength(lista.length);
  });

  it('financeiro: cobranças do mês batem com o resumo e o Pix pode ser reenviado', async () => {
    const f = await s.financeiro(marcos);
    expect(() => ResumoFinanceiro.parse(f)).not.toThrow();
    const atrasadas = f.cobrancas.filter((c) => c.situacao === 'atrasada');
    expect(atrasadas).toHaveLength(f.atraso.alunos);
    expect(atrasadas.reduce((t, c) => t + c.centavos, 0)).toBe(f.atraso.centavos);
    expect(f.meses).toHaveLength(6);
    expect(f.meses.at(-1)).toMatchObject({ parcial: true, centavos: f.recebidoCentavos });
    expect(f.formas.reduce((t, x) => t + x.pct, 0)).toBeGreaterThanOrEqual(98);

    expect(await s.reenviarPix(marcos, null)).toBe(f.atraso.alunos);
    const depois = await s.financeiro(marcos);
    expect(
      depois.cobrancas
        .filter((c) => c.situacao === 'atrasada')
        .every((c) => c.forma.includes('reenviado')),
    ).toBe(true);
  });

  it('planos: o plano novo aparece na vitrine do aluno e o nome não se repete', async () => {
    const antes = await s.planos(marcos);
    antes.forEach((p) => expect(() => PlanoNaGestao.parse(p)).not.toThrow());
    expect(antes.reduce((t, p) => t + p.assinantes, 0)).toBeGreaterThan(0);

    const novo = await s.salvarPlano(marcos, planoNovo);
    expect(novo.precos.map((p) => p.periodo)).toEqual(['mensal', 'trimestral']);
    expect(novo.precos[1]!.mensalCentavos).toBe(17955);
    const vitrine = await planosMock.listar(marcos.academia);
    expect(vitrine.some((p) => p.nome === 'Só LPO')).toBe(true);

    await expect(s.salvarPlano(marcos, { ...planoNovo })).rejects.toMatchObject({
      codigo: 'DADOS_INVALIDOS',
    });
    // Editar o mesmo plano mantém o id.
    const editado = await s.salvarPlano(marcos, {
      ...planoNovo,
      id: novo.id,
      mensalCentavos: 19900,
    });
    expect(editado.id).toBe(novo.id);
    expect(
      (await planosMock.listar(marcos.academia)).filter((p) => p.nome === 'Só LPO'),
    ).toHaveLength(1);
  });

  it('agenda: mudar vagas, cancelar um horário e abrir aula nova chegam ao app do aluno', async () => {
    const g = await s.grade(marcos, '2026-12-09');
    expect(() => GradeDaSemana.parse(g)).not.toThrow();
    expect(g.segunda).toBe('2026-12-07');
    expect(g.dias).toHaveLength(7);

    const id = aula('usina', '2026-12-10', '07:00');
    await s.editarAula(marcos, { aulaId: id, professorId: null, capacidade: 30 });
    const dia = (await agendaMock.dias(rafa, '2026-12-10', 1))[0]!;
    expect(dia.aulas.find((a) => a.id.endsWith('-0700'))?.capacidade).toBe(30);

    await s.novaExcecao(marcos, {
      data: '2026-12-14',
      tipo: 'canceladas',
      motivo: 'Manutenção do piso',
      horas: ['07:00'],
    });
    const cancelado = (await agendaMock.dias(rafa, '2026-12-14', 1))[0]!;
    expect(cancelado.aulas.some((a) => a.id.endsWith('-0700'))).toBe(false);
    expect((await s.grade(marcos, '2026-12-14')).excecoes[0]).toMatchObject({ tipo: 'canceladas' });

    await s.novaAula(marcos, {
      diasDaSemana: [6],
      hora: '11:00',
      duracaoMin: 60,
      modalidadeId: 'mobilidade',
      professorId: null,
      capacidade: 12,
    });
    const sabado = (await agendaMock.dias(rafa, '2026-12-12', 1))[0]!;
    expect(sabado.aulas.some((a) => a.id.endsWith('-1100'))).toBe(true);
    await expect(
      s.novaAula(marcos, {
        diasDaSemana: [6],
        hora: '11:00',
        duracaoMin: 60,
        modalidadeId: 'crossfit',
        professorId: null,
        capacidade: 12,
      }),
    ).rejects.toMatchObject({ codigo: 'HORARIO_OCUPADO' });

    const historico = await s.historico(marcos);
    expect(historico.map((h) => h.area)).toEqual(['agenda', 'agenda', 'agenda']);
  });

  it('agenda: dia fechado vai para os ajustes da academia', async () => {
    await s.novaExcecao(marcos, {
      data: '2026-12-22',
      tipo: 'fechado',
      motivo: 'Recesso',
      horas: [],
    });
    expect(gravarAjustesDev).toHaveBeenCalledWith('usinabox', {
      fechamentos: expect.arrayContaining([{ data: '2026-12-22', motivo: 'Recesso' }]),
    });
    await expect(
      s.novaExcecao(marcos, { data: '2026-12-01', tipo: 'fechado', motivo: 'Passado', horas: [] }),
    ).rejects.toMatchObject({ codigo: 'DADOS_INVALIDOS' });
  });

  it('eventos: o evento criado aparece para o aluno', async () => {
    const lista = await s.eventos(marcos);
    lista.forEach((e) => expect(() => EventoNaGestao.parse(e)).not.toThrow());
    const novo = await s.criarEvento(marcos, {
      titulo: 'Desafio de Natal',
      resumo: 'Em dupla, 30 minutos',
      data: '2026-12-20',
      hora: '09:00',
      duracaoMin: 180,
      precoCentavos: 4000,
      capacidade: 40,
      inscricaoAte: '2026-12-18',
      categorias: ['RX', 'Scaled'],
      pedeCamiseta: true,
    });
    expect(novo.categorias.map((c) => c.nome)).toEqual(['RX', 'Scaled']);
    const doAluno = await eventosMock.listar(rafa);
    expect(doAluno.some((e) => e.titulo === 'Desafio de Natal')).toBe(true);
    await expect(
      s.criarEvento(marcos, {
        titulo: 'Depois do prazo',
        resumo: '',
        data: '2026-12-20',
        hora: '09:00',
        duracaoMin: 60,
        precoCentavos: 0,
        capacidade: null,
        inscricaoAte: '2026-12-21',
        categorias: [],
        pedeCamiseta: false,
      }),
    ).rejects.toMatchObject({ codigo: 'DADOS_INVALIDOS' });
  });

  it('avisos: publicar chega ao aluno; lembrar conta quem falta confirmar', async () => {
    const publicos = await s.publicos(marcos);
    expect(publicos.todos).toBeGreaterThan(publicos['em-risco']);
    const aviso = await s.publicarAviso(marcos, {
      titulo: 'Box fechado no Natal',
      texto: 'Dia 25 não abrimos. Bom descanso!',
      categoria: 'geral',
      formatos: ['push', 'modal'],
      publico: 'todos',
      ate: null,
    });
    expect(() => AvisoNaGestao.parse(aviso)).not.toThrow();
    expect(aviso.publico.total).toBe(publicos.todos);
    const lista = await s.avisos(marcos);
    expect(lista[0]!.id).toBe(aviso.id);
    const doAluno = await avisosMock.listar(rafa);
    expect(doAluno.find((a) => a.id === aviso.id)).toMatchObject({ pedeConfirmacao: true });
    expect(await s.lembrarAviso(marcos, aviso.id)).toBeGreaterThan(0);
  });

  it('equipe: convite novo, celular repetido e liberações só do que é configurável', async () => {
    const e = await s.equipe(marcos);
    expect(() => EquipeDaAcademia.parse(e)).not.toThrow();
    expect(e.membros.some((m) => m.perfis.includes('professor'))).toBe(true);
    const m = await s.convidarParaEquipe(marcos, {
      nome: 'Lia Prado',
      celular: '11955554444',
      perfil: 'recepcao',
    });
    expect(m).toMatchObject({ convite: true, iniciais: 'LP' });
    expect((await s.equipe(marcos)).membros.at(-1)!.nome).toBe('Lia Prado');
    await expect(
      s.convidarParaEquipe(marcos, {
        nome: 'Lia Prado',
        celular: '11955554444',
        perfil: 'professor',
      }),
    ).rejects.toMatchObject({ codigo: 'CELULAR_JA_CADASTRADO' });

    const salvas = await s.salvarLiberacoes(marcos, {
      professor: { liberar: ['checkin:encaixar', 'financeiro:ver'], bloquear: [] },
      recepcao: { liberar: ['financeiro:ver'], bloquear: [] },
    });
    expect(salvas.professor?.liberar).toEqual(['checkin:encaixar', 'financeiro:ver']);
    expect(salvas.recepcao?.liberar).toEqual([]);
    expect(gravarAjustesDev).toHaveBeenCalledWith('usinabox', { liberacoes: salvas });
  });

  it('regras e marca: valida antes de gravar e bloqueia contraste baixo', async () => {
    const regras = { ...marcos.academia.regras, diasVisiveis: 5, aulasPorDia: 2 };
    await expect(s.salvarRegras(marcos, regras)).resolves.toMatchObject({ diasVisiveis: 5 });
    expect(gravarAjustesDev).toHaveBeenCalledWith('usinabox', { regras });
    await expect(s.salvarRegras(marcos, { ...regras, diasVisiveis: 30 })).rejects.toMatchObject({
      codigo: 'DADOS_INVALIDOS',
    });

    const marca = { ...marcos.academia.marca, corPrincipal: '#785FFF', tema: 'claro' as const };
    await expect(s.salvarMarca(marcos, marca)).rejects.toMatchObject({
      codigo: 'CONTRASTE_INSUFICIENTE',
    });
    await expect(
      s.salvarMarca(marcos, { ...marcos.academia.marca, corPrincipal: '#FF5A1F' }),
    ).resolves.toMatchObject({ corPrincipal: '#FF5A1F' });
    expect((await s.historico(marcos)).map((h) => h.area)).toEqual(['marca', 'regras']);
  });

  it('formulário: o que o dono publica é o que o aluno preenche', async () => {
    const f = await s.formulario(paula);
    const novo = { ...f, pedirContatoEmergencia: !f.pedirContatoEmergencia };
    await s.salvarFormulario(paula, novo);
    await expect(cadastroMock.formulario(paula.academia)).resolves.toMatchObject({
      pedirContatoEmergencia: novo.pedirContatoEmergencia,
    });
  });

  it('unidades: a rede soma a unidade nova e guarda as regras', async () => {
    const r = await s.rede(marcos);
    expect(() => RedeDaAcademia.parse(r)).not.toThrow();
    expect(r.unidades.length).toBeGreaterThanOrEqual(2);
    const u = await s.novaUnidade(marcos, {
      nome: 'Usina Box Sorocaba',
      endereco: 'Av. São Paulo, 400',
      horario: 'Seg a sáb, 6h às 21h',
    });
    expect(u.alunos).toBe(0);
    expect((await s.rede(marcos)).unidades.at(-1)!.id).toBe(u.id);
    const regras = { ...r.regras, rankingUnico: !r.regras.rankingUnico };
    await s.salvarRegrasDaRede(marcos, regras);
    expect((await s.rede(marcos)).regras).toEqual(regras);
  });
});
