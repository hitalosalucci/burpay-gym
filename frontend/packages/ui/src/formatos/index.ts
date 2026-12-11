/**
 * Formatos de exibição (pt-BR). Datas no fuso da academia (padrão America/Sao_Paulo), dinheiro em
 * centavos. Nada aqui lê o relógio: quem precisa de "hoje" recebe `agora` de quem chama (ADR 0018).
 */
import { TZDate } from '@date-fns/tz';
import { differenceInCalendarDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { FUSO_PADRAO } from '@burpay/contracts';

type Momento = string | Date;

const SEMANA_CURTA = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'] as const;
const SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'] as const;

const noFuso = (m: Momento, fuso: string) => new TZDate(new Date(m).getTime(), fuso);

/** "18:00" */
export function formatarHora(m: Momento, fuso = FUSO_PADRAO): string {
  return format(noFuso(m, fuso), 'HH:mm');
}

/** "09/12" */
export function formatarData(m: Momento, fuso = FUSO_PADRAO): string {
  return format(noFuso(m, fuso), 'dd/MM');
}

/** "09/12/2026" */
export function formatarDataCompleta(m: Momento, fuso = FUSO_PADRAO): string {
  return format(noFuso(m, fuso), 'dd/MM/yyyy');
}

/** "QUA" (para o seletor de dias e a semana). */
export function formatarDiaCurto(m: Momento, fuso = FUSO_PADRAO): string {
  return SEMANA_CURTA[noFuso(m, fuso).getDay()]!;
}

/** "quarta" */
export function formatarDiaDaSemana(m: Momento, fuso = FUSO_PADRAO): string {
  return SEMANA[noFuso(m, fuso).getDay()]!;
}

/** "DEZEMBRO 2026" */
export function formatarMesAno(m: Momento, fuso = FUSO_PADRAO): string {
  return format(noFuso(m, fuso), 'MMMM yyyy', { locale: ptBR }).toUpperCase();
}

/** Dias de calendário entre `agora` e `m`, no fuso da academia (0 = hoje, 1 = amanhã, -1 = ontem). */
export function diasAte(m: Momento, agora: Momento, fuso = FUSO_PADRAO): number {
  return differenceInCalendarDays(noFuso(m, fuso), noFuso(agora, fuso));
}

/**
 * Rótulo curto e relativo do dia, em minúsculas, para frases: "hoje", "amanhã" ou "qui".
 * Ex.: "Abre amanhã 17:00".
 */
export function rotuloDoDia(m: Momento, agora: Momento, fuso = FUSO_PADRAO): string {
  const d = diasAte(m, agora, fuso);
  if (d === 0) return 'hoje';
  if (d === 1) return 'amanhã';
  if (d === -1) return 'ontem';
  return formatarDiaCurto(m, fuso).toLowerCase();
}

/** Título do dia na agenda: "HOJE, 09/12" ou "QUINTA, 10/12". */
export function tituloDoDia(m: Momento, agora: Momento, fuso = FUSO_PADRAO): string {
  const dia = diasAte(m, agora, fuso) === 0 ? 'HOJE' : formatarDiaDaSemana(m, fuso).toUpperCase();
  return `${dia}, ${formatarData(m, fuso)}`;
}

const REAIS = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** Centavos → "R$ 189,90" (espaço sem quebra entre R$ e o número). */
export function formatarReais(centavos: number): string {
  return REAIS.format(centavos / 100);
}

/** Preço de vitrine: sem centavos quando é redondo ("R$ 289", "R$ 189,90"). */
export function formatarPreco(centavos: number): string {
  return centavos % 100 === 0
    ? REAIS.format(centavos / 100).replace(/,00$/, '')
    : formatarReais(centavos);
}

/** "11987654321" → "(11) 98765-4321". Devolve o texto como veio se não tiver 10 ou 11 dígitos. */
export function formatarCelular(digitos: string): string {
  const d = digitos.replace(/\D/g, '');
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return digitos;
}

/** "45 min", "60 min", "1h30", "2h". */
export function formatarDuracao(minutos: number): string {
  if (minutos <= 60) return `${minutos} min`;
  const h = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto ? `${h}h${String(resto).padStart(2, '0')}` : `${h}h`;
}

/** Número antes da palavra: plural(1, 'vaga', 'vagas') → "1 vaga". */
export function plural(n: number, singular: string, pluralDe: string): string {
  return `${n} ${n === 1 ? singular : pluralDe}`;
}

/** 4 → "4º" */
export function ordinal(n: number): string {
  return `${n}º`;
}

/** "Marina Alves" → "Marina A." (como aparece na lista de quem vai). */
export function nomeCurto(nome: string): string {
  const partes = nome.trim().split(/\s+/);
  if (partes.length < 2) return partes[0] ?? '';
  return `${partes[0]} ${partes[partes.length - 1]!.charAt(0)}.`;
}

/** "Marina Alves" → "MA" */
export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  const primeira = partes[0]?.charAt(0) ?? '';
  const ultima = partes.length > 1 ? partes[partes.length - 1]!.charAt(0) : '';
  return (primeira + ultima).toUpperCase();
}

/** "7:42" a partir de segundos; com `zeros`, "07:42". */
export function formatarTempo(segundos: number, zeros = false): string {
  const m = Math.floor(segundos / 60);
  const s = String(Math.round(segundos % 60)).padStart(2, '0');
  return `${zeros ? String(m).padStart(2, '0') : m}:${s}`;
}

/** "57,5 kg", "125 kg". */
export function formatarKg(kg: number): string {
  return `${String(Math.round(kg * 10) / 10).replace('.', ',')} kg`;
}

/** "março de 2026" */
export function formatarMesPorExtenso(m: Momento, fuso = FUSO_PADRAO): string {
  return format(noFuso(m, fuso), "MMMM 'de' yyyy", { locale: ptBR });
}

/**
 * Há quanto tempo, curto, como a central de avisos mostra: "agora", "15 min", "2 h", "ontem",
 * o dia da semana nesta semana ("seg") e a data antes disso ("02/12").
 */
export function formatarHaQuanto(m: Momento, agora: Momento, fuso = FUSO_PADRAO): string {
  const ms = new Date(agora).getTime() - new Date(m).getTime();
  const dias = -diasAte(m, agora, fuso);
  if (dias <= 0) {
    if (ms < 60_000) return 'agora';
    if (ms < 3_600_000) return `${Math.floor(ms / 60_000)} min`;
    return `${Math.floor(ms / 3_600_000)} h`;
  }
  if (dias === 1) return 'ontem';
  if (dias < 7) return format(noFuso(m, fuso), 'EEEE', { locale: ptBR }).slice(0, 3);
  return formatarData(m, fuso);
}
