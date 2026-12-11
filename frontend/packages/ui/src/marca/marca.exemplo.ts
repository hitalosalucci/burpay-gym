import type { CamadasAsas, Marca } from '@burpay/contracts';

const A = '/marcas/boxprata';

/** Três camadas do mesmo tamanho, recortadas da logo oficial (`<prefixo>-<camada>-<px>.webp`). */
const camadas = (
  prefixo: string,
  px: number,
  proporcao: CamadasAsas['proporcao'],
  pivoAsaEsquerda: CamadasAsas['pivoAsaEsquerda'],
  pivoAsaDireita: CamadasAsas['pivoAsaDireita'],
): CamadasAsas => ({
  asaEsquerda: `${A}/animacao/${prefixo}-asa-esquerda-${px}.webp`,
  asaDireita: `${A}/animacao/${prefixo}-asa-direita-${px}.webp`,
  corpo: `${A}/animacao/${prefixo}-corpo-${px}.webp`,
  proporcao,
  pivoAsaEsquerda,
  pivoAsaDireita,
});

/** Marca da Box Prata para o catálogo e os testes do pacote (cópia dos dados simulados). */
export const MARCA_BOX_PRATA: Marca = {
  nome: 'Box Prata',
  nomeCurto: 'Box Prata',
  sigla: 'BP',
  unidade: 'Centro',
  cidade: 'Jerônimo Monteiro',
  frase: 'SUPERE SEUS LIMITES',
  corPrincipal: '#E01B24',
  corSecundaria: '#C7CCD3',
  tema: 'escuro',
  cantos: 'suaves',
  logos: {
    oficial: `${A}/logos/logo-oficial-transparente-800.webp`,
    horizontal: `${A}/logos/horizontal-oficial-900.webp`,
    simbolo: `${A}/logos/simbolo-oficial-600.webp`,
    prata: `${A}/logos/logo-oficial-prata-800.webp`,
    vermelha: `${A}/logos/logo-oficial-vermelha-800.webp`,
    fundoClaro: `${A}/logos/logo-oficial-escura-800.webp`,
  },
  camadasAsas: camadas(
    'fenix-oficial',
    800,
    { largura: 1487, altura: 996 },
    { x: '43.58%', y: '44.98%' },
    { x: '55.95%', y: '44.98%' },
  ),
  camadasSimbolo: camadas(
    'simbolo',
    600,
    { largura: 1400, altura: 600 },
    { x: '43.43%', y: '74.67%' },
    { x: '56.57%', y: '74.67%' },
  ),
  texturas: [
    { id: 'fogo', nome: 'Fogo', url: `${A}/texturas/fogo.webp`, padrao: true },
    {
      id: 'pedra-vulcanica',
      nome: 'Pedra vulcânica',
      url: `${A}/texturas/pedra-vulcanica.webp`,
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
  transicao: {
    momentos: { depoisDeEntrar: true, depoisDoCheckin: true, aoSalvarResultado: false },
    estilo: 'simbolo-voando',
    foto: null,
  },
  carregando: 'simbolo',
  icones: {
    favicon: `${A}/icones/favicon.ico`,
    favicon32: `${A}/icones/favicon-32.png`,
    png192: `${A}/icones/icone-192.png`,
    png512: `${A}/icones/icone-512.png`,
    maskable512: `${A}/icones/icone-maskable-512.png`,
    apple180: `${A}/icones/apple-touch-icon-180.png`,
  },
};

/** A mesma marca sem camadas: as animações caem em acender e no carregando padrão. */
export const MARCA_SEM_CAMADAS: Marca = {
  ...MARCA_BOX_PRATA,
  camadasAsas: undefined,
  camadasSimbolo: undefined,
  carregando: 'padrao',
  abertura: MARCA_BOX_PRATA.abertura && {
    ...MARCA_BOX_PRATA.abertura,
    animacaoDoLogo: 'acender',
  },
  transicao: MARCA_BOX_PRATA.transicao && { ...MARCA_BOX_PRATA.transicao, estilo: 'so-texto' },
};
