'use client';

import { useState, type CSSProperties } from 'react';
import { parseAsInteger, useQueryState } from 'nuqs';
import {
  NovaAcademia,
  type FaixaDaPlataforma,
  type ModoEndereco,
  type NovaAcademia as DadosDaNova,
  type TipoAcademia,
} from '@burpay/contracts';
import { conflitosDeEndereco, sugerirCodigo, sugerirSlug } from '@burpay/contracts/regras';
import { CORES_SUGERIDAS, calcularMarca } from '@burpay/tokens';
import { Banner, BrandMark, Button, Field, RadioCards, Segmented, Steps, cn } from '@burpay/ui';
import { Check, CheckCirculo } from '@burpay/ui/icones';
import { useAcademiasDaPlataforma, useCriarAcademia } from '@/data/plataforma/plataforma.hooks';
import { urlDaAcademia } from '@/lib/endereco/endereco';
import { textoDoErro } from '@/lib/erros';
import { Bloco, CabecalhoDaGestao } from '../gestao/casca';
import { ROTULO_DO_TIPO, TEXTO_DO_TIPO, rotuloDaFaixa } from './apresentacao';
import { CascaDaPlataforma, LinkDaPlataforma } from './casca';

const ETAPAS = [
  { nome: 'Empresa', titulo: 'Dados da empresa' },
  { nome: 'Tipo e unidade', titulo: 'Tipo e primeira unidade' },
  { nome: 'Faixa da Burpay', titulo: 'Faixa da Burpay Gym' },
  { nome: 'Marca inicial', titulo: 'Marca inicial' },
  { nome: 'Convite ao dono', titulo: 'Convidar o dono' },
] as const;

/** Campos de cada etapa, para dizer onde está o erro. */
const CAMPOS_DA_ETAPA: (keyof DadosDaNova)[][] = [
  ['razaoSocial', 'cnpj', 'nome', 'donoNome', 'donoEmail'],
  ['tipo', 'unidade', 'cidade', 'slug', 'modo', 'codigo'],
  ['faixa'],
  ['corPrincipal'],
  [],
];

const INICIAL: DadosDaNova = {
  razaoSocial: '',
  cnpj: '',
  nome: '',
  donoNome: '',
  donoEmail: '',
  tipo: 'box',
  unidade: '',
  cidade: '',
  slug: '',
  modo: 'subdominio',
  codigo: '',
  faixa: 'A',
  corPrincipal: CORES_SUGERIDAS[2],
};

const mascaraCnpj = (s: string) => {
  const d = s.replace(/\D/g, '').slice(0, 14);
  return d
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
};

