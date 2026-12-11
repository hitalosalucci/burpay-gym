import type { CategoriaAviso } from '@burpay/contracts';
import { Cartao, Estrela, Halter, Info, Megafone, Relogio, type Icone } from '../icones';

/** Cor do quadrado e ícone de cada categoria de aviso (tokens `notice-*`, da plataforma). */
export const CATEGORIAS_DE_AVISO: Record<
  CategoriaAviso,
  { rotulo: string; fundo: string; icone: Icone }
> = {
  geral: { rotulo: 'Geral', fundo: 'bg-notice-general', icone: Megafone },
  aula: { rotulo: 'Aula', fundo: 'bg-notice-class', icone: Relogio },
  evento: { rotulo: 'Evento', fundo: 'bg-notice-event', icone: Estrela },
  pagamento: { rotulo: 'Pagamento', fundo: 'bg-notice-payment', icone: Cartao },
  treino: { rotulo: 'Treino', fundo: 'bg-notice-workout', icone: Halter },
  lembrete: { rotulo: 'Lembrete', fundo: 'bg-notice-reminder', icone: Info },
};
