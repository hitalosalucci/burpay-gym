'use client';

import { useState } from 'react';
import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import type { RegrasDaRede } from '@burpay/contracts';
import { Banner, Button, Carregando, Field, Sheet, Skeleton, Toggle, useToast } from '@burpay/ui';
import { Mais } from '@burpay/ui/icones';
import { useNovaUnidade, useRede, useSalvarRegrasDaRede } from '@/data/gestao/gestao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

const REGRAS: { chave: keyof RegrasDaRede; rotulo: string; texto: string }[] = [
  {
    chave: 'planoNaRede',
    rotulo: 'Plano vale em todas as unidades',
    texto: 'O aluno reserva aula em qualquer endereço',
  },
  {
    chave: 'rankingUnico',
    rotulo: 'Ranking único da rede',
    texto: 'Recordes e sequência somam entre unidades',
  },
  {
    chave: 'contaUnica',
    rotulo: 'Uma conta de recebimento',
    texto: 'Mercado Pago da rede; desligado, cada unidade recebe',
  },
];

/** /dashboard/locations: endereços da rede, números por unidade, regras da rede e unidade nova. */
export function UnidadesTela() {
  const { academia } = useAcademiaAtual();
  const rede = useRede();
  const salvar = useSalvarRegrasDaRede();
  const { mostrar } = useToast();
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(['nova'] as const));
  const unidades = rede.data?.unidades ?? [];
  const alunos = unidades.reduce((t, u) => t + u.alunos, 0);

  return (
    <CascaDaGestao secao="unidades">
      <CabecalhoDaGestao
        sobre={`Rede ${academia.marca.nome} · ${alunos} alunos`}
        titulo="Unidades"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<Mais tamanho={18} />}
            onClick={() => void setFolha('nova')}
          >
            NOVA UNIDADE
          </Button>
        }
      />
      {rede.isPending ? (
        <Carregando rotulo="Carregando as unidades" className="lg:grid lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </Carregando>
      ) : rede.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir as unidades"
          erro={rede.error}
          refazer={() => void rede.refetch()}
        />
      ) : rede.data ? (
        <div className="flex flex-col gap-4">
          <div className="grid gap-4 lg:grid-cols-2">
            {unidades.map((u) => (
              <Bloco key={u.id} rotulo={u.nome}>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="font-display text-[26px] leading-none font-extrabold uppercase">
                      {u.nome}
                    </span>
                    <span className="text-[14px] text-text-muted">{u.endereco}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-success-soft px-2.5 py-1 text-[12px] font-semibold text-success">
                    Aberta
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 border-y border-solid border-border py-3">
                  {[
                    [String(u.alunos), 'alunos'],
                    [String(u.aulasPorSemana), 'aulas por semana'],
                    [`${u.ocupacaoPct}%`, 'ocupação'],
                  ].map(([v, r]) => (
                    <span key={r} className="flex flex-col">
                      <span className="font-display text-[30px] leading-none font-extrabold tabular-nums">
                        {v}
                      </span>
                      <span className="text-[13px] text-text-muted">{r}</span>
                    </span>
                  ))}
                </div>
                <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[14px]">
                  {[
                    ['Horário', u.horario],
                    ['Recebe por', u.recebimento],
                    ['Código', u.codigo],
                    ['Equipe', `${u.equipe} ${u.equipe === 1 ? 'pessoa' : 'pessoas'}`],
                  ].map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-text-muted">{k}</dt>
                      <dd className="m-0 text-right font-semibold">{v}</dd>
                    </div>
                  ))}
                </dl>
                <div className="flex gap-2">
                  <Button
                    variante="secundario"
                    tamanho="pequeno"
                    className="flex-1"
                    render={<LinkAcademia href="/dashboard/schedule" />}
                  >
                    Agenda
                  </Button>
                  <Button
                    variante="secundario"
                    tamanho="pequeno"
                    className="flex-1"
                    render={<LinkAcademia href="/dashboard/team" />}
                  >
                    Equipe
                  </Button>
                </div>
              </Bloco>
            ))}
          </div>
          <p className="m-0 text-[14px] text-text-muted">
            Cada unidade tem endereço, grade e equipe próprios. Marca e alunos são da rede.
          </p>
          <Bloco rotulo="Regras da rede" className="lg:max-w-[720px]">
            <TituloDeSecao>Rede {academia.marca.nome}</TituloDeSecao>
            {REGRAS.map((r) => (
              <Toggle
                key={r.chave}
                rotulo={r.rotulo}
                descricao={r.texto}
                checked={rede.data.regras[r.chave]}
                disabled={salvar.isPending}
                aoMudar={(v) =>
                  salvar.mutate(
                    { ...rede.data.regras, [r.chave]: v },
                    {
                      onSuccess: () => mostrar({ texto: 'Regra da rede salva.', tom: 'sucesso' }),
                      onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
                    },
                  )
                }
              />
            ))}
          </Bloco>
        </div>
      ) : null}
      <NovaUnidadeFolha aberta={folha === 'nova'} aoFechar={() => void setFolha(null)} />
    </CascaDaGestao>
  );
}

function NovaUnidadeFolha({ aberta, aoFechar }: { aberta: boolean; aoFechar: () => void }) {
  const nova = useNovaUnidade();
  const { mostrar } = useToast();
  const [nome, setNome] = useState('');
  const [endereco, setEndereco] = useState('');
  const [horario, setHorario] = useState('Seg a sex 6h–22h · sáb 8h–13h');
  const [tentou, setTentou] = useState(false);
  const erros = {
    nome: nome.trim().length < 2 ? 'Dê um nome à unidade.' : undefined,
    endereco: endereco.trim().length < 5 ? 'Escreva o endereço.' : undefined,
  };
  const fechar = () => {
    setNome('');
    setEndereco('');
    setTentou(false);
    nova.reset();
    aoFechar();
  };
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="NOVA UNIDADE"
      descricao="Começa sem grade e sem equipe. Monte a agenda e convide a equipe depois."
      acoes={
        <Button
          bloco
          carregando={nova.isPending}
          onClick={() => {
            setTentou(true);
            if (erros.nome || erros.endereco) return;
            nova.mutate(
              { nome: nome.trim(), endereco: endereco.trim(), horario: horario.trim() },
              {
                onSuccess: (u) => {
                  mostrar({ texto: `Unidade ${u.nome} criada.`, tom: 'sucesso' });
                  fechar();
                },
              },
            );
          }}
        >
          CRIAR UNIDADE
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          rotulo="Nome"
          value={nome}
          maxLength={30}
          placeholder="Campinas"
          onChange={(e) => setNome(e.target.value)}
          erro={tentou ? erros.nome : undefined}
        />
        <Field
          rotulo="Endereço"
          value={endereco}
          maxLength={80}
          autoComplete="street-address"
          onChange={(e) => setEndereco(e.target.value)}
          erro={tentou ? erros.endereco : undefined}
        />
        <Field
          rotulo="Horário de funcionamento"
          value={horario}
          maxLength={60}
          onChange={(e) => setHorario(e.target.value)}
        />
        {nova.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(nova.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
