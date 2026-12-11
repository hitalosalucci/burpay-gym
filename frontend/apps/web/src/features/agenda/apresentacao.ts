import type { Academia, AulaParaAluno, Participante, SemanaDoAluno } from '@burpay/contracts';
import type { DiaDaSemana, EstadoDaAula, PessoaNaAula, PessoaPresente } from '@burpay/ui';
import { formatarHora, plural, rotuloDoDia } from '@burpay/ui/formatos';

/** "Coach Bia" no box, "Prof. Léo" na academia. */
export function nomeDoCoach(academia: Academia, apelido: string): string {
  return `${academia.tipo === 'box' ? 'Coach' : 'Prof.'} ${apelido}`;
}

export function modalidadeDa(academia: Academia, aula: Pick<AulaParaAluno, 'modalidadeId'>) {
  return (
    academia.modalidades.find((m) => m.id === aula.modalidadeId) ?? {
      id: aula.modalidadeId,
      nome: 'Aula',
      cor: 'accent' as const,
    }
  );
}

export function minutosDa(aula: Pick<AulaParaAluno, 'inicio' | 'fim'>): number {
  return Math.round((Date.parse(aula.fim) - Date.parse(aula.inicio)) / 60000);
}

/** Vagas livres; null quando a aula não tem limite. */
export function vagasLivres(aula: Pick<AulaParaAluno, 'capacidade' | 'ocupadas'>): number | null {
  return aula.capacidade === null ? null : Math.max(0, aula.capacidade - aula.ocupadas);
}

export function textoDeVagas(aula: AulaParaAluno): string {
  const livres = vagasLivres(aula);
  if (livres === null) return 'Vagas livres';
  if (livres === 0) return aula.naFila ? `Lotada · ${aula.naFila} na fila` : 'Lotada';
  return plural(livres, 'vaga', 'vagas');
}

/** Estado do card (Design System) a partir do estado da aula para o aluno. */
export function estadoDoCard(aula: AulaParaAluno): EstadoDaAula {
  switch (aula.estado) {
    case 'checkin_feito':
      return 'feito';
    case 'na_fila':
      return 'fila';
    case 'abre_depois':
      return 'abre';
    case 'treinou':
      return 'treinou';
    case 'lotada':
      return 'lotada';
    case 'encerrada':
    case 'fechada':
    case 'cancelada':
      return 'encerrada';
    default:
      return 'aberta';
  }
}

/** Rótulo do estado no card, quando o padrão não basta. */
export function rotuloDoEstado(aula: AulaParaAluno, agora: Date): string | undefined {
  if (aula.estado === 'na_fila' && aula.posicaoNaFila) return `${aula.posicaoNaFila}º na fila`;
  if (aula.estado === 'abre_depois' && aula.abreEm) {
    return `Abre ${rotuloDoDia(aula.abreEm, agora)} ${formatarHora(aula.abreEm)}`;
  }
  if (aula.estado === 'fechada') return 'Check-in fechado';
  if (aula.estado === 'cancelada') return 'Cancelada';
  return undefined;
}

export function pessoaNaAula(p: Participante): PessoaNaAula {
  return { id: p.id, nome: p.nome, iniciais: p.iniciais, cor: p.corAvatar, foto: p.foto };
}

export function pessoaPresente(p: Participante): PessoaPresente {
  return { ...pessoaNaAula(p), voce: p.voce, primeiraAula: p.primeiraAula };
}

const SEMANA = ['SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB', 'DOM'];

/** Semana do aluno no formato da faixa de 7 dias. */
export function diasDaFaixa(semana: SemanaDoAluno): DiaDaSemana[] {
  return semana.dias.map((d, i) => ({
    rotulo: d.estado === 'hoje' ? 'HOJE' : (SEMANA[i] ?? ''),
    estado: d.estado === 'reservado' ? 'feito' : d.estado,
  }));
}

/** Frase do selo da semana. */
export function fraseDaSemana(semana: SemanaDoAluno): string {
  if (semana.faltam === 0) return 'Meta da semana batida.';
  return `Falta${semana.faltam > 1 ? 'm' : ''} ${plural(semana.faltam, 'treino', 'treinos')}.`;
}
