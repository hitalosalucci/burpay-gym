'use client';

import { useId, useRef, useState, type ChangeEvent, type CSSProperties } from 'react';
import {
  aberturaDaMarca,
  TEXTURA_FOGO,
  type AberturaDaMarca,
  type AnimacaoDoLogo,
  type AnimacaoDaAbertura,
  type FundoDaAbertura,
  type Marca,
} from '@burpay/contracts';
import { calcularAbertura } from '@burpay/tokens';
import { AnimacaoFitness, Banner, Button, Field, Segmented, Toggle, cn } from '@burpay/ui';
import { Alerta, CheckCirculo } from '@burpay/ui/icones';
import { useEnviarLogo } from '@/data/gestao/gestao.hooks';
import { textoDoErro } from '@/lib/erros';
import { TituloDeSecao } from './casca';

const HEX = /^#[0-9A-Fa-f]{6}$/;
const TIPOS_DE_LOGO = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
const razao = (n: number) => n.toFixed(1).replace('.', ',');

const ANIMACOES_DO_LOGO: readonly { valor: AnimacaoDoLogo; rotulo: string }[] = [
  { valor: 'bater-asas', rotulo: 'Bater asas' },
  { valor: 'acender', rotulo: 'Acender' },
  { valor: 'sem-movimento', rotulo: 'Sem movimento' },
];

const ANIMACOES: readonly { valor: AnimacaoDaAbertura; rotulo: string }[] = [
  { valor: 'chama', rotulo: 'Chama' },
  { valor: 'anilhas', rotulo: 'Anilhas' },
  { valor: 'pulso', rotulo: 'Pulso' },
  { valor: 'cronometro', rotulo: 'Cronômetro' },
  { valor: 'kettlebell', rotulo: 'Kettlebell' },
  { valor: 'nenhuma', rotulo: 'Sem animação' },
];

/** Cores prontas para o fundo: preto, branco, grafite, azul-noite e a cor da marca. */
const fundosSugeridos = (corPrincipal: string) => [
  '#0B0C0A',
  '#FFFFFF',
  '#2B2D2A',
  '#1D3557',
  corPrincipal.toUpperCase(),
];

/**
 * Seção "Abertura do app" do painel Marca: fundo (cor da marca, cor ou gradiente simples),
 * logo (símbolo ou imagem enviada), animação de carregamento, nome e velocidade.
 */
