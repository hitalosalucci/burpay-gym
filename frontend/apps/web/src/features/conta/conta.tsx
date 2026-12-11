'use client';

import type { ReactNode } from 'react';
import type { CorAvatar, StatusAssinatura } from '@burpay/contracts';
import { useRouter } from 'next/navigation';
import { useQueryState } from 'nuqs';
import { literalNaUrl } from '@/lib/url/parametros';
import { Avatar, Button, Carregando, Sheet, Skeleton, StatusChip, useToast } from '@burpay/ui';
import { Ajuda, Avancar, Chama, Estrela, Halter, Pessoa, Sino, Trocar } from '@burpay/ui/icones';
import { formatarData, formatarMesPorExtenso, formatarReais } from '@burpay/ui/formatos';
import { useSemana } from '@/data/agenda/agenda.hooks';
import { useDadosDaConta } from '@/data/conta/conta.hooks';
import { useEventos } from '@/data/eventos/eventos.hooks';
import { useMeuPlano } from '@/data/planos/planos.hooks';
import { useSair, useSessao } from '@/data/sessao/sessao.hooks';
import { useRecordes } from '@/data/treinos/treinos.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { LinkAcademia, useRotaDaAcademia } from '@/lib/endereco/link-academia';
import { textoDoErro } from '@/lib/erros';
import { EscolhaDeTema } from '../abertura/escolha-de-tema';
import { CascaDoAluno } from '../aluno/casca';
import { ROTULO_DO_PERIODO, meioDia } from '../plano/apresentacao';
import { NOME_DO_PERFIL } from '@/lib/acesso';

/** /account: quem você é, seu plano e as opções da conta. */
export function Conta() {
  const { academia } = useAcademiaAtual();
  const sessao = useSessao();
  const dados = useDadosDaConta();
  const semana = useSemana();
  const recordes = useRecordes();
  const eventos = useEventos();
  const sair = useSair();
  const router = useRouter();
  const rota = useRotaDaAcademia();
  const { mostrar } = useToast();
  const [folha, setFolha] = useQueryState('sheet', literalNaUrl(['ajuda'] as const));
  const s = sessao.data;
  const inscricoes = eventos.data?.filter((e) => e.minhaInscricao).length ?? 0;

  return (
    <CascaDoAluno aba="conta" className="gap-5">
      <header className="flex items-center gap-3.5">
        {s ? (
          <Avatar nome={s.nome} iniciais={s.iniciais} cor={s.corAvatar as CorAvatar} tamanho={56} />
        ) : (
          <Skeleton className="size-14 rounded-full" />
        )}
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-display text-[26px] leading-none font-extrabold uppercase">
            {s?.nome}
          </span>
          <span className="text-[14px] text-text-muted">
            {dados.data
              ? `Aluno da ${academia.marca.nome} desde ${formatarMesPorExtenso(meioDia(dados.data.desde))}`
              : ' '}
          </span>
        </span>
      </header>

      <ResumoDoPlano />

      <nav aria-label="Opções da conta" className="flex flex-col">
        <Linha para="/account/details" icone={<Pessoa tamanho={20} />} rotulo="Meus dados" />
        <Linha
          para="/account/goal"
          icone={<Chama tamanho={20} />}
          rotulo="Meta semanal"
          valor={semana.data ? `${semana.data.meta} treinos` : undefined}
        />
        <Linha para="/account/preferences" icone={<Sino tamanho={20} />} rotulo="Notificações" />
        <Linha
          para="/progress/records"
          icone={<Halter tamanho={20} />}
          rotulo="Recordes"
          valor={recordes.data?.length ? String(recordes.data.length) : undefined}
        />
        <Linha
          para="/events"
          icone={<Estrela tamanho={20} />}
          rotulo="Eventos"
          valor={
            inscricoes ? (inscricoes === 1 ? '1 inscrição' : `${inscricoes} inscrições`) : undefined
          }
        />
        {s && s.perfis.length > 1 ? (
          <Linha
            para="/account/profile"
            icone={<Trocar tamanho={20} />}
            rotulo="Trocar de perfil"
            valor={NOME_DO_PERFIL[s.perfilAtivo as keyof typeof NOME_DO_PERFIL]}
          />
        ) : null}
        <button
          type="button"
          onClick={() => void setFolha('ajuda')}
          className="flex min-h-14 cursor-pointer items-center gap-3.5 border-0 border-b border-solid border-border bg-transparent p-0 text-left font-body text-[16px] text-text"
        >
          <span className="text-text-muted">
            <Ajuda tamanho={20} />
          </span>
          <span className="flex-1">Ajuda e termos</span>
          <Avancar tamanho={18} className="text-text-muted" />
        </button>
      </nav>

      <EscolhaDeTema />

      <Button
        variante="fantasma"
        bloco
        className="text-danger"
        carregando={sair.isPending}
        onClick={() =>
          sair.mutate(undefined, {
            onSuccess: () => router.replace(rota('/sign-in')),
            onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }),
          })
        }
      >
        Sair da conta
      </Button>

      <Sheet
        aberta={folha === 'ajuda'}
        aoMudar={(a) => (a ? null : void setFolha(null))}
        titulo="AJUDA E TERMOS"
        descricao={`Dúvidas sobre aula, plano ou pagamento? Fale com a recepção da ${academia.marca.nomeCurto}.`}
      >
        <ul className="m-0 flex list-none flex-col gap-3 p-0 text-[15px] leading-[1.45]">
          <li>
            <strong className="font-semibold">Check-in:</strong>{' '}
            <span className="text-text-muted">
              abre antes da aula e fecha no prazo de cancelamento. Para desistir, cancele pela
              agenda.
            </span>
          </li>
          <li>
            <strong className="font-semibold">Plano:</strong>{' '}
            <span className="text-text-muted">
              suba de plano pelo app. Para descer, a troca vale na renovação.
            </span>
          </li>
          <li>
            <strong className="font-semibold">Seus dados:</strong>{' '}
            <span className="text-text-muted">
              ficam com a {academia.marca.nomeCurto} e com o Burpay Gym, só para o app funcionar.
            </span>
          </li>
        </ul>
      </Sheet>
    </CascaDoAluno>
  );
}

