'use client';

import { onlineManager } from '@tanstack/react-query';
import { useSyncExternalStore } from 'react';

/** true quando o app está sem conexão (navegador ou falha simulada). */
export function useSemInternet(): boolean {
  const online = useSyncExternalStore(
    (avisar) => onlineManager.subscribe(avisar),
    () => onlineManager.isOnline(),
    () => true,
  );
  return !online;
}
