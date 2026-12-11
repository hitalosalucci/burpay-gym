'use client';

import { useState } from 'react';
import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import {
  PERMISSOES_CONFIGURAVEIS,
  PERMISSOES_POR_PERFIL,
  permissoesEfetivas,
  type Liberacoes,
  type Permissao,
} from '@burpay/contracts';
import {
  Avatar,
  Banner,
  Button,
  Carregando,
  Field,
  OptionPills,
  Sheet,
  Skeleton,
  cn,
  useToast,
} from '@burpay/ui';
import { Cadeado, PessoaMais } from '@burpay/ui/icones';
import {
  useConvidarParaEquipe,
  useEquipeDaAcademia,
  useSalvarLiberacoes,
} from '@/data/gestao/gestao.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { NOME_DO_PERFIL } from '@/lib/acesso';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela } from '../aluno/estados';
import { Bloco, CabecalhoDaGestao, CascaDaGestao, TituloDeSecao } from './casca';

type PerfilDaEquipe = 'professor' | 'recepcao';
const PERFIS: PerfilDaEquipe[] = ['professor', 'recepcao'];

/** O que cada permissão faz, em palavras do dono. */
const LINHAS: { p: Permissao; rotulo: string; texto: string }[] = [
  { p: 'chamada:marcar', rotulo: 'Fazer chamada', texto: 'Nas aulas do dia' },
  { p: 'checkin:encaixar', rotulo: 'Encaixar aluno', texto: 'Na aula cheia ou depois que fecha' },
  { p: 'wod:editar', rotulo: 'Montar e publicar WOD', texto: 'E as fichas de academia' },
  { p: 'alunos:ver', rotulo: 'Ver alunos', texto: 'Frequência, saúde e notas da equipe' },
  { p: 'alunos:editar', rotulo: 'Cadastrar e convidar alunos', texto: 'No balcão' },
  { p: 'avisos:publicar', rotulo: 'Publicar avisos', texto: 'Para alunos e turmas' },
  { p: 'eventos:gerenciar', rotulo: 'Criar eventos', texto: 'E ver inscritos' },
  { p: 'grade:editar', rotulo: 'Mudar a grade', texto: 'Vagas, professor e dias fechados' },
  { p: 'pagamentos:baixar', rotulo: 'Dar baixa manual', texto: 'Pagamento recebido no balcão' },
  { p: 'financeiro:ver', rotulo: 'Ver financeiro', texto: 'Valores, cobranças e repasses' },
  { p: 'regras:editar', rotulo: 'Editar planos, regras e marca', texto: 'Só o dono' },
];

/** Liga ou desliga uma permissão configurável, sobre o que já vem do perfil. */
function alternar(l: Liberacoes, perfil: PerfilDaEquipe, p: Permissao, ligar: boolean): Liberacoes {
  const base = PERMISSOES_POR_PERFIL[perfil].includes(p);
  const atual = l[perfil] ?? { liberar: [], bloquear: [] };
  const liberar = atual.liberar.filter((x) => x !== p);
  const bloquear = atual.bloquear.filter((x) => x !== p);
  if (ligar && !base) liberar.push(p);
  if (!ligar && base) bloquear.push(p);
  return { ...l, [perfil]: { liberar, bloquear } };
}

