'use client';

import { useRefazerQuandoAcademiaMudar } from '@/data/academias/academias.hooks';

/** Refaz as consultas quando a academia muda no servidor (ajustes do painel). */
export function AcademiaViva() {
  useRefazerQuandoAcademiaMudar();
  return null;
}
