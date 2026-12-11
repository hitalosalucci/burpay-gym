import { beforeEach, expect, it, vi } from 'vitest';
import {
  AcademiaNaPlataforma,
  CobrancaDaPlataforma,
  ResumoDaPlataforma,
  SaudeDaPlataforma,
  type NovaAcademia,
} from '@burpay/contracts';
import { suiteDeContrato } from '../testes/contrato';
import { zerarTudo } from '../testes/preparar.mock';
import { plataformaHttp } from './plataforma.http';
import { plataformaMock } from './plataforma.mock';
import type { ContextoDaPlataforma, PlataformaService } from './plataforma.service';

import type * as Infra from '../mock/infra.mock';

vi.mock('../mock/infra.mock', async (original) => {
  const real = await original<typeof Infra>();
  return { ...real, atrasoSimulado: async () => {} };
});

const lia: ContextoDaPlataforma = { perfilAtivo: 'superadmin' };
const dono: ContextoDaPlataforma = { perfilAtivo: 'dono' };

const nova: NovaAcademia = {
  razaoSocial: 'Ferro e Fogo Treinamento LTDA',
  cnpj: '11.222.333/0001-81',
  nome: 'Ferro e Fogo',
  donoNome: 'Ana Prado',
  donoEmail: 'ana@ferroefogo.com.br',
  tipo: 'box',
  unidade: 'Centro',
  cidade: 'Natal',
  slug: 'ferroefogo',
  modo: 'subdominio',
  codigo: 'fogo',
  faixa: 'A',
  corPrincipal: '#ff6a13',
};

suiteDeContrato<PlataformaService>(
  'PlataformaService',
  { mock: plataformaMock, http: plataformaHttp },
  (s) => {
    beforeEach(() => zerarTudo());

    it('só a equipe da plataforma abre o painel', async () => {
      await expect(s.academias(dono)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
      await expect(s.cobranca(dono)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
      await expect(s.saude(dono)).rejects.toMatchObject({ codigo: 'SEM_PERMISSAO' });
    });

    it('lista as academias com o resumo, e as de exemplo contam os alunos reais', async () => {
      const r = await s.academias(lia);
      ResumoDaPlataforma.parse(r.resumo);
      r.academias.forEach((a) => AcademiaNaPlataforma.parse(a));
      const usina = r.academias.find((a) => a.slug === 'usinabox')!;
      expect(usina.noApp).toBe(true);
      expect(usina.alunos).toBeGreaterThan(0);
      expect(usina.alunos).not.toBe(212);
      expect(r.resumo.emImplantacao).toBe(1);
    });

    it('cria a academia em implantação, com código em maiúsculas', async () => {
      const a = await s.criarAcademia(lia, nova);
      expect(a).toMatchObject({
        situacao: 'implantacao',
        codigo: 'FOGO',
        corPrincipal: '#FF6A13',
        mercadoPago: 'pendente',
        noApp: false,
      });
      const r = await s.academias(lia);
      expect(r.academias.some((x) => x.id === a.id)).toBe(true);
      expect(r.resumo.emImplantacao).toBe(2);
    });

    it('recusa endereço ou código em uso e CNPJ inválido', async () => {
      await expect(
        s.criarAcademia(lia, { ...nova, slug: 'usinabox', codigo: 'NOVO1' }),
      ).rejects.toMatchObject({ codigo: 'NOME_EM_USO', detalhes: { slug: expect.any(String) } });
      await expect(s.criarAcademia(lia, { ...nova, codigo: 'usina' })).rejects.toMatchObject({
        codigo: 'NOME_EM_USO',
        detalhes: { codigo: expect.any(String) },
      });
      await expect(
        s.criarAcademia(lia, { ...nova, cnpj: '11.222.333/0001-80' }),
      ).rejects.toMatchObject({ codigo: 'DADOS_INVALIDOS' });
    });

    it('suspende e reativa', async () => {
      expect((await s.mudarSituacao(lia, 'kettle-9', 'suspensa')).situacao).toBe('suspensa');
      expect((await s.mudarSituacao(lia, 'kettle-9', 'ativa')).situacao).toBe('ativa');
    });

    it('muda o endereço das academias fora do app; as de exemplo ficam como estão', async () => {
      expect((await s.mudarEndereco(lia, 'kettle-9', 'caminho')).modo).toBe('caminho');
      await expect(s.mudarEndereco(lia, 'ac-usina', 'caminho')).rejects.toMatchObject({
        codigo: 'DADOS_INVALIDOS',
      });
    });

    it('reenvia a cobrança só de fatura em aberto ou atrasada', async () => {
      const c = CobrancaDaPlataforma.parse(await s.cobranca(lia));
      const atrasada = c.faturas.find((f) => f.situacao === 'atrasada')!;
      const paga = c.faturas.find((f) => f.situacao === 'paga')!;
      await s.cobrar(lia, atrasada.id);
      const depois = await s.cobranca(lia);
      expect(depois.faturas.find((f) => f.id === atrasada.id)!.cobradaEm).not.toBeNull();
      await expect(s.cobrar(lia, paga.id)).rejects.toMatchObject({ codigo: 'DADOS_INVALIDOS' });
    });

    it('pede acesso assistido e marca resposta', async () => {
      const saude = SaudeDaPlataforma.parse(await s.saude(lia));
      const precisa = saude.chamados.find(
        (c) => c.precisaDeAcesso && c.acesso.estado === 'nenhum',
      )!;
      const simples = saude.chamados.find((c) => !c.precisaDeAcesso)!;
      await s.pedirAcesso(lia, precisa.id);
      await s.responder(lia, simples.id);
      const depois = await s.saude(lia);
      expect(depois.chamados.find((c) => c.id === precisa.id)!.acesso.estado).toBe('pedido');
      expect(depois.chamados.find((c) => c.id === simples.id)!.respondido).toBe(true);
      await expect(s.pedirAcesso(lia, simples.id)).rejects.toMatchObject({
        codigo: 'NAO_ENCONTRADO',
      });
    });
  },
);
