'use client';

import { useRef, useState, useSyncExternalStore, type PointerEvent } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { clear as limparIndexedDb } from 'idb-keyval';
import { areaInicial, type Perfil } from '@burpay/contracts';
import { chamarRotaDeSessaoDev } from '@/data/http/dev';
import { useAcademiaOpcional, useSessaoInicial } from '@/lib/academia/contexto';
import {
  rotaDaAcademia,
  urlDaAcademia,
  urlDaPlataforma,
  urlDoAdmin,
} from '@/lib/endereco/endereco';
import {
  academiasDeExemplo,
  agora,
  avancarRelogio,
  gravarFalhas,
  lerFalhas,
  pessoasDaAcademia,
  zerarAjustes,
  zerarDadosSimulados,
  zerarRelogio,
  type Falhas,
} from './barra-dev.mock';

const HORA = 60 * 60 * 1000;
const formatoRelogio = new Intl.DateTimeFormat('pt-BR', {
  timeZone: 'America/Sao_Paulo',
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

const semAssinatura = () => () => {};

function assinar(evento: string) {
  return (aoMudar: () => void) => {
    window.addEventListener(evento, aoMudar);
    return () => window.removeEventListener(evento, aoMudar);
  };
}

const ROTULO_FALHA: Record<keyof Falhas, string> = {
  proximoCheckin: 'Próximo check-in falha',
  semInternet: 'Sem internet',
  pagamentoRecusado: 'Pagamento recusado',
  lento: 'Servidor lento',
};

const CHAVE_DA_ALCA = 'burpay:dev:alca';
/** Arrastar a alça para dentro mais do que isso abre a barra. */
const PUXAR_PARA_ABRIR = 32;

/**
 * Barra de desenvolvimento (ADR 0014): só com NEXT_PUBLIC_BARRA_DEV=1, nunca em produção.
 * Estados alternativos de tela ficam aqui ou no Storybook, nunca em botões da tela.
 *
 * Fica numa aba SIMULADOR na borda esquerda: arraste para dentro (ou toque) para abrir,
 * arraste para cima ou para baixo para tirar do caminho.
 *
 * @remover-antes-do-lancamento Apague `src/dev/` e o `<BarraDev />` do documento-base quando
 * o backend da fase 2 substituir os mocks (lista em docs/COMECAR.md, "Antes do lançamento").
 */
export function BarraDev() {
  const [aberta, setAberta] = useState(false);
  const alca = useAlca(() => setAberta(true));
  const academia = useAcademiaOpcional();
  const { sessao } = useSessaoInicial();
  const cliente = useQueryClient();
  const slug = academia?.endereco.slug ?? null;
  const ehAdmin = typeof window !== 'undefined' && window.location.host.startsWith('admin.');

  const relogio = useSyncExternalStore(
    assinar('burpay:relogio'),
    () => formatoRelogio.format(agora()),
    () => '',
  );
  const falhasJson = useSyncExternalStore(
    assinar('burpay:falhas'),
    () => JSON.stringify(lerFalhas()),
    () => '{}',
  );
  const falhas = JSON.parse(falhasJson) as Partial<Falhas>;

  // Só no navegador: a barra lê localStorage e a sessão do cliente.
  const montada = useSyncExternalStore(
    semAssinatura,
    () => true,
    () => false,
  );
  if (!montada) return null;

  const pessoas = academia
    ? pessoasDaAcademia(academia.id)
    : ehAdmin
      ? pessoasDaAcademia(null)
      : [];

  async function entrarComo(contaId: string, perfilAtivo?: Perfil) {
    const nova = await chamarRotaDeSessaoDev('POST', { academia: slug, contaId, perfilAtivo });
    if (!nova) return;
    cliente.clear();
    // O cache guardado no aparelho é salvo com atraso: sem apagar, a página nova restaura os
    // dados da pessoa anterior.
    await limparIndexedDb();
    const area = areaInicial(nova.perfilAtivo);
    window.location.assign(academia ? rotaDaAcademia(academia.endereco, area) : '/');
  }

  async function sair() {
    await chamarRotaDeSessaoDev('DELETE', { academia: slug });
    cliente.clear();
    await limparIndexedDb();
    window.location.assign(academia ? rotaDaAcademia(academia.endereco, '/welcome') : '/');
  }

  /** Mostra a abertura do app de novo, como se o app tivesse acabado de abrir. */
  function verAbertura() {
    if (!academia) return;
    sessionStorage.removeItem(`burpay:abertura:${academia.endereco.slug}`);
    window.location.reload();
  }

  /** Volta a pedir as boas-vindas (como ser chamado e tema) para a conta atual. */
  async function reverBoasVindas() {
    if (!academia) return;
    await chamarRotaDeSessaoDev('PUT', { academia: slug, boasVindas: 'pendente' });
    cliente.clear();
    verAbertura();
  }

  async function zerarTudo() {
    zerarDadosSimulados();
    zerarRelogio();
    await zerarAjustes(slug);
    cliente.clear();
    await limparIndexedDb();
    window.location.reload();
  }

  const botao =
    'min-h-11 rounded-ctl border border-border-strong px-3 text-caption font-semibold text-text hover:bg-surface-raised';

  return (
    <div
      className={
        aberta ? 'fixed bottom-24 left-3 z-50 print:hidden' : 'fixed left-0 z-50 print:hidden'
      }
      style={aberta ? undefined : { top: `${alca.topo}%` }}
      data-barra-dev
    >
      {aberta ? (
        <section
          aria-label="Barra de desenvolvimento"
          className="flex max-h-[70dvh] w-[min(92vw,340px)] flex-col gap-4 overflow-y-auto rounded-card border border-border-strong bg-surface p-4 shadow-sheet"
        >
          <header className="flex items-center justify-between">
            <p className="text-overline text-text-muted uppercase">Desenvolvimento</p>
            <button type="button" className={botao} onClick={() => setAberta(false)}>
              Fechar
            </button>
          </header>

          {pessoas.length > 0 ? (
            <div className="flex flex-col gap-2">
              <p className="text-caption text-text-muted">Pessoa</p>
              {pessoas.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`${botao} text-left`}
                  aria-pressed={sessao?.contaId === p.id}
                  onClick={() => entrarComo(p.id)}
                  data-pessoa={p.id}
                >
                  {sessao?.contaId === p.id ? '● ' : ''}
                  {p.nome} · {p.perfis.join(', ')}
                </button>
              ))}
              {sessao && sessao.perfis.length > 1 ? (
                <div className="flex flex-wrap gap-2">
                  {sessao.perfis.map((perfil) => (
                    <button
                      key={perfil}
                      type="button"
                      className={botao}
                      // Mostra qual perfil está ativo; não decide acesso.
                      // eslint-disable-next-line no-restricted-syntax
                      aria-pressed={sessao.perfilAtivo === perfil}
                      onClick={() => entrarComo(sessao.contaId, perfil)}
                    >
                      Perfil {perfil}
                    </button>
                  ))}
                </div>
              ) : null}
              {sessao ? (
                <button type="button" className={botao} onClick={sair}>
                  Sair
                </button>
              ) : null}
            </div>
          ) : null}

          {academia && sessao ? (
            <div className="flex flex-col gap-2">
              <p className="text-caption text-text-muted">Abertura</p>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={botao} onClick={verAbertura}>
                  Ver abertura de novo
                </button>
                <button type="button" className={botao} onClick={() => void reverBoasVindas()}>
                  Rever boas-vindas
                </button>
              </div>
            </div>
          ) : null}

          <div className="flex flex-col gap-2">
            <p className="text-caption text-text-muted">Academia</p>
            <div className="flex flex-wrap gap-2">
              {academiasDeExemplo.map((a) => (
                <a
                  key={a.id}
                  className={`${botao} inline-flex items-center`}
                  href={urlDaAcademia(a.endereco, '/')}
                >
                  {a.nome}
                </a>
              ))}
              <a className={`${botao} inline-flex items-center`} href={urlDaPlataforma('/')}>
                Busca do box
              </a>
              <a className={`${botao} inline-flex items-center`} href={urlDoAdmin('/')}>
                Super-admin
              </a>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-caption text-text-muted">
              Relógio: <span className="text-text tabular">{relogio}</span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={botao} onClick={() => avancarRelogio(HORA)}>
                +1 h
              </button>
              <button type="button" className={botao} onClick={() => avancarRelogio(24 * HORA)}>
                +1 dia
              </button>
              <button type="button" className={botao} onClick={() => zerarRelogio()}>
                Voltar ao padrão
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <p className="text-caption text-text-muted">Falhas</p>
            {(Object.keys(ROTULO_FALHA) as (keyof Falhas)[]).map((chave) => (
              <label key={chave} className="flex min-h-11 items-center gap-3 text-body">
                <input
                  type="checkbox"
                  className="size-5 accent-accent"
                  checked={Boolean(falhas[chave])}
                  onChange={(e) => gravarFalhas({ [chave]: e.target.checked })}
                />
                {ROTULO_FALHA[chave]}
              </label>
            ))}
          </div>

          <button
            type="button"
            className={`${botao} border-danger text-danger`}
            onClick={zerarTudo}
          >
            Zerar dados simulados
          </button>
        </section>
      ) : (
        <button
          type="button"
          aria-label="Abrir barra de desenvolvimento"
          title="Simulador: toque ou arraste para dentro"
          {...alca.eventos}
          className="group flex h-24 w-11 cursor-grab touch-none items-center justify-start border-0 bg-transparent p-0 active:cursor-grabbing"
        >
          {/* Aba visível no celular, com área de toque de 44 px. */}
          <span
            aria-hidden
            className="flex h-full w-7 items-center justify-center rounded-r-ctl border border-l-0 border-solid border-border-strong bg-surface text-[11px] font-semibold tracking-[1px] text-text shadow-sheet [writing-mode:vertical-rl] group-hover:w-8 group-focus-visible:w-8"
          >
            SIMULADOR
          </span>
        </button>
      )}
    </div>
  );
}

