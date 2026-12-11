import type { RegrasAgenda } from '../academia';
import type { EstadoAulaParaAluno } from '../aula';
import type { StatusCheckin } from '../checkin';
import { janelaDeCheckin, situacaoDaJanela } from './abertura';

/**
 * Estado da aula para o aluno logado, na ordem que o protótipo da agenda usa:
 * cancelada → começou (treinou ou encerrada) → check-in feito → na fila → lotada →
 * ainda não abriu → check-in fechado → aberta.
 */
export function estadoDaAulaParaAluno(entrada: {
  aula: { inicio: string; capacidade: number | null; ocupadas: number; cancelada: boolean };
  regras: Pick<RegrasAgenda, 'abertura' | 'fechaAntesMin' | 'presenca'>;
  agora: Date;
  meuCheckin: StatusCheckin | null;
  naFila: boolean;
}): { estado: EstadoAulaParaAluno; abreEm: Date | null; fechaEm: Date } {
  const { aula, regras, agora, meuCheckin, naFila } = entrada;
  const janela = janelaDeCheckin(aula, regras);
  const situacao = situacaoDaJanela(janela, agora);
  const resultado = (estado: EstadoAulaParaAluno) => ({
    estado,
    abreEm: situacao === 'antes' ? janela.abre : null,
    fechaEm: janela.fecha,
  });
  if (aula.cancelada) return resultado('cancelada');
  if (agora.getTime() >= Date.parse(aula.inicio)) {
    const treinou =
      meuCheckin === 'presente' || (meuCheckin === 'feito' && regras.presenca === 'checkin');
    return resultado(treinou ? 'treinou' : 'encerrada');
  }
  if (meuCheckin === 'feito' || meuCheckin === 'presente') return resultado('checkin_feito');
  if (naFila) return resultado('na_fila');
  if (aula.capacidade !== null && aula.ocupadas >= aula.capacidade) return resultado('lotada');
  if (situacao === 'antes') return resultado('abre_depois');
  if (situacao === 'fechada') return resultado('fechada');
  return resultado('aberta');
}
