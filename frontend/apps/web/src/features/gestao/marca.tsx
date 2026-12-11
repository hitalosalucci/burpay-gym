'use client';

import { useState, type CSSProperties, type ReactNode } from 'react';
import { aberturaDaMarca, problemasDaMarca } from '@burpay/contracts';
import type { Marca } from '@burpay/contracts';
import { calcularAbertura, calcularMarca, CONTRASTE_MINIMO, CORES_SUGERIDAS } from '@burpay/tokens';
import {
  AberturaDaAcademia,
  Banner,
  Button,
  CarregandoDaMarca,
  Field,
  FundoDeMarca,
  LogoAnimada,
  Segmented,
  SkeletonDeAula,
  TelaDeAbertura,
  TransicaoDeMarca,
  cn,
  entradaComMarca,
  useToast,
} from '@burpay/ui';
import { Alerta, Check, CheckCirculo, Halter } from '@burpay/ui/icones';
import { usePainelDoDono, useSalvarMarca } from '@/data/gestao/gestao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { textoDoErro } from '@/lib/erros';
import { propsDaAbertura } from '../abertura/apresentacao';
import { CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';
import { EditorDaAbertura } from './marca-abertura';
import { EditorDeEntradaETransicoes } from './marca-entrada';

const HEX = /^#[0-9A-Fa-f]{6}$/;
const razao = (n: number) => n.toFixed(1).replace('.', ',');

/**
 * /dashboard/brand: cor, tema, cantos, frase e a abertura do app (fundo, logo, animação),
 * com prévia ao vivo e checagem de contraste.
 */
export function MarcaTela() {
  const { academia } = useAcademiaAtual();
  const [m, setM] = useState<Marca>(academia.marca);
  const [hex, setHex] = useState(academia.marca.corPrincipal);
  const salvar = useSalvarMarca();
  const painel = usePainelDoDono();
  const { mostrar } = useToast();
  const calculada = calcularMarca(m);
  const legivel = calculada.contraste.onAccent >= CONTRASTE_MINIMO;
  const aberturaLegivel = calcularAbertura(aberturaDaMarca(m).fundo, m.corPrincipal).legivel;
  const mudou = JSON.stringify(m) !== JSON.stringify(academia.marca);
  const problemas = problemasDaMarca(m);
  const ativos = painel.data?.alunos.ativos;
  const tintaAjustada = calculada.cores.accentInk.toUpperCase() !== m.corPrincipal.toUpperCase();

  const mudar = (parcial: Partial<Marca>) => setM((atual) => ({ ...atual, ...parcial }));
  const escolherCor = (cor: string) => {
    setHex(cor);
    if (HEX.test(cor)) mudar({ corPrincipal: cor.toUpperCase() });
  };

  return (
    <CascaDaGestao secao="marca">
      <CabecalhoDaGestao
        sobre={mudou ? 'Rascunho · ainda não publicado' : 'Publicada · é o que os alunos veem'}
        titulo="Marca da academia"
      />
      <div className="grid gap-6 xl:grid-cols-[400px_minmax(0,1fr)]">
        <form
          aria-label="Configuração da marca"
          className="flex flex-col gap-5"
          onSubmit={(e) => {
            e.preventDefault();
            salvar.mutate(m, {
              onSuccess: () =>
                mostrar({
                  texto: 'Marca publicada. O app já está com a cara nova.',
                  tom: 'sucesso',
                }),
              onError: (erro) => mostrar({ texto: textoDoErro(erro), tom: 'erro' }),
            });
          }}
        >
          <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
            <legend className="mb-3 text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
              Cor principal
            </legend>
            <div className="flex flex-wrap items-center gap-2.5">
              {CORES_SUGERIDAS.map((c) => {
                const atual = c.toUpperCase() === m.corPrincipal.toUpperCase();
                return (
                  <button
                    key={c}
                    type="button"
                    aria-label={`Usar ${c}`}
                    aria-pressed={atual}
                    onClick={() => escolherCor(c)}
                    className={cn(
                      'flex size-11 items-center justify-center rounded-full border-solid transition-transform duration-150 active:scale-95',
                      atual ? 'border-[3px] border-text' : 'border border-border',
                    )}
                    style={{ backgroundColor: c } as CSSProperties}
                  >
                    {atual ? (
                      <span
                        className="text-on-accent"
                        style={calcularMarca({ ...m, corPrincipal: c }).variaveis as CSSProperties}
                      >
                        <Check tamanho={18} />
                      </span>
                    ) : null}
                  </button>
                );
              })}
              <label className="relative flex size-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-border-strong text-[12px] font-semibold text-text-muted">
                <span aria-hidden>+</span>
                <span className="sr-only">Escolher outra cor</span>
                <input
                  type="color"
                  value={m.corPrincipal}
                  onChange={(e) => escolherCor(e.target.value)}
                  className="absolute inset-0 cursor-pointer opacity-0"
                />
              </label>
            </div>
            <Field
              rotulo="Código da cor"
              value={hex}
              maxLength={7}
              spellCheck={false}
              autoCapitalize="characters"
              erro={HEX.test(hex) ? undefined : 'Use o formato #RRGGBB, como #C8F03C.'}
              onChange={(e) =>
                escolherCor(e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`)
              }
            />
          </fieldset>

          <div className="flex flex-col gap-2">
            <TituloDeSecao>Tema padrão do app</TituloDeSecao>
            <Segmented
              rotulo="Tema"
              valor={m.tema}
              aoMudar={(tema) => mudar({ tema })}
              opcoes={[
                { valor: 'escuro', rotulo: 'Escuro' },
                { valor: 'claro', rotulo: 'Claro' },
              ]}
            />
          </div>
          <div className="flex flex-col gap-2">
            <TituloDeSecao>Cantos</TituloDeSecao>
            <Segmented
              rotulo="Cantos"
              valor={m.cantos}
              aoMudar={(cantos) => mudar({ cantos })}
              opcoes={[
                { valor: 'retos', rotulo: 'Retos' },
                { valor: 'suaves', rotulo: 'Suaves' },
                { valor: 'arredondados', rotulo: 'Arredondados' },
              ]}
            />
          </div>

          <div className="grid grid-cols-[1fr_96px] gap-3">
            <Field
              rotulo="Nome no ícone"
              value={m.nomeCurto}
              maxLength={12}
              onChange={(e) => mudar({ nomeCurto: e.target.value })}
              erro={m.nomeCurto.trim() ? undefined : 'Escreva o nome.'}
            />
            <Field
              rotulo="Sigla"
              value={m.sigla}
              maxLength={3}
              onChange={(e) => mudar({ sigla: e.target.value.toUpperCase() })}
              erro={m.sigla.trim() ? undefined : 'Até 3 letras.'}
            />
          </div>
          <Field
            rotulo="Frase da tela de abertura"
            value={m.frase}
            maxLength={32}
            onChange={(e) => mudar({ frase: e.target.value })}
          />

          <EditorDaAbertura marca={m} aoMudar={(abertura) => mudar({ abertura })} />
          <EditorDeEntradaETransicoes marca={m} aoMudar={mudar} />
          {problemas.length ? (
            <Banner tom="perigo" titulo="Falta um ajuste para publicar">
              {problemas.map((p) => p.message).join(' ')}
            </Banner>
          ) : null}

          <section
            aria-label="Contraste"
            className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface p-3 text-[14px]"
          >
            <TituloDeSecao>Contraste · checagem automática</TituloDeSecao>
            <span
              className={cn('flex items-center gap-1.5', legivel ? 'text-success' : 'text-danger')}
            >
              {legivel ? <CheckCirculo tamanho={16} /> : <Alerta tamanho={16} />}
              Texto sobre a cor: {calculada.cores.onAccent === '#FFFFFF' ? 'branco' : 'preto'},{' '}
              {razao(calculada.contraste.onAccent)}:1
            </span>
            <span
              className={cn(
                'flex items-center gap-1.5',
                tintaAjustada ? 'text-warning' : 'text-success',
              )}
            >
              {tintaAjustada ? <Alerta tamanho={16} /> : <CheckCirculo tamanho={16} />}
              {tintaAjustada
                ? `Ajuste automático: texto em destaque usa ${calculada.cores.accentInk.toUpperCase()} neste tema`
                : `A cor funciona como texto: ${razao(calculada.contraste.accentInk)}:1`}
            </span>
            <span className="text-text-muted">
              Cores de situação (em dia, atraso, bloqueio) são da plataforma e não mudam.
            </span>
          </section>

          {!legivel ? (
            <Banner tom="perigo" titulo="Escolha outra cor">
              O texto sobre ela fica difícil de ler ({razao(calculada.contraste.onAccent)}:1). O
              mínimo é 4,5:1.
            </Banner>
          ) : null}

          <div className="flex gap-2">
            <Button
              type="button"
              variante="secundario"
              disabled={!mudou || salvar.isPending}
              onClick={() => {
                setM(academia.marca);
                setHex(academia.marca.corPrincipal);
              }}
            >
              Descartar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={
                !mudou ||
                !legivel ||
                !aberturaLegivel ||
                problemas.length > 0 ||
                !m.nomeCurto.trim() ||
                !m.sigla.trim()
              }
              carregando={salvar.isPending}
            >
              {ativos ? `PUBLICAR PARA ${ativos} ALUNOS` : 'PUBLICAR MARCA'}
            </Button>
          </div>
        </form>

        <Previa marca={m} />
      </div>
    </CascaDaGestao>
  );
}

/** Três telas do app com a marca em rascunho (cores calculadas como no app de verdade). */
function Previa({ marca }: { marca: Marca }) {
  const c = calcularMarca(marca);
  return (
    <section aria-label="Pré-visualização" className="flex min-w-0 flex-col gap-3">
      <TituloDeSecao>Pré-visualização ao vivo</TituloDeSecao>
      <div
        data-theme={c.tema}
        data-corners={c.atributoCantos}
        style={c.variaveis as CSSProperties}
        className="flex snap-x gap-4 overflow-x-auto pb-2"
      >
        <Celular legenda="Abertura">
          <PreviaDaAbertura marca={marca} />
        </Celular>
        {entradaComMarca(marca) && marca.logos ? (
          <Celular legenda="Entrada">
            <Escalada>
              <FundoDeMarca marca={marca} tipo="entrada" className="flex flex-1 flex-col">
                <div className="relative z-10 flex flex-1 flex-col px-6 pt-[72px] pb-8">
                  <LogoAnimada
                    src={marca.logos.oficial}
                    alt={marca.nome}
                    animacao="parada"
                    className="mx-auto w-[320px]"
                  />
                  <span className="mt-auto mb-6 text-center font-display text-[17px] font-bold tracking-[6px] uppercase">
                    {marca.frase}
                  </span>
                  <span className="flex h-13 items-center justify-center rounded-ctl bg-accent font-display text-[20px] font-bold text-on-accent">
                    ENTRAR
                  </span>
                </div>
              </FundoDeMarca>
            </Escalada>
          </Celular>
        ) : null}
        {marca.transicao ? (
          <Celular legenda="Transição">
            <PreviaDaTransicao marca={marca} />
          </Celular>
        ) : null}
        {marca.camadasSimbolo && marca.carregando === 'simbolo' ? (
          <Celular legenda="Carregando">
            <div className="flex flex-1 flex-col p-3">
              <CarregandoDaMarca marca={marca} texto="Atualizando a agenda" atrasoMs={0}>
                <SkeletonDeAula />
                <SkeletonDeAula />
              </CarregandoDaMarca>
            </div>
          </Celular>
        ) : null}
        <Celular legenda="Início">
          <div className="flex flex-col gap-3 p-3">
            <span className="flex items-center gap-2">
              <span className="flex size-7 items-center justify-center rounded-ctl bg-accent font-display text-[12px] font-extrabold text-on-accent">
                {marca.sigla}
              </span>
              <span className="text-[14px] font-semibold">Bom dia, Rafa</span>
            </span>
            <span className="flex flex-col gap-2 rounded-card border border-solid border-border bg-surface p-3">
              <span className="text-[10px] font-semibold tracking-[1px] text-accent-ink">
                PRÓXIMA AULA · HOJE
              </span>
              <span className="font-display text-[34px] leading-none font-extrabold">18:00</span>
              <span className="text-[12px] text-text-muted">CrossFit · Coach Bia · 6 vagas</span>
              <span className="flex h-10 items-center justify-center rounded-ctl bg-accent font-display text-[16px] font-bold text-on-accent">
                FAZER CHECK-IN
              </span>
            </span>
            <span className="text-[10px] font-semibold tracking-[1px] text-text-muted">
              SUA SEMANA · 2 DE 3
            </span>
            <span className="flex gap-1.5">
              {[1, 1, 2, 0, 0, 0, 0].map((d, i) => (
                <span
                  key={i}
                  className={cn(
                    'size-7 rounded-day border-solid',
                    d === 1
                      ? 'border border-accent bg-accent'
                      : d === 2
                        ? 'border-2 border-text'
                        : 'border border-border',
                  )}
                />
              ))}
            </span>
            <span className="flex flex-col gap-1 rounded-card border border-solid border-border bg-surface p-3">
              <span className="text-[10px] font-semibold tracking-[1px] text-text-muted">
                WOD DE HOJE
              </span>
              <span className="font-display text-[22px] leading-none font-extrabold">
                21 · 15 · 9
              </span>
              <span className="text-[12px] text-text-muted">Thruster · Pull-up</span>
            </span>
          </div>
        </Celular>
        <Celular legenda="Check-in">
          <div className="flex flex-1 flex-col items-center justify-center gap-3 bg-accent-soft p-4 text-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-accent text-on-accent">
              <Check tamanho={32} />
            </span>
            <span className="font-display text-[32px] leading-[0.95] font-extrabold text-accent-ink">
              CHECK-IN
              <br />
              FEITO
            </span>
            <span className="text-[12px] text-text-muted">CrossFit · hoje, 18:00</span>
            <span className="flex gap-4">
              <span className="flex flex-col">
                <span className="font-display text-[26px] font-extrabold">3/3</span>
                <span className="text-[10px] text-text-muted">meta da semana</span>
              </span>
              <span className="flex flex-col">
                <span className="font-display text-[26px] font-extrabold text-streak">7</span>
                <span className="text-[10px] text-text-muted">semanas seguidas</span>
              </span>
            </span>
            <span className="flex h-10 w-full items-center justify-center gap-1.5 rounded-ctl border border-solid border-border-strong text-[13px] font-semibold">
              <Halter tamanho={16} />
              VER O WOD DE HOJE
            </span>
          </div>
        </Celular>
      </div>
    </section>
  );
}

/** A abertura de verdade, em miniatura, com "ver de novo" para rever a animação. */
function PreviaDaAbertura({ marca }: { marca: Marca }) {
  const [vez, setVez] = useState(0);
  const oficial = aberturaDaMarca(marca).logo.tipo === 'oficial' && Boolean(marca.logos);
  return (
    <div className="relative flex flex-1 flex-col">
      {oficial ? (
        <Escalada>
          <AberturaDaAcademia key={vez} marca={marca} modo="previa" className="flex-1" />
        </Escalada>
      ) : (
        <TelaDeAbertura key={vez} {...propsDaAbertura(marca)} modo="previa" />
      )}
      <button
        type="button"
        onClick={() => setVez((v) => v + 1)}
        className="absolute top-2 right-2 z-10 min-h-8 cursor-pointer rounded-ctl border border-solid border-border bg-surface px-2.5 font-body text-[11px] font-semibold text-text"
      >
        Ver de novo
      </button>
    </div>
  );
}

/** A comemoração do check-in em miniatura; terminada, mostra o botão para ver de novo. */
function PreviaDaTransicao({ marca }: { marca: Marca }) {
  const [vez, setVez] = useState(0);
  const [tocando, setTocando] = useState(true);
  return (
    <div className="relative flex flex-1 flex-col items-center justify-center">
      {tocando ? (
        <Escalada>
          <TransicaoDeMarca
            key={vez}
            marca={marca}
            titulo="CHECK-IN FEITO"
            detalhe="CrossFit · hoje, 18:00"
            modo="previa"
            aoTerminar={() => setTocando(false)}
          />
        </Escalada>
      ) : (
        <button
          type="button"
          onClick={() => {
            setVez((v) => v + 1);
            setTocando(true);
          }}
          className="min-h-11 cursor-pointer rounded-ctl border border-solid border-border bg-surface px-3 font-body text-[13px] font-semibold text-text"
        >
          Ver de novo
        </button>
      )}
    </div>
  );
}

/** Tela de celular em tamanho real (390 px), reduzida para caber na moldura da prévia. */
function Escalada({ children }: { children: ReactNode }) {
  return (
    <div className="relative w-full flex-1 self-stretch overflow-hidden">
      <div className="absolute top-0 left-0 flex h-[794px] w-[390px] origin-top-left scale-[0.5538] flex-col">
        {children}
      </div>
    </div>
  );
}

function Celular({ legenda, children }: { legenda: string; children: ReactNode }) {
  return (
    <figure className="m-0 flex shrink-0 snap-start flex-col items-center gap-2">
      <div className="flex h-[440px] w-[216px] flex-col overflow-hidden rounded-[28px] border-[6px] border-solid border-border-strong bg-bg text-text">
        {children}
      </div>
      <figcaption className="text-[12px] font-semibold tracking-[1px] text-text-muted uppercase">
        {legenda}
      </figcaption>
    </figure>
  );
}