export function EditorDaAbertura({
  marca,
  aoMudar,
}: {
  marca: Marca;
  aoMudar: (abertura: AberturaDaMarca) => void;
}) {
  const a = aberturaDaMarca(marca);
  const cores = calcularAbertura(a.fundo, marca.corPrincipal);
  const mudar = (parcial: Partial<AberturaDaMarca>) => aoMudar({ ...a, ...parcial });

  return (
    <fieldset className="m-0 flex flex-col gap-4 border-0 border-t border-solid border-border p-0 pt-5">
      <legend className="sr-only">Abertura do app</legend>
      <div className="flex flex-col gap-0.5">
        <h2 className="m-0 font-display text-[24px] leading-none font-extrabold uppercase">
          Abertura do app
        </h2>
        <p className="m-0 text-[14px] text-text-muted">Aparece quando o aluno abre o app.</p>
      </div>

      <EscolhaDeFundo
        fundo={a.fundo}
        texturas={(marca.texturas ?? []).filter((t) => t.id !== TEXTURA_FOGO)}
        corPrincipal={marca.corPrincipal}
        aoMudar={(fundo) => mudar({ fundo })}
      />

      <span
        className={cn(
          'flex items-center gap-1.5 text-[14px]',
          cores.legivel ? 'text-success' : 'text-danger',
        )}
      >
        {cores.legivel ? <CheckCirculo tamanho={16} /> : <Alerta tamanho={16} />}
        Símbolo e nome em {cores.tinta === '#FFFFFF' ? 'branco' : 'preto'}, {razao(cores.contraste)}
        :1
      </span>
      {!cores.legivel ? (
        <Banner tom="perigo" titulo="O fundo apaga o símbolo">
          Nenhuma tinta fica legível em todo o fundo ({razao(cores.contraste)}:1). Aproxime as cores
          do gradiente ou escolha outra. O mínimo é 3:1.
        </Banner>
      ) : null}

      <EscolhaDeLogo
        logo={a.logo}
        fundo={cores.fundo}
        temOficial={Boolean(marca.logos)}
        aoMudar={(logo) => mudar({ logo })}
      />

      {a.logo.tipo === 'oficial' ? (
        <>
          <div className="flex flex-col gap-2">
            <TituloDeSecao>Animação do logo</TituloDeSecao>
            <div role="radiogroup" aria-label="Animação do logo" className="grid grid-cols-3 gap-2">
              {ANIMACOES_DO_LOGO.map((op) => {
                const semCamadas = op.valor === 'bater-asas' && !marca.camadasAsas;
                const atual = (a.animacaoDoLogo ?? 'acender') === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    role="radio"
                    aria-checked={atual}
                    disabled={semCamadas}
                    onClick={() => mudar({ animacaoDoLogo: op.valor })}
                    className={cn(
                      'min-h-11 cursor-pointer rounded-ctl border-solid bg-surface px-2 font-body text-[13px] font-semibold text-text disabled:cursor-not-allowed disabled:opacity-50',
                      atual ? 'border-2 border-text' : 'border border-border',
                    )}
                  >
                    {op.rotulo}
                  </button>
                );
              })}
            </div>
            {!marca.camadasAsas ? (
              <p className="m-0 text-[13px] text-text-muted">
                Bater asas precisa das camadas da logo. A equipe Burpay prepara para você.
              </p>
            ) : null}
          </div>
          <TituloDeSecao>Fogo subindo</TituloDeSecao>
          <Segmented
            rotulo="Fogo subindo"
            valor={a.fogo ?? 'desligado'}
            aoMudar={(fogo) => mudar({ fogo })}
            opcoes={[
              { valor: 'desligado', rotulo: 'Sem fogo' },
              { valor: 'baixo', rotulo: 'Baixo' },
              { valor: 'alto', rotulo: 'Alto' },
            ]}
          />
          <Toggle
            rotulo="Brasas subindo"
            checked={a.brasas ?? false}
            aoMudar={(brasas) => mudar({ brasas })}
          />
        </>
      ) : (
        <>
          <div className="flex flex-col gap-2">
            <TituloDeSecao>Animação de carregamento</TituloDeSecao>
            <div
              role="radiogroup"
              aria-label="Animação de carregamento"
              className="grid grid-cols-3 gap-2"
            >
              {ANIMACOES.map((op) => {
                const atual = a.animacao === op.valor;
                return (
                  <button
                    key={op.valor}
                    type="button"
                    role="radio"
                    aria-checked={atual}
                    onClick={() => mudar({ animacao: op.valor })}
                    className={cn(
                      'flex min-h-[88px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-card border-solid px-1 py-2 font-body text-[12px] font-semibold transition-transform duration-150 active:scale-[.97]',
                      atual ? 'border-2 border-text' : 'border border-border',
                    )}
                    style={{ background: cores.fundo, color: cores.tinta } as CSSProperties}
                  >
                    {op.valor === 'nenhuma' ? (
                      <span aria-hidden className="h-10 text-[22px] leading-10">
                        —
                      </span>
                    ) : (
                      <AnimacaoFitness
                        tipo={op.valor}
                        duracaoMs={1800}
                        className={op.valor === 'cronometro' ? 'size-10' : 'h-10 w-20'}
                      />
                    )}
                    {op.rotulo}
                  </button>
                );
              })}
            </div>
          </div>

          <Toggle
            rotulo="Nome da academia embaixo do símbolo"
            checked={a.mostrarNome}
            aoMudar={(mostrarNome) => mudar({ mostrarNome })}
          />
          <Segmented
            rotulo="Velocidade da abertura"
            valor={a.velocidade}
            aoMudar={(velocidade) => mudar({ velocidade })}
            opcoes={[
              { valor: 'rapida', rotulo: 'Rápida · 1 s' },
              { valor: 'normal', rotulo: 'Normal · 1,8 s' },
            ]}
          />
        </>
      )}
    </fieldset>
  );
}

