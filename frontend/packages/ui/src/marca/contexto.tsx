'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { carregandoDaMarca, type Marca } from '@burpay/contracts';

interface ValorDoContexto {
  marca: Marca | null;
  ativo: string | null;
  pedir: (id: string) => void;
  soltar: (id: string) => void;
}

const Contexto = createContext<ValorDoContexto>({
  marca: null,
  ativo: null,
  pedir: () => {},
  soltar: () => {},
});

/**
 * Marca da academia para os carregandos (ADR 0023). O app põe no layout da academia; o
 * `Carregando` da plataforma mostra o símbolo batendo asas no primeiro que aparecer na tela.
 */
export function ProvedorDaMarca({ marca, children }: { marca: Marca | null; children: ReactNode }) {
  const [ativo, setAtivo] = useState<string | null>(null);
  const pedir = useCallback((id: string) => setAtivo((a) => a ?? id), []);
  const soltar = useCallback((id: string) => setAtivo((a) => (a === id ? null : a)), []);
  const valor = useMemo(() => ({ marca, ativo, pedir, soltar }), [marca, ativo, pedir, soltar]);
  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

/** Marca do símbolo para este carregando, ou `null` (outro já mostra, ou a academia não usa). */
export function useSimboloDoCarregando(): Marca | null {
  const { marca, ativo, pedir, soltar } = useContext(Contexto);
  const id = useId();
  const usa = marca !== null && carregandoDaMarca(marca) === 'simbolo';
  useEffect(() => {
    if (!usa) return;
    pedir(id);
    return () => soltar(id);
  }, [usa, id, pedir, soltar]);
  return usa && ativo === id ? marca : null;
}