/** /admin/gyms/new: cadastro feito pela equipe Burpay, em 5 etapas (PRD · F12). */
export function NovaAcademiaTela() {
  const [etapaUrl, setEtapa] = useQueryState('step', parseAsInteger.withDefault(1));
  const [d, setD] = useState<DadosDaNova>(INICIAL);
  const [tocouSlug, setTocouSlug] = useState(false);
  const [tocouCodigo, setTocouCodigo] = useState(false);
  const [tentou, setTentou] = useState<number[]>([]);
  const academias = useAcademiasDaPlataforma();
  const criar = useCriarAcademia();

  const r = NovaAcademia.safeParse(d);
  const erros: Partial<Record<keyof DadosDaNova, string>> = {};
  if (!r.success)
    for (const i of r.error.issues) {
      const k = i.path[0] as keyof DadosDaNova;
      erros[k] ??= i.message;
    }
  const conflito = conflitosDeEndereco(
    { slug: d.slug, codigo: d.codigo },
    academias.data?.academias ?? [],
  );
  erros.slug ??= conflito.slug;
  erros.codigo ??= conflito.codigo;
  // Código e endereço só valem depois de conferir a lista: sem ela, a etapa 2 não fecha.
  const conferindo = academias.isPending;
  const etapaValida = (i: number) =>
    CAMPOS_DA_ETAPA[i]!.every((k) => !erros[k]) &&
    !(conferindo && CAMPOS_DA_ETAPA[i]!.includes('codigo'));
  // Recarregou no meio: volta para a primeira etapa incompleta.
  const primeiraIncompleta = CAMPOS_DA_ETAPA.findIndex((_, i) => !etapaValida(i));
  const etapa = Math.min(
    Math.max(1, etapaUrl),
    primeiraIncompleta === -1 ? 5 : primeiraIncompleta + 1,
    5,
  );
  const i = etapa - 1;
  const mostra = (k: keyof DadosDaNova) => (tentou.includes(i) ? erros[k] : undefined);

  const mudar = (parcial: Partial<DadosDaNova>) =>
    setD((a) => {
      const n = { ...a, ...parcial };
      if (parcial.nome !== undefined) {
        if (!tocouSlug) n.slug = sugerirSlug(parcial.nome);
        if (!tocouCodigo) n.codigo = sugerirCodigo(parcial.nome);
      }
      return n;
    });

  const avancar = () => {
    setTentou((t) => [...t, i]);
    if (!etapaValida(i)) return;
    void setEtapa(etapa + 1);
  };

  if (criar.isSuccess)
    return (
      <CascaDaPlataforma secao="nova">
        <div className="mx-auto flex max-w-[560px] flex-col items-start gap-4 py-10">
          <span className="flex size-14 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCirculo tamanho={30} />
          </span>
          <h1 className="m-0 font-display text-[40px] leading-none font-extrabold uppercase">
            Convite enviado
          </h1>
          <p className="m-0 text-[16px] leading-[1.5] text-text-muted">
            {criar.data.dono.nome} recebeu um e-mail em {criar.data.dono.email} para entrar como
            dono da {criar.data.nome}. A academia fica em implantação até o primeiro acesso.
          </p>
          <div className="flex flex-wrap gap-2">
            <Button render={<LinkDaPlataforma para={`/?gym=${criar.data.id}`} />}>
              VER NA LISTA
            </Button>
            <Button
              variante="secundario"
              onClick={() => {
                criar.reset();
                setD(INICIAL);
                setTocouSlug(false);
                setTocouCodigo(false);
                setTentou([]);
                void setEtapa(null);
              }}
            >
              Cadastrar outra
            </Button>
          </div>
        </div>
      </CascaDaPlataforma>
    );

  return (
    <CascaDaPlataforma secao="nova">
      <CabecalhoDaGestao sobre="Cadastro feito pela equipe Burpay" titulo="Nova academia" />
      <div className="grid gap-4 lg:grid-cols-[220px_minmax(0,640px)] lg:items-start">
        <ol aria-label="Etapas" className="m-0 hidden list-none flex-col gap-1 p-0 lg:flex">
          {ETAPAS.map((e, j) => {
            const feita = j < i;
            const atual = j === i;
            return (
              <li key={e.nome}>
                <button
                  type="button"
                  disabled={j > i}
                  aria-current={atual ? 'step' : undefined}
                  onClick={() => void setEtapa(j + 1)}
                  className={cn(
                    'flex h-11 w-full items-center gap-2.5 rounded-ctl px-2.5 text-left text-[14px] font-semibold',
                    atual ? 'bg-surface text-text' : 'text-text-muted',
                    j > i && 'opacity-60',
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      'flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-solid text-[12px]',
                      feita
                        ? 'border-accent bg-accent text-on-accent'
                        : atual
                          ? 'border-accent'
                          : 'border-border-strong',
                    )}
                  >
                    {feita ? <Check tamanho={14} /> : j + 1}
                  </span>
                  {e.nome}
                </button>
              </li>
            );
          })}
        </ol>
        <Bloco rotulo="Etapa atual">
          <Steps atual={etapa} total={5} nome={ETAPAS[i]!.nome} />
          <h2 className="m-0 font-display text-[28px] leading-none font-extrabold uppercase">
            {ETAPAS[i]!.titulo}
          </h2>

          {etapa === 1 ? (
            <div className="flex flex-col gap-3">
              <Field
                rotulo="Razão social"
                value={d.razaoSocial}
                onChange={(e) => mudar({ razaoSocial: e.target.value })}
                erro={mostra('razaoSocial')}
              />
              <Field
                rotulo="CNPJ"
                inputMode="numeric"
                placeholder="00.000.000/0000-00"
                value={d.cnpj}
                onChange={(e) => mudar({ cnpj: mascaraCnpj(e.target.value) })}
                erro={mostra('cnpj')}
              />
              <Field
                rotulo="Nome no app"
                value={d.nome}
                maxLength={40}
                onChange={(e) => mudar({ nome: e.target.value })}
                erro={mostra('nome')}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  rotulo="Dono ou responsável"
                  autoComplete="off"
                  value={d.donoNome}
                  onChange={(e) => mudar({ donoNome: e.target.value })}
                  erro={mostra('donoNome')}
                />
                <Field
                  rotulo="E-mail do dono"
                  type="email"
                  autoComplete="off"
                  value={d.donoEmail}
                  onChange={(e) => mudar({ donoEmail: e.target.value.trim() })}
                  erro={mostra('donoEmail')}
                />
              </div>
            </div>
          ) : null}

          {etapa === 2 ? (
            <div className="flex flex-col gap-4">
              <RadioCards
                rotulo="Tipo"
                valor={d.tipo}
                aoMudar={(tipo: TipoAcademia) => mudar({ tipo })}
                opcoes={(['box', 'academia', 'estudio'] as const).map((t) => ({
                  valor: t,
                  titulo: ROTULO_DO_TIPO[t],
                  descricao: TEXTO_DO_TIPO[t],
                }))}
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  rotulo="Primeira unidade"
                  placeholder="Batel"
                  value={d.unidade}
                  onChange={(e) => mudar({ unidade: e.target.value })}
                  erro={mostra('unidade')}
                />
                <Field
                  rotulo="Cidade"
                  value={d.cidade}
                  onChange={(e) => mudar({ cidade: e.target.value })}
                  erro={mostra('cidade')}
                />
              </div>
              <Segmented
                rotulo="Endereço do app"
                valor={d.modo}
                aoMudar={(modo: ModoEndereco) => mudar({ modo })}
                opcoes={[
                  { valor: 'subdominio', rotulo: 'Subdomínio' },
                  { valor: 'caminho', rotulo: 'Caminho' },
                ]}
              />
              <div className="grid gap-3 sm:grid-cols-[1fr_180px]">
                <Field
                  rotulo="Endereço"
                  value={d.slug}
                  autoCapitalize="none"
                  spellCheck={false}
                  onChange={(e) => {
                    setTocouSlug(true);
                    mudar({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') });
                  }}
                  ajuda={
                    d.slug
                      ? urlDaAcademia({ slug: d.slug, modo: d.modo }, '/').replace(
                          /^https?:\/\//,
                          '',
                        )
                      : undefined
                  }
                  erro={mostra('slug')}
                />
                <Field
                  rotulo="Código do box"
                  value={d.codigo}
                  maxLength={8}
                  autoCapitalize="characters"
                  spellCheck={false}
                  onChange={(e) => {
                    setTocouCodigo(true);
                    mudar({ codigo: e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '') });
                  }}
                  ajuda="O aluno digita na busca do box."
                  erro={mostra('codigo')}
                />
              </div>
              <span className="text-[13px] leading-[1.45] text-text-muted">
                {d.modo === 'subdominio'
                  ? 'Subdomínio: cada academia tem o próprio app instalado, com a marca dela.'
                  : 'Caminho: mais simples de configurar. Trocar depois pede reinstalar o app.'}
              </span>
            </div>
          ) : null}

          {etapa === 3 ? (
            <div className="flex flex-col gap-3">
              <Banner tom="info">
                Preços das faixas e meio de cobrança ainda em definição. Os valores entre colchetes
                entram quando a tabela for aprovada.
              </Banner>
              <RadioCards
                rotulo="Faixa"
                valor={d.faixa}
                aoMudar={(faixa: FaixaDaPlataforma) => mudar({ faixa })}
                opcoes={(['A', 'B', 'C'] as const).map((f, j) => ({
                  valor: f,
                  titulo: rotuloDaFaixa(f),
                  descricao: j < 2 ? 'Até [N] alunos ativos' : 'Mais de [N] alunos',
                  lado: `[PREÇO ${f}]/mês`,
                }))}
              />
            </div>
          ) : null}

          {etapa === 4 ? <MarcaInicial d={d} mudar={mudar} /> : null}

          {etapa === 5 ? (
            <div className="flex flex-col gap-3">
              <p className="m-0 text-[15px] leading-[1.5] text-text-muted">
                {d.donoNome.split(' ')[0]} recebe um e-mail para entrar como dono. No primeiro
                acesso, conecta o Mercado Pago, cria os planos e monta a grade. Até lá a academia
                fica em implantação e não aparece na busca de boxes.
              </p>
              <ul className="m-0 flex list-none flex-col p-0">
                {[
                  ['Empresa, tipo e faixa', 'você', true],
                  ['Conectar o Mercado Pago', d.donoNome.split(' ')[0], false],
                  ['Criar planos e grade', d.donoNome.split(' ')[0], false],
                  ['Primeiro aluno', d.donoNome.split(' ')[0], false],
                ].map(([t, quem, feito]) => (
                  <li
                    key={String(t)}
                    className="flex items-center gap-3 border-t border-solid border-border py-2.5 first:border-t-0"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        'flex size-6 items-center justify-center rounded-full border-2 border-solid',
                        feito ? 'border-accent bg-accent text-on-accent' : 'border-border-strong',
                      )}
                    >
                      {feito ? <Check tamanho={14} /> : null}
                    </span>
                    <span className="flex-1 text-[15px] font-semibold">
                      {t}
                      <span className="sr-only">{feito ? ' (feito)' : ' (a fazer)'}</span>
                    </span>
                    <span className="text-[13px] text-text-muted">{quem}</span>
                  </li>
                ))}
              </ul>
              {criar.isError ? (
                <Banner tom="perigo" anunciar>
                  {textoDoErro(criar.error)}
                </Banner>
              ) : null}
            </div>
          ) : null}

          <div className="flex gap-2 pt-1">
            {etapa > 1 ? (
              <Button variante="secundario" onClick={() => void setEtapa(etapa - 1)}>
                Voltar
              </Button>
            ) : null}
            {etapa < 5 ? (
              <Button
                className="flex-1"
                onClick={avancar}
                carregando={conferindo && CAMPOS_DA_ETAPA[i]!.includes('codigo')}
              >
                CONTINUAR
              </Button>
            ) : (
              <Button
                className="flex-1"
                disabled={!r.success}
                carregando={criar.isPending}
                onClick={() => criar.mutate(d)}
              >
                MANDAR CONVITE
              </Button>
            )}
          </div>
        </Bloco>
      </div>
    </CascaDaPlataforma>
  );
}

