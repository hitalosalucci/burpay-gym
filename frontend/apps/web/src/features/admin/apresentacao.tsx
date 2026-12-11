'use client';

import type {
  AcademiaNaPlataforma,
  FaixaDaPlataforma,
  MercadoPagoDaAcademia,
  SituacaoNaPlataforma,
  TipoAcademia,
} from '@burpay/contracts';
import { alertaDaAcademia } from '@burpay/contracts/regras';
import { calcularMarca } from '@burpay/tokens';
import { BrandMark, StatusChip, type TomDeSituacao } from '@burpay/ui';
import { Alerta, CheckCirculo, Info, MenosCirculo, Relogio } from '@burpay/ui/icones';

export const ROTULO_DO_TIPO: Record<TipoAcademia, string> = {
  box: 'Box',
  academia: 'Academia',
  estudio: 'Estúdio',
};

export const TEXTO_DO_TIPO: Record<TipoAcademia, string> = {
  box: 'Aulas em grupo, WOD do dia, ranking',
  academia: 'Musculação com ficha e aulas coletivas',
  estudio: 'Turmas pequenas, agenda fechada',
};

/** Preço e limites das faixas seguem em aberto no PRD: a tela mostra colchetes. */
export const rotuloDaFaixa = (f: FaixaDaPlataforma) => `Faixa ${f}`;

export const ROTULO_DO_MP: Record<MercadoPagoDaAcademia, string> = {
  conectado: 'Conectado',
  pendente: 'Falta conectar',
  manual: 'Só baixa manual',
};

const SITUACAO: Record<SituacaoNaPlataforma, { texto: string; tom: TomDeSituacao }> = {
  implantacao: { texto: 'Em implantação', tom: 'info' },
  teste: { texto: 'Em teste', tom: 'info' },
  ativa: { texto: 'Ativa', tom: 'sucesso' },
  suspensa: { texto: 'Suspensa', tom: 'bloqueio' },
  cancelada: { texto: 'Cancelada', tom: 'neutro' },
};

/** Situação da academia, com o alerta mais grave no lugar quando houver (nunca só por cor). */
export function SituacaoDaAcademia({ a }: { a: AcademiaNaPlataforma }) {
  const alerta = alertaDaAcademia(a);
  if (alerta === 'fatura-atrasada')
    return (
      <StatusChip tom="perigo" icone={<Alerta tamanho={14} />}>
        Fatura atrasada · {a.diasDeAtraso} {a.diasDeAtraso === 1 ? 'dia' : 'dias'}
      </StatusChip>
    );
  if (alerta === 'uso-caindo')
    return (
      <StatusChip tom="atencao" icone={<Alerta tamanho={14} />}>
        Uso caindo
      </StatusChip>
    );
  const s = SITUACAO[a.situacao];
  const icone =
    a.situacao === 'ativa' ? (
      <CheckCirculo tamanho={14} />
    ) : a.situacao === 'suspensa' || a.situacao === 'cancelada' ? (
      <MenosCirculo tamanho={14} />
    ) : a.situacao === 'teste' ? (
      <Relogio tamanho={14} />
    ) : (
      <Info tamanho={14} />
    );
  return (
    <StatusChip tom={s.tom} icone={icone}>
      {s.texto}
    </StatusChip>
  );
}

/** Sigla na cor da academia (a marca dela, não a da plataforma). */
export function SiglaDaAcademia({
  a,
  tamanho,
}: {
  a: AcademiaNaPlataforma;
  tamanho?: 'pequeno' | 'medio';
}) {
  const variaveis = calcularMarca({
    corPrincipal: a.corPrincipal,
    tema: 'escuro',
    cantos: 'retos',
  }).variaveis;
  return <BrandMark sigla={a.sigla} tamanho={tamanho} variaveis={variaveis} />;
}

/** Barrinhas de check-ins das 8 últimas semanas, com o texto para leitor de tela. */
export function Tendencia({ semanas }: { semanas: readonly number[] }) {
  const maior = Math.max(1, ...semanas);
  return (
    <span
      role="img"
      aria-label={`Check-ins por semana: ${semanas.join(', ')}`}
      className="flex h-6 items-end gap-[3px]"
    >
      {semanas.map((v, i) => (
        <span
          key={i}
          aria-hidden
          className={
            i === semanas.length - 1 ? 'w-[6px] bg-accent' : 'w-[6px] bg-text-muted opacity-60'
          }
          style={{ height: `${Math.max(2, Math.round((v / maior) * 24))}px` }}
        />
      ))}
    </span>
  );
}

export const milhar = (n: number) => new Intl.NumberFormat('pt-BR').format(n);