/**
 * Alça da barra: toque abre; arrastar para a direita abre; arrastar na vertical muda a altura
 * (guardada no aparelho).
 */
function useAlca(abrir: () => void) {
  const [topo, setTopo] = useState(() => {
    if (typeof window === 'undefined') return 62;
    const salvo = Number(localStorage.getItem(CHAVE_DA_ALCA));
    return salvo >= 5 && salvo <= 90 ? salvo : 62;
  });
  const inicio = useRef<{ x: number; y: number; topo: number; moveu: boolean } | null>(null);
  const arrastou = useRef(false);

  return {
    topo,
    eventos: {
      onPointerDown(e: PointerEvent<HTMLButtonElement>) {
        e.currentTarget.setPointerCapture(e.pointerId);
        inicio.current = { x: e.clientX, y: e.clientY, topo, moveu: false };
      },
      onPointerMove(e: PointerEvent<HTMLButtonElement>) {
        const i = inicio.current;
        if (!i) return;
        const dx = e.clientX - i.x;
        const dy = e.clientY - i.y;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) i.moveu = true;
        if (dx > PUXAR_PARA_ABRIR) {
          inicio.current = null;
          abrir();
          return;
        }
        const novo = Math.min(90, Math.max(5, i.topo + (dy / window.innerHeight) * 100));
        setTopo(novo);
      },
      onPointerUp() {
        const i = inicio.current;
        inicio.current = null;
        if (i?.moveu) {
          arrastou.current = true;
          localStorage.setItem(CHAVE_DA_ALCA, String(Math.round(topo)));
        }
      },
      onClick() {
        // Clique sem arrastar (ou teclado) abre; soltar depois de mudar a altura, não.
        if (arrastou.current) {
          arrastou.current = false;
          return;
        }
        abrir();
      },
    },
  };
}
