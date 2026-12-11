'use client';

import type { CorAvatar } from '@burpay/contracts';
import { Avatar } from '../avatar';
import { cn } from '../cn';

export interface PessoaNaAula {
  id: string;
  nome: string;
  iniciais: string;
  cor: CorAvatar;
  foto?: string;
}

export interface AvatarStackProps {
  pessoas: readonly PessoaNaAula[];
  /** Total de quem vai (pode ser maior que a lista: quem não quer aparecer conta só no número). */
  total: number;
  /** Rostos visíveis: 3 no card, 5 no detalhe. */
  maximo?: number;
  /** Aula passada: "foram" em vez de "vão". */
  passada?: boolean;
  /** Lado de cada rosto em px. */
  tamanho?: number;
  /** Mostra o texto ao lado ("+7 vão"). */
  comResumo?: boolean;
  className?: string;
}

/** Texto do resumo: "+7 vão", "vão", "+2 foram". */
export function resumoDeQuemVai(total: number, visiveis: number, passada = false) {
  const verbo = passada ? 'foram' : 'vão';
  const resto = total - visiveis;
  return resto > 0 ? `+${resto} ${verbo}` : verbo;
}

/**
 * Rostos de quem vai na aula, sobrepostos, com o resumo ao lado. O anel de 2 px na cor do fundo
 * separa um rosto do outro: o contêiner define `--anel` (padrão `surface`).
 */
export function AvatarStack({
  pessoas,
  total,
  maximo = 3,
  passada = false,
  tamanho = 22,
  comResumo = true,
  className,
}: AvatarStackProps) {
  const visiveis = pessoas.slice(0, maximo);
  const verbo = passada ? 'foram' : 'vão';
  return (
    <span className={cn('flex items-center gap-2', className)}>
      <span className="flex pl-1" aria-hidden>
        {visiveis.map((p) => (
          <Avatar
            key={p.id}
            nome={p.nome}
            iniciais={p.iniciais}
            cor={p.cor}
            foto={p.foto}
            tamanho={tamanho}
            anel
            className="-ml-1.5 first:ml-0"
          />
        ))}
      </span>
      {comResumo ? (
        <span className="text-[12px] text-text-muted">
          <span aria-hidden>{resumoDeQuemVai(total, visiveis.length, passada)}</span>
          <span className="sr-only">{`${total} ${verbo}`}</span>
        </span>
      ) : (
        <span className="sr-only">{`${total} ${verbo}`}</span>
      )}
    </span>
  );
}
