import type { Academia, CamadasAsas, Usuario } from '@burpay/contracts';

/** Arquivos da marca em frontend/apps/web/public/marcas/boxprata (ADR 0023). */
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

/**
 * Box Prata (Jerônimo Monteiro, ES): dona e coach Yasmin Prata. Identidade, movimento e dados
 * em docs/marcas/box-prata/. Preços, telefones e pessoas além da Yasmin são fictícios.
 */
export const academia: Academia = {
  id: 'ac-boxprata',
  tipo: 'box',
  endereco: { slug: 'boxprata', codigo: 'PRATA', modo: 'subdominio' },
  marca: {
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
  },
  regras: {
    abertura: '24h',
    quemVai: 'fotos',
    fechaAntesMin: 10,
    cancelarSemFaltaMin: 120,
    promoverFilaAteMin: 10,
    presenca: 'checkin',
    fila: true,
    avulsaPix: true,
    confirmacaoVespera: { ativa: false, horarios: [], aviso: '20:00', prazo: '22:00' },
    precoAvulsaCentavos: 4000,
    ranking: true,
    conquistas: true,
    bloqueioAtrasoDias: 5,
    metaMinimaSemanal: 2,
    prazoChamadaHoras: 2,
    diasVisiveis: 7,
    aulasPorDia: 1,
  },
  modalidades: [
    { id: 'crossfit', nome: 'CrossFit', cor: 'accent' },
    { id: 'mobilidade', nome: 'Mobilidade', cor: 'secondary' },
    { id: 'openbox', nome: 'Open box', cor: 'secondary' },
  ],
  liberacoes: {
    professor: { liberar: ['checkin:encaixar'], bloquear: [] },
  },
  fechamentos: [
    { data: '2026-12-25', motivo: 'Natal' },
    { data: '2027-01-01', motivo: 'Ano-novo' },
  ],
  contato: {
    endereco: 'Centro · Jerônimo Monteiro, ES',
    whatsapp: '28999000001',
    instagram: '@boxprata',
  },
};

export const pessoas: Usuario[] = [
  {
    id: 'bp-marina',
    academiaId: 'ac-boxprata',
    nome: 'Marina Alves',
    apelido: 'Marina',
    iniciais: 'MA',
    email: 'marina.alves@email.com',
    celular: '28999123456',
    perfis: ['aluno'],
    corAvatar: 2,
  },
  {
    id: 'bp-pedro',
    academiaId: 'ac-boxprata',
    nome: 'Pedro Gava',
    apelido: 'Pedro',
    iniciais: 'PG',
    email: 'pedro.gava@email.com',
    celular: '28999234567',
    perfis: ['aluno'],
    corAvatar: 5,
  },
  {
    id: 'bp-lais',
    academiaId: 'ac-boxprata',
    nome: 'Laís Moreira',
    apelido: 'Laís',
    iniciais: 'LM',
    email: 'lais@boxprata.com.br',
    celular: '28999000003',
    perfis: ['recepcao'],
    corAvatar: 4,
  },
  {
    id: 'bp-yasmin',
    academiaId: 'ac-boxprata',
    nome: 'Yasmin Prata',
    apelido: 'Coach Yasmin',
    iniciais: 'YP',
    email: 'yasmin@boxprata.com.br',
    celular: '28999000001',
    perfis: ['dono', 'professor'],
    corAvatar: 1,
  },
  {
    id: 'bp-caio',
    academiaId: 'ac-boxprata',
    nome: 'Caio Rezende',
    apelido: 'Coach Caio',
    iniciais: 'CR',
    email: 'caio@boxprata.com.br',
    celular: '28999000002',
    perfis: ['professor'],
    corAvatar: 3,
  },
];
