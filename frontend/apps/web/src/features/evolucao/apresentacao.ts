import type { Academia, Conquista, NivelDeConquista, Recorde } from '@burpay/contracts';
import { CATALOGO_DE_CONQUISTAS } from '@burpay/contracts/regras';
import { formatarKg, formatarTempo } from '@burpay/ui/formatos';

export const NOME_DA_ANILHA: Record<NivelDeConquista, string> = {
  verde: 'ANILHA VERDE',
  amarelo: 'ANILHA AMARELA',
  azul: 'ANILHA AZUL',
  vermelho: 'ANILHA VERMELHA',
};

const COR: Record<NivelDeConquista, string> = {
  verde: 'verde',
  amarelo: 'amarela',
  azul: 'azul',
  vermelho: 'vermelha',
};

/** Classe da anilha (cor da plataforma, não muda por academia). */
export const CLASSE_DA_ANILHA: Record<NivelDeConquista, string> = {
  verde: 'border-plate-green',
  amarelo: 'border-plate-yellow',
  azul: 'border-plate-blue',
  vermelho: 'border-plate-red',
};

/** Título grande da conquista: "50 AULAS NA USINA". */
export function tituloDaConquista(c: Conquista, academia: Academia): string {
  const casa = academia.marca.nomeCurto.toUpperCase();
  switch (c.grupo) {
    case 'aulas':
      return `${c.marco} AULAS NA ${casa}`;
    case 'sequencia':
      return `${c.marco} SEMANAS DE META`;
    case 'casa':
      return c.id === 'casa-12' ? `1 ANO DE ${casa}` : `${c.marco} ${c.unidade} DE ${casa}`;
    case 'treino':
      return c.id === 'pr-1' ? 'PRIMEIRO PR' : '10 RECORDES';
    case 'rotina':
      return 'MADRUGADOR';
    case 'comunidade':
      return 'PRIMEIRO EVENTO';
  }
}

/** Frase da conquista: o que significa e qual é a próxima anilha do grupo. */
export function textoDaConquista(c: Conquista): string {
  const falta = c.progresso.alvo - c.progresso.atual;
  if (!c.desbloqueada) {
    return `Faltam ${falta} ${c.grupo === 'casa' ? (falta === 1 ? 'mês' : 'meses') : c.unidade.toLowerCase()} para esta anilha.`;
  }
  const doGrupo = CATALOGO_DE_CONQUISTAS.filter((x) => x.grupo === c.grupo);
  const proxima = doGrupo[doGrupo.findIndex((x) => x.id === c.id) + 1];
  const base: Record<Conquista['grupo'], string> = {
    aulas: 'Presença conta mais que intensidade.',
    sequencia: 'Semana após semana batendo a meta. Feriado não quebra a sequência.',
    casa: 'Tempo de casa é constância.',
    treino: 'Marca nova registrada. Continue anotando.',
    rotina: 'Dez aulas antes das 7h. O dia já começa ganho.',
    comunidade: 'Treinar junto é outra coisa.',
  };
  if (!proxima) return `${base[c.grupo]} Você chegou ao topo deste grupo.`;
  return `${base[c.grupo]} A próxima anilha é a ${COR[proxima.nivel]}, com ${proxima.rotulo.toLowerCase()}.`;
}

/** Valor do recorde como a lista mostra. */
export function valorDoRecorde(r: Pick<Recorde, 'unidade' | 'valor'>): string {
  if (r.unidade === 'kg') return formatarKg(r.valor);
  if (r.unidade === 'tempo') return formatarTempo(r.valor);
  if (r.unidade === 'rounds') return `${r.valor} rounds`;
  return `${r.valor} reps`;
}

/** Quanto melhorou: "+5 kg", "−48 s", "+4"; sem anterior, "primeiro". */
export function evolucaoDoRecorde(r: Recorde): string {
  if (r.anterior === null) return 'primeiro';
  const d = r.valor - r.anterior;
  if (r.unidade === 'tempo') return `−${Math.abs(d)} s`;
  if (r.unidade === 'kg') return `+${formatarKg(d)}`;
  return `+${d}`;
}
