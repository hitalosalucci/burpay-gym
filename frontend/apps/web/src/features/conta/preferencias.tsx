'use client';

import type { PreferenciasDeAviso } from '@burpay/contracts';
import { Carregando, OptionPills, Skeleton, Toggle, useToast } from '@burpay/ui';
import { usePreferencias, useSalvarPreferencias } from '@/data/conta/conta.hooks';
import { useAcademiaAtual } from '@/lib/academia/contexto';
import { textoDoErro } from '@/lib/erros';
import { ErroDaTela, TelaInterna, TopoDaTela } from '../aluno/estados';

type Chave = Exclude<keyof PreferenciasDeAviso, 'antecedenciaMin'>;
interface Item {
  chave: Chave;
  rotulo: string;
  descricao: string;
}

const ANTECEDENCIAS = [
  { valor: '30', rotulo: '30 min' },
  { valor: '60', rotulo: '1 h' },
  { valor: '120', rotulo: '2 h' },
] as const;

/** /account/preferences: o que avisar no celular. Cobrança sempre chega. */
export function Preferencias() {
  const { academia } = useAcademiaAtual();
  const prefs = usePreferencias();
  const salvar = useSalvarPreferencias();
  const { mostrar } = useToast();

  const grupos: { titulo: string; itens: Item[] }[] = [
    {
      titulo: 'AULAS',
      itens: [
        {
          chave: 'lembrete',
          rotulo: 'Lembrete antes da aula',
          descricao: academia.tipo === 'box' ? 'Com o WOD do dia' : 'Com a ficha do dia',
        },
        {
          chave: 'fila',
          rotulo: 'Vaga liberada na fila',
          descricao: 'Você entra sozinho e é avisado',
        },
        {
          chave: 'mudanca',
          rotulo: 'Aula cancelada ou mudou',
          descricao: 'Coach, horário ou sala',
        },
      ],
    },
    {
      titulo: academia.tipo === 'box' ? 'BOX' : 'ACADEMIA',
      itens: [
        {
          chave: 'geral',
          rotulo: `Avisos da ${academia.marca.nomeCurto}`,
          descricao: 'Feriados e mudanças de horário',
        },
        { chave: 'eventos', rotulo: 'Eventos', descricao: 'Inscrições abertas e lembrete do dia' },
      ],
    },
    {
      titulo: 'TREINO',
      itens: [
        ...(academia.tipo === 'box'
          ? [{ chave: 'wod' as const, rotulo: 'WOD publicado', descricao: 'Na véspera, às 20h' }]
          : []),
        ...(academia.regras.conquistas
          ? [
              {
                chave: 'conquistas' as const,
                rotulo: 'Conquistas',
                descricao: 'Anilha nova e recorde pessoal',
              },
            ]
          : []),
        ...(academia.regras.ranking
          ? [
              {
                chave: 'ranking' as const,
                rotulo: 'Ranking do mês',
                descricao: 'Sua posição no fim do mês',
              },
            ]
          : []),
      ],
    },
  ];

  function mudar(p: PreferenciasDeAviso) {
    salvar.mutate(p, { onError: (e) => mostrar({ texto: textoDoErro(e), tom: 'erro' }) });
  }

  return (
    <TelaInterna>
      <TopoDaTela voltar="/account" rotuloVoltar="Voltar para a conta" titulo="Notificações" />
      {prefs.isPending ? (
        <Carregando rotulo="Carregando suas preferências">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </Carregando>
      ) : prefs.isError ? (
        <ErroDaTela
          titulo="Não deu para abrir as notificações."
          erro={prefs.error}
          refazer={() => void prefs.refetch()}
        />
      ) : (
        <>
          {grupos
            .filter((g) => g.itens.length)
            .map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className="flex flex-col gap-1">
                <h2 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted">
                  {g.titulo}
                </h2>
                {g.itens.map((i) => (
                  <div
                    key={i.chave}
                    className="flex flex-col gap-2 border-b border-solid border-border py-2"
                  >
                    <Toggle
                      rotulo={i.rotulo}
                      descricao={i.descricao}
                      checked={prefs.data[i.chave]}
                      aoMudar={(v) => mudar({ ...prefs.data, [i.chave]: v })}
                    />
                    {i.chave === 'lembrete' && prefs.data.lembrete ? (
                      <OptionPills
                        rotulo="Antecedência do lembrete"
                        layout="faixa"
                        valor={String(prefs.data.antecedenciaMin) as '30' | '60' | '120'}
                        aoMudar={(v) =>
                          mudar({ ...prefs.data, antecedenciaMin: Number(v) as 30 | 60 | 120 })
                        }
                        opcoes={ANTECEDENCIAS}
                      />
                    ) : null}
                  </div>
                ))}
              </section>
            ))}
          <section aria-label="Pagamento" className="flex flex-col gap-1">
            <h2 className="m-0 text-[12px] font-semibold tracking-[1px] text-text-muted">
              PAGAMENTO
            </h2>
            <div className="border-b border-solid border-border py-2">
              <Toggle
                rotulo="Vencimento e cobrança"
                descricao="Sempre ligado: 3 dias antes e no dia"
                checked
                disabled
              />
            </div>
          </section>
          <p className="m-0 text-[13px] text-text-muted">Avisos de cobrança sempre chegam.</p>
        </>
      )}
    </TelaInterna>
  );
}