/** /dashboard/team: quem é da equipe, convite e o que cada perfil pode fazer. */
export function EquipeDaGestaoTela() {
  const { academia } = useAcademiaAtual();
  const equipe = useEquipeDaAcademia();
  const salvar = useSalvarLiberacoes();
  const { mostrar } = useToast();
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(['convite'] as const));
  const [rascunho, setRascunho] = useState<Liberacoes | null>(null);
  const l = rascunho ?? academia.liberacoes;
  const mudou =
    rascunho !== null && JSON.stringify(rascunho) !== JSON.stringify(academia.liberacoes);
  const membros = equipe.data?.membros ?? [];

  return (
    <CascaDaGestao secao="equipe">
      <CabecalhoDaGestao
        sobre={academia.marca.unidade}
        titulo="Equipe e permissões"
        acoes={
          <Button
            tamanho="pequeno"
            icone={<PessoaMais tamanho={18} />}
            onClick={() => void setFolha('convite')}
          >
            CONVIDAR PESSOA
          </Button>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-start">
        <Bloco rotulo="Equipe">
          <TituloDeSecao>Equipe · {membros.length} pessoas</TituloDeSecao>
          {equipe.isPending ? (
            <Carregando rotulo="Carregando a equipe">
              {Array.from({ length: 4 }, (_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </Carregando>
          ) : equipe.isError ? (
            <ErroDaTela
              titulo="Não deu para abrir a equipe"
              erro={equipe.error}
              refazer={() => void equipe.refetch()}
            />
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              {membros.map((m) => (
                <li
                  key={m.contaId}
                  className="flex items-center gap-3 border-t border-solid border-border py-2.5 first:border-t-0"
                >
                  <Avatar nome={m.nome} iniciais={m.iniciais} cor={m.corAvatar} tamanho={40} />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15px] font-semibold">{m.nome}</span>
                    <span
                      className={cn(
                        'truncate text-[13px]',
                        m.convite ? 'text-warning' : 'text-text-muted',
                      )}
                    >
                      {m.resumo}
                    </span>
                  </span>
                  <span className="text-[13px] font-semibold text-text-muted">
                    {m.perfis
                      .filter((p) => p !== 'aluno')
                      .map((p) => NOME_DO_PERFIL[p as keyof typeof NOME_DO_PERFIL])
                      .join(' + ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Bloco>

        <Bloco rotulo="Permissões por perfil">
          <div className="flex flex-col gap-0.5">
            <TituloDeSecao>O que cada perfil pode fazer</TituloDeSecao>
            <span className="text-[14px] text-text-muted">
              Vale na hora para toda a equipe, sem aprovação.
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="text-[12px] tracking-[1px] text-text-muted uppercase">
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Permissão
                  </th>
                  {PERFIS.map((p) => (
                    <th key={p} scope="col" className="w-24 py-2 text-center font-semibold">
                      {NOME_DO_PERFIL[p]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {LINHAS.map((linha) => (
                  <tr key={linha.p} className="border-t border-solid border-border">
                    <th scope="row" className="py-2.5 pr-3 text-left font-normal">
                      <span className="block text-[15px] font-semibold">{linha.rotulo}</span>
                      <span className="block text-[13px] text-text-muted">{linha.texto}</span>
                    </th>
                    {PERFIS.map((perfil) => {
                      const ligado = permissoesEfetivas({ perfilAtivo: perfil, liberacoes: l }).has(
                        linha.p,
                      );
                      const configuravel = PERMISSOES_CONFIGURAVEIS[perfil].includes(linha.p);
                      const nome = `${linha.rotulo} · ${NOME_DO_PERFIL[perfil].toLowerCase()}`;
                      return (
                        <td key={perfil} className="py-2.5 text-center">
                          {configuravel ? (
                            <button
                              type="button"
                              role="switch"
                              aria-checked={ligado}
                              aria-label={nome}
                              onClick={() => setRascunho(alternar(l, perfil, linha.p, !ligado))}
                              className={cn(
                                'mx-auto flex h-11 w-14 items-center rounded-full p-1 transition-colors',
                                ligado
                                  ? 'justify-end bg-accent'
                                  : 'justify-start bg-surface-raised ring-1 ring-border-strong',
                              )}
                            >
                              <span
                                aria-hidden
                                className={cn(
                                  'size-6 rounded-full transition-transform',
                                  ligado ? 'bg-on-accent' : 'bg-text-muted',
                                )}
                              />
                            </button>
                          ) : (
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 text-[12px] font-semibold',
                                ligado ? 'text-success' : 'text-text-disabled',
                              )}
                              title={
                                ligado ? 'Faz parte do perfil' : 'Não disponível para este perfil'
                              }
                            >
                              <Cadeado tamanho={14} />
                              <span>{ligado ? 'Sempre' : 'Não'}</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {salvar.isError ? (
            <Banner tom="perigo" anunciar>
              {textoDoErro(salvar.error)}
            </Banner>
          ) : null}
          <div className="flex flex-col-reverse gap-2 sm:flex-row">
            <Button
              variante="secundario"
              disabled={!mudou || salvar.isPending}
              onClick={() => setRascunho(null)}
            >
              Desfazer
            </Button>
            <Button
              className="flex-1"
              disabled={!mudou}
              carregando={salvar.isPending}
              onClick={() =>
                salvar.mutate(l, {
                  onSuccess: () => {
                    setRascunho(null);
                    mostrar({
                      texto: 'Permissões salvas. Já valem para a equipe.',
                      tom: 'sucesso',
                    });
                  },
                })
              }
            >
              SALVAR PERMISSÕES
            </Button>
          </div>
        </Bloco>
      </div>
      <Convite aberta={folha === 'convite'} aoFechar={() => void setFolha(null)} />
    </CascaDaGestao>
  );
}

function Convite({ aberta, aoFechar }: { aberta: boolean; aoFechar: () => void }) {
  const { academia } = useAcademiaAtual();
  const convidar = useConvidarParaEquipe();
  const { mostrar } = useToast();
  const [nome, setNome] = useState('');
  const [celular, setCelular] = useState('');
  const [perfil, setPerfil] = useState<PerfilDaEquipe>('professor');
  const [tentou, setTentou] = useState(false);
  const digitos = celular.replace(/\D/g, '');
  const erros = {
    nome: nome.trim().split(/\s+/).length < 2 ? 'Escreva o nome e o sobrenome.' : undefined,
    celular: /^\d{10,11}$/.test(digitos) ? undefined : 'Celular com DDD, só números.',
  };
  const fechar = () => {
    setNome('');
    setCelular('');
    setTentou(false);
    convidar.reset();
    aoFechar();
  };
  return (
    <Sheet
      aberta={aberta}
      aoMudar={(a) => (a ? null : fechar())}
      titulo="CONVIDAR PARA A EQUIPE"
      descricao={`A pessoa recebe um link no WhatsApp e entra na ${academia.marca.nomeCurto} com o perfil escolhido.`}
      acoes={
        <Button
          bloco
          carregando={convidar.isPending}
          onClick={() => {
            setTentou(true);
            if (erros.nome || erros.celular) return;
            convidar.mutate(
              { nome: nome.trim(), celular: digitos, perfil },
              {
                onSuccess: (m) => {
                  mostrar({ texto: `Convite enviado para ${m.nome}.`, tom: 'sucesso' });
                  fechar();
                },
              },
            );
          }}
        >
          ENVIAR CONVITE
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <Field
          rotulo="Nome e sobrenome"
          value={nome}
          autoComplete="name"
          onChange={(e) => setNome(e.target.value)}
          erro={tentou ? erros.nome : undefined}
        />
        <Field
          rotulo="Celular com DDD"
          inputMode="tel"
          autoComplete="tel"
          value={celular}
          placeholder="11 98765-4321"
          onChange={(e) => setCelular(e.target.value)}
          erro={tentou ? erros.celular : undefined}
        />
        <OptionPills
          rotulo="Perfil"
          opcoes={PERFIS.map((p) => ({ valor: p, rotulo: NOME_DO_PERFIL[p] }))}
          valor={perfil}
          aoMudar={setPerfil}
        />
        {convidar.isError ? (
          <Banner tom="perigo" anunciar>
            {textoDoErro(convidar.error)}
          </Banner>
        ) : null}
      </div>
    </Sheet>
  );
}