function EscolhaDeFundo({
  fundo,
  texturas,
  corPrincipal,
  aoMudar,
}: {
  fundo: FundoDaAbertura;
  /** Texturas da marca que servem de fundo (o fogo é camada, não fundo). */
  texturas: readonly { id: string; nome: string }[];
  corPrincipal: string;
  aoMudar: (f: FundoDaAbertura) => void;
}) {
  const sugeridas = fundosSugeridos(corPrincipal);
  return (
    <div className="flex flex-col gap-3">
      <TituloDeSecao>Fundo</TituloDeSecao>
      <Segmented
        rotulo="Fundo da abertura"
        valor={fundo.tipo}
        aoMudar={(tipo) =>
          aoMudar(
            tipo === 'marca'
              ? { tipo }
              : tipo === 'cor'
                ? { tipo, cor: '#0B0C0A' }
                : tipo === 'gradiente'
                  ? { tipo, de: '#0B0C0A', ate: corPrincipal.toUpperCase(), direcao: 'diagonal' }
                  : tipo === 'textura' && texturas[0]
                    ? { tipo, textura: texturas[0].id }
                    : fundo,
          )
        }
        opcoes={[
          { valor: 'marca', rotulo: 'Cor da marca' },
          { valor: 'cor', rotulo: 'Outra cor' },
          { valor: 'gradiente', rotulo: 'Gradiente' },
          ...(texturas.length ? [{ valor: 'textura' as const, rotulo: 'Textura' }] : []),
        ]}
      />
      {fundo.tipo === 'textura' && texturas.length > 1 ? (
        <Segmented
          rotulo="Textura do fundo"
          valor={fundo.textura}
          aoMudar={(textura) => aoMudar({ tipo: 'textura', textura })}
          opcoes={texturas.map((t) => ({ valor: t.id, rotulo: t.nome }))}
        />
      ) : null}
      {fundo.tipo === 'cor' ? (
        <SeletorDeCor
          rotulo="Cor do fundo"
          valor={fundo.cor}
          sugeridas={sugeridas}
          aoMudar={(cor) => aoMudar({ tipo: 'cor', cor })}
        />
      ) : fundo.tipo === 'gradiente' ? (
        <>
          <SeletorDeCor
            rotulo="Começa em"
            valor={fundo.de}
            sugeridas={sugeridas}
            aoMudar={(de) => aoMudar({ ...fundo, de })}
          />
          <SeletorDeCor
            rotulo="Termina em"
            valor={fundo.ate}
            sugeridas={sugeridas}
            aoMudar={(ate) => aoMudar({ ...fundo, ate })}
          />
          <Segmented
            rotulo="Direção do gradiente"
            valor={fundo.direcao}
            aoMudar={(direcao) => aoMudar({ ...fundo, direcao })}
            opcoes={[
              { valor: 'vertical', rotulo: 'De cima para baixo' },
              { valor: 'diagonal', rotulo: 'Diagonal' },
            ]}
          />
        </>
      ) : null}
    </div>
  );
}