function MarcaInicial({ d, mudar }: { d: DadosDaNova; mudar: (p: Partial<DadosDaNova>) => void }) {
  const marca = calcularMarca({ corPrincipal: d.corPrincipal, tema: 'escuro', cantos: 'retos' });
  const sigla = d.nome
    .split(/\s+/)
    .filter((p) => p.length > 2)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join('');
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
      <div className="flex flex-col gap-3">
        <span className="text-[13px] font-semibold tracking-[1px] text-text-muted uppercase">
          Cor principal
        </span>
        <div role="radiogroup" aria-label="Cor principal" className="flex flex-wrap gap-2.5">
          {CORES_SUGERIDAS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={d.corPrincipal === c}
              aria-label={`Cor ${c}`}
              onClick={() => mudar({ corPrincipal: c })}
              className={cn(
                'size-11 rounded-full ring-offset-2 ring-offset-surface',
                d.corPrincipal === c ? 'ring-2 ring-text' : 'ring-0',
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
        <p className="m-0 text-[13px] leading-[1.45] text-text-muted">
          O dono ajusta logo, tema e cantos depois, no editor de marca. O contraste é corrigido
          sozinho.
        </p>
      </div>
      <div
        data-theme="escuro"
        style={marca.variaveis as CSSProperties}
        className="flex flex-col gap-3 rounded-card border border-solid border-border bg-bg p-4 text-text"
        aria-label="Prévia da marca"
        role="img"
      >
        <BrandMark sigla={sigla || 'AB'} tamanho="medio" />
        <span className="font-display text-[26px] leading-[0.95] font-extrabold break-words uppercase">
          {d.nome || 'Sua academia'}
        </span>
        <span className="flex h-10 items-center justify-center rounded-ctl bg-accent font-display text-[15px] font-bold text-on-accent">
          FAZER CHECK-IN
        </span>
      </div>
    </div>
  );
}