function Linha({
  para,
  icone,
  rotulo,
  valor,
}: {
  para: string;
  icone: ReactNode;
  rotulo: string;
  valor?: string;
}) {
  return (
    <LinkAcademia
      href={para}
      className="flex min-h-14 items-center gap-3.5 border-b border-solid border-border text-[16px] text-text no-underline"
    >
      <span className="text-text-muted">{icone}</span>
      <span className="flex-1">{rotulo}</span>
      {valor ? <span className="text-[14px] text-text-muted">{valor}</span> : null}
      <Avancar tamanho={18} className="text-text-muted" />
    </LinkAcademia>
  );
}

function ResumoDoPlano() {
  const meu = useMeuPlano();
  if (meu.isPending) {
    return (
      <Carregando rotulo="Carregando seu plano">
        <Skeleton className="h-32 w-full rounded-card" />
      </Carregando>
    );
  }
  const a = meu.data?.assinatura;
  const p = meu.data?.plano;
  if (!a || !p || a.status === 'encerrada') {
    return (
      <section className="flex items-center justify-between gap-3 rounded-card border border-solid border-border bg-surface p-4">
        <span className="font-semibold">Você está sem plano</span>
        <Button tamanho="pequeno" render={<LinkAcademia href="/sign-up/plan" />}>
          ESCOLHER
        </Button>
      </section>
    );
  }
  const preco = p.precos.find((x) => x.periodo === a.periodo) ?? p.precos[0]!;
  const tom =
    a.status === 'ativa'
      ? 'sucesso'
      : a.status === 'atrasada'
        ? 'atencao'
        : a.status === 'bloqueada'
          ? 'perigo'
          : 'neutro';
  const situacao: Record<StatusAssinatura, string> = {
    ativa: 'Em dia',
    atrasada: 'Atrasada',
    bloqueada: 'Bloqueada',
    cancelada: 'Cancelada',
    pendente: 'Na recepção',
    encerrada: 'Encerrada',
  };
  const linha =
    a.status === 'cancelada'
      ? `Você treina até ${a.acessoAte ? formatarData(meioDia(a.acessoAte)) : 'o fim do período'}`
      : a.proximoVencimento
        ? `${formatarReais(preco.totalCentavos)} · renova em ${formatarData(meioDia(a.proximoVencimento))}${a.metodo === 'cartao' && a.cartaoFinal ? ` no cartão final ${a.cartaoFinal}` : ''}`
        : formatarReais(preco.totalCentavos);
  return (
    <section
      aria-label="Plano"
      className="flex flex-col gap-1.5 rounded-card border border-solid border-border bg-surface p-4"
    >
      <div className="flex items-center justify-between">
        <span className="text-[12px] font-semibold tracking-[1px] text-text-muted">SEU PLANO</span>
        <StatusChip tom={tom}>{situacao[a.status]}</StatusChip>
      </div>
      <span className="font-display text-[24px] leading-none font-extrabold uppercase">
        {p.nome} · {ROTULO_DO_PERIODO[a.periodo]}
      </span>
      <span className="text-[14px] text-text-muted">{linha}</span>
      <div className="flex gap-2 pt-1.5">
        <Button tamanho="pequeno" render={<LinkAcademia href="/plan" />}>
          {a.status === 'atrasada' || a.status === 'bloqueada' ? 'PAGAR AGORA' : 'VER PLANO'}
        </Button>
        {a.status === 'ativa' ? (
          <Button
            tamanho="pequeno"
            variante="secundario"
            render={<LinkAcademia href="/plan/change" />}
          >
            Subir de plano
          </Button>
        ) : null}
      </div>
    </section>
  );
}
