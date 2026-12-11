'use client';

import { useCallback, useEffect, useState } from 'react';
import { TelaDeAbertura } from '@burpay/ui';
import { useSessao } from '@/data/sessao/sessao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { useDoNavegador, useSemMovimento } from '@/lib/movimento';
import { chaveDaAbertura, propsDaAbertura, scriptDaAbertura } from './apresentacao';
import { BoasVindas } from './boas-vindas';

type Fase = 'abrindo' | 'boas-vindas' | 'saindo' | 'fim';

const SAIDA_MS = 360;

/**
 * Abertura do app (ADR 0022): a marca da academia com a animação escolhida no painel,
 * uma vez por vez que o app abre. Na primeira entrada do aluno, a abertura assenta e
 * vira a primeira tela do onboarding (como ser chamado e tema).
 */
export function AberturaDoApp() {
  const { academia } = useAcademiaAtual();
  const { data: sessao } = useSessao();
  const slug = academia.endereco.slug;
  const pendente = Boolean(sessao?.boasVindasPendente);
  const [estado, setFase] = useState<Fase>('abrindo');
  const props = propsDaAbertura(academia.marca, useSemMovimento());
  // Já vista nesta aba: sem boas-vindas pendentes, nem aparece; com elas, vai direto ao formulário.
  const vista = useDoNavegador(() => {
    try {
      return sessionStorage.getItem(chaveDaAbertura(slug)) !== null;
    } catch {
      return false;
    }
  }, false);
  const fase: Fase = estado === 'abrindo' && vista ? (pendente ? 'boas-vindas' : 'fim') : estado;

  const sair = useCallback(() => {
    try {
      sessionStorage.setItem(chaveDaAbertura(slug), '1');
    } catch {
      // Sem sessionStorage (modo privado antigo): a abertura volta na próxima recarga.
    }
    setFase('saindo');
  }, [slug]);

  // Fim da animação: segue para as boas-vindas ou some.
  useEffect(() => {
    if (fase !== 'abrindo') return;
    const t = setTimeout(() => (pendente ? setFase('boas-vindas') : sair()), props.duracaoMs);
    return () => clearTimeout(t);
  }, [fase, pendente, props.duracaoMs, sair]);

  useEffect(() => {
    if (fase !== 'saindo') return;
    const t = setTimeout(() => setFase('fim'), SAIDA_MS);
    return () => clearTimeout(t);
  }, [fase]);

  // A página de trás não rola enquanto a abertura está na frente.
  useEffect(() => {
    if (fase === 'fim') return;
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = antes;
    };
  }, [fase]);

  if (fase === 'fim') return null;
  const boasVindas = fase === 'boas-vindas' || (fase === 'saindo' && pendente);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: scriptDaAbertura(slug) }} />
      <div
        data-abertura=""
        data-boas-vindas={pendente ? '' : undefined}
        role={boasVindas ? 'dialog' : undefined}
        aria-modal={boasVindas ? true : undefined}
        aria-labelledby={boasVindas ? 'titulo-boas-vindas' : undefined}
        className="fixed inset-0 z-[70] flex flex-col transition-opacity duration-300 ease-saida data-[saindo]:pointer-events-none data-[saindo]:opacity-0 motion-reduce:transition-none"
        data-saindo={fase === 'saindo' ? '' : undefined}
      >
        {fase === 'abrindo' ? (
          <>
            <p role="status" className="sr-only">
              Abrindo o app da {academia.marca.nome}
            </p>
            {/* Toque em qualquer lugar pula a espera. */}
            <button
              type="button"
              aria-label="Pular abertura"
              onClick={() => (pendente ? setFase('boas-vindas') : sair())}
              className="absolute inset-0 z-10 cursor-pointer border-0 bg-transparent p-0"
            />
          </>
        ) : null}
        <TelaDeAbertura {...props} assentada={boasVindas} className="flex-1">
          {boasVindas && sessao ? <BoasVindas sessao={sessao} aoConcluir={sair} /> : null}
        </TelaDeAbertura>
      </div>
    </>
  );
}
