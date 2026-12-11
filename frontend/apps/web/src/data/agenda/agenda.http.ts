import type { AgendaService } from './agenda.service';

const naoImplementado = () => {
  throw new Error('AgendaService HTTP chega na fase 2 (backend).');
};

export const agendaHttp: AgendaService = {
  dias: naoImplementado,
  aula: naoImplementado,
  mes: naoImplementado,
  semana: naoImplementado,
  fazerCheckin: naoImplementado,
  cancelarCheckin: naoImplementado,
  entrarNaFila: naoImplementado,
  sairDaFila: naoImplementado,
  avisarAoAbrir: naoImplementado,
  confirmarPresenca: naoImplementado,
};
