'use client';

import { Avatar as BaseAvatar } from '@base-ui/react/avatar';
import type { CorAvatar } from '@burpay/contracts';
import { cn } from '../cn';

const FUNDOS: Record<CorAvatar, string> = {
  1: 'bg-avatar-1',
  2: 'bg-avatar-2',
  3: 'bg-avatar-3',
  4: 'bg-avatar-4',
  5: 'bg-avatar-5',
  6: 'bg-avatar-6',
};

/** Cor do avatar a partir do id: a pessoa tem a mesma cor em toda tela. */
export function corDoAvatar(id: string): CorAvatar {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return ((h % 6) + 1) as CorAvatar;
}

export interface AvatarProps {
  /** Nome completo, para o texto alternativo da foto. */
  nome: string;
  iniciais: string;
  /** 1 a 6. Sem cor, usa o fundo neutro (lista da equipe). */
  cor?: CorAvatar;
  foto?: string;
  /** Lado em px. Padrão 36. */
  tamanho?: number;
  /** Anel na cor da marca ("Você" na lista). */
  destaque?: boolean;
  /** Anel na cor do fundo, para sobrepor rostos (AvatarStack). */
  anel?: boolean;
  className?: string;
}

/** Foto da pessoa ou, sem foto, iniciais em branco sobre a cor dela. */
export function Avatar({
  nome,
  iniciais,
  cor,
  foto,
  tamanho = 36,
  destaque,
  anel,
  className,
}: AvatarProps) {
  return (
    <BaseAvatar.Root
      className={cn(
        'inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold select-none',
        cor ? cn(FUNDOS[cor], 'text-on-avatar') : 'bg-surface-raised text-text',
        destaque && 'bg-accent text-on-accent outline-2 outline-offset-2 outline-accent',
        anel && 'border-2 border-solid border-(--anel,var(--surface))',
        className,
      )}
      style={{ width: tamanho, height: tamanho, fontSize: Math.max(8, Math.round(tamanho * 0.36)) }}
    >
      {foto ? <BaseAvatar.Image src={foto} alt={nome} className="size-full object-cover" /> : null}
      <BaseAvatar.Fallback aria-hidden={Boolean(foto) || undefined}>{iniciais}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  );
}
