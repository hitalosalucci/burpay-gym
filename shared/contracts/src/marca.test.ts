import { describe, expect, it } from 'vitest';
import {
  animacaoDoLogo,
  carregandoDaMarca,
  ENTRADA_PADRAO,
  entradaDaMarca,
  Marca,
  TRANSICAO_PADRAO,
  transicaoDaMarca,
  type CamadasAsas,
} from './academia';

const camadas = (base: string): CamadasAsas => ({
  asaEsquerda: `${base}/asa-esquerda.webp`,
  asaDireita: `${base}/asa-direita.webp`,
  corpo: `${base}/corpo.webp`,
  proporcao: { largura: 1487, altura: 996 },
  pivoAsaEsquerda: { x: '43.58%', y: '44.98%' },
  pivoAsaDireita: { x: '55.95%', y: '44.98%' },
});

const simples: Marca = {
  nome: 'Usina Box',
  nomeCurto: 'Usina',
  sigla: 'UB',
  unidade: 'Centro',
  cidade: 'Natal',
  frase: 'Bora pro box.',
  corPrincipal: '#C6F432',
  tema: 'escuro',
  cantos: 'retos',
};

/** Marca no formato da Box Prata (docs/marcas/box-prata/academia.boxprata.json). */
const boxPrata: Marca = {
  ...simples,
  nome: 'Box Prata',
  nomeCurto: 'Box Prata',
  sigla: 'BP',
  frase: 'SUPERE SEUS LIMITES',
  corPrincipal: '#E01B24',
  corSecundaria: '#C7CCD3',
  cantos: 'suaves',
  logos: {
    oficial: '/marcas/boxprata/logos/logo-oficial-transparente-800.webp',
    horizontal: '/marcas/boxprata/logos/horizontal-oficial-900.webp',
    simbolo: '/marcas/boxprata/logos/simbolo-oficial-600.webp',
  },
  camadasAsas: camadas('/marcas/boxprata/animacao/fenix'),
  camadasSimbolo: camadas('/marcas/boxprata/animacao/simbolo'),
  texturas: [
    { id: 'fogo', nome: 'Fogo', url: '/marcas/boxprata/texturas/fogo.webp', padrao: true },
    {
      id: 'pedra-vulcanica',
      nome: 'Pedra vulcânica',
      url: '/marcas/boxprata/texturas/pedra-vulcanica.webp',
      padrao: true,
    },
  ],
  abertura: {
    fundo: { tipo: 'textura', textura: 'pedra-vulcanica' },
    logo: { tipo: 'oficial' },
    animacao: 'nenhuma',
    mostrarNome: false,
    velocidade: 'normal',
    animacaoDoLogo: 'bater-asas',
    fogo: 'baixo',
    brasas: true,
  },
  entrada: { fundo: 'fogo', fogoEmMovimento: true, foto: null },
  transicao: { ...TRANSICAO_PADRAO, estilo: 'simbolo-voando' },
  carregando: 'simbolo',
};

const mensagens = (marca: unknown) => {
  const r = Marca.safeParse(marca);
  return r.success ? [] : r.error.issues.map((i) => i.message);
};

describe('Marca · campos do ADR 0023', () => {
  it('aceita a Box Prata completa e as marcas sem os campos novos', () => {
    expect(mensagens(boxPrata)).toEqual([]);
    expect(mensagens(simples)).toEqual([]);
  });

  it('usa os padrões quando a academia não configurou', () => {
    expect(entradaDaMarca(simples)).toEqual(ENTRADA_PADRAO);
    expect(transicaoDaMarca(simples)).toEqual(TRANSICAO_PADRAO);
    expect(carregandoDaMarca(simples)).toBe('padrao');
    expect(animacaoDoLogo(simples)).toBe('acender');
    expect(carregandoDaMarca(boxPrata)).toBe('simbolo');
    expect(animacaoDoLogo(boxPrata)).toBe('bater-asas');
  });

  it('recusa bater asas sem as camadas da logo', () => {
    const { camadasAsas: _, ...semCamadas } = boxPrata;
    expect(mensagens(semCamadas)).toContain('Bater asas precisa das camadas da logo.');
    expect(animacaoDoLogo(semCamadas)).toBe('acender');
  });

  it('recusa símbolo voando e carregando com símbolo sem as camadas do símbolo', () => {
    const { camadasSimbolo: _, ...semSimbolo } = boxPrata;
    expect(mensagens(semSimbolo)).toEqual([
      'O símbolo voando precisa das camadas do símbolo.',
      'O carregando com o símbolo precisa das camadas do símbolo.',
    ]);
    expect(carregandoDaMarca(semSimbolo)).toBe('padrao');
  });

  it('recusa logo oficial sem logos, textura que não existe e foto sem arquivo', () => {
    const { logos: _, ...semLogos } = boxPrata;
    expect(mensagens(semLogos)).toContain('Envie a logo oficial antes.');
    expect(
      mensagens({
        ...boxPrata,
        abertura: { ...boxPrata.abertura, fundo: { tipo: 'textura', textura: 'gelo' } },
      }),
    ).toContain('Essa textura não está na marca.');
    expect(mensagens({ ...boxPrata, entrada: { ...boxPrata.entrada, fundo: 'foto' } })).toContain(
      'Envie a foto do box.',
    );
    expect(
      mensagens({ ...boxPrata, transicao: { ...boxPrata.transicao, estilo: 'foto' } }),
    ).toContain('Envie a foto do box.');
  });

  it('recusa frase acima de 32 caracteres e arquivo com endereço solto', () => {
    expect(mensagens({ ...simples, frase: 'X'.repeat(33) }).length).toBe(1);
    expect(
      mensagens({ ...boxPrata, logos: { ...boxPrata.logos, oficial: 'logo.webp' } }),
    ).toContain('endereço de arquivo inválido');
  });
});