function SeletorDeCor({
  rotulo,
  valor,
  sugeridas,
  aoMudar,
}: {
  rotulo: string;
  valor: string;
  sugeridas: string[];
  aoMudar: (cor: string) => void;
}) {
  const [texto, setTexto] = useState(valor);
  const escolher = (cor: string) => {
    setTexto(cor);
    if (HEX.test(cor)) aoMudar(cor.toUpperCase());
  };
  return (
    <div className="flex flex-col gap-2">
      <div role="group" aria-label={rotulo} className="flex flex-wrap items-center gap-2">
        {sugeridas.map((c) => {
          const atual = c.toUpperCase() === valor.toUpperCase();
          return (
            <button
              key={c}
              type="button"
              aria-label={`${rotulo}: ${c}`}
              aria-pressed={atual}
              onClick={() => escolher(c)}
              className={cn(
                'size-11 cursor-pointer rounded-full border-solid transition-transform duration-150 active:scale-95',
                atual ? 'border-[3px] border-text' : 'border border-border',
              )}
              style={{ backgroundColor: c } as CSSProperties}
            />
          );
        })}
        <label className="relative flex size-11 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-dashed border-border-strong text-[12px] font-semibold text-text-muted">
          <span aria-hidden>+</span>
          <span className="sr-only">{rotulo}: escolher outra cor</span>
          <input
            type="color"
            value={valor}
            onChange={(e) => escolher(e.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
      <Field
        rotulo={`${rotulo} · código`}
        value={texto}
        maxLength={7}
        spellCheck={false}
        erro={HEX.test(texto) ? undefined : 'Use o formato #RRGGBB.'}
        onChange={(e) =>
          escolher(e.target.value.startsWith('#') ? e.target.value : `#${e.target.value}`)
        }
      />
    </div>
  );
}

function EscolhaDeLogo({
  logo,
  fundo,
  temOficial,
  aoMudar,
}: {
  logo: AberturaDaMarca['logo'];
  /** A academia tem a logo oficial (com as versões e camadas) cadastrada. */
  temOficial: boolean;
  /** Fundo da abertura: a miniatura aparece como vai ficar. */
  fundo: string;
  aoMudar: (l: AberturaDaMarca['logo']) => void;
}) {
  const enviar = useEnviarLogo();
  const entrada = useRef<HTMLInputElement>(null);
  const idAjuda = useId();
  const [erro, setErro] = useState<string>();

  function escolherArquivo(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0];
    e.target.value = '';
    if (!arquivo) return;
    if (!TIPOS_DE_LOGO.includes(arquivo.type)) {
      setErro('Use PNG, JPG, WebP ou SVG.');
      return;
    }
    if (arquivo.size > 1024 * 1024) {
      setErro('Use um arquivo de até 1 MB.');
      return;
    }
    setErro(undefined);
    enviar.mutate(arquivo, {
      onSuccess: ({ url }) => aoMudar({ tipo: 'imagem', url }),
      onError: (falha) => setErro(textoDoErro(falha)),
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <TituloDeSecao>Logo</TituloDeSecao>
      <Segmented
        rotulo="Logo da abertura"
        valor={logo.tipo}
        aoMudar={(tipo) => {
          if (tipo === 'simbolo' || tipo === 'oficial') aoMudar({ tipo });
          else entrada.current?.click();
        }}
        opcoes={[
          ...(temOficial ? [{ valor: 'oficial' as const, rotulo: 'Logo oficial' }] : []),
          { valor: 'simbolo', rotulo: 'Símbolo' },
          { valor: 'imagem', rotulo: 'Imagem própria' },
        ]}
      />
      <input
        ref={entrada}
        type="file"
        accept={TIPOS_DE_LOGO.join(',')}
        aria-label="Enviar logo"
        aria-describedby={idAjuda}
        onChange={escolherArquivo}
        className="sr-only"
        tabIndex={-1}
      />
      {logo.tipo === 'oficial' ? null : (
        <>
          <div className="flex items-center gap-3">
            {logo.tipo === 'imagem' ? (
              <span
                className="flex size-14 items-center justify-center rounded-ctl border border-solid border-border p-1.5"
                style={{ background: fundo }}
              >
                {/* Logo enviada pela academia: prévia pequena, sem corte. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.url}
                  alt="Logo enviada"
                  className="max-h-full max-w-full object-contain"
                />
              </span>
            ) : null}
            <Button
              type="button"
              variante="secundario"
              tamanho="pequeno"
              carregando={enviar.isPending}
              onClick={() => entrada.current?.click()}
            >
              {logo.tipo === 'imagem' ? 'TROCAR IMAGEM' : 'ENVIAR IMAGEM'}
            </Button>
          </div>
          <p id={idAjuda} className="m-0 text-[13px] text-text-muted">
            PNG, JPG, WebP ou SVG, até 1 MB.
          </p>
        </>
      )}
      {erro ? (
        <p role="alert" className="m-0 flex items-center gap-1.5 text-[14px] text-danger">
          <Alerta tamanho={16} />
          {erro}
        </p>
      ) : null}
    </div>
  );
}
