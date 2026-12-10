import { permissoesEfetivas, type Academia, type Sessao } from '@burpay/contracts';

/**
 * Página de teste da Fase 1: mostra academia, tema e perfil de cada grupo de rota.
 * Some quando as telas reais chegarem (Fases 3 a 7).
 */
export function PaginaDeTeste({
  grupo,
  academia,
  sessao,
}: {
  grupo: string;
  academia: Academia | null;
  sessao: Sessao | null;
}) {
  const linhas: [string, string][] = academia
    ? [
        ['Academia', academia.marca.nome],
        [
          'Endereço',
          `${academia.endereco.modo} · ${academia.endereco.slug} · ${academia.endereco.codigo}`,
        ],
        ['Tema', academia.marca.tema],
        ['Cantos', academia.marca.cantos],
      ]
    : [['Marca', 'Plataforma Burpay Gym']];
  linhas.push(['Perfil', sessao ? `${sessao.nome} · ${sessao.perfilAtivo}` : 'sem sessão']);
  if (sessao) linhas.push(['Permissões', [...permissoesEfetivas(sessao)].join(', ')]);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col gap-6 p-5">
      <header className="flex flex-col gap-1">
        <p className="text-overline text-text-muted uppercase">Página de teste · {grupo}</p>
        <h1 className="font-display text-title-1 uppercase" data-testid="titulo">
          {academia ? academia.marca.nome : 'Burpay Gym'}
        </h1>
        <p className="text-body text-text-muted">Menos planilha, mais burpee.</p>
      </header>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-card border border-border bg-surface p-4">
        {linhas.map(([rotulo, valor]) => (
          <div key={rotulo} className="contents">
            <dt className="text-caption text-text-muted">{rotulo}</dt>
            <dd
              className="text-body-strong break-words"
              data-testid={`teste-${rotulo.toLowerCase()}`}
            >
              {valor}
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-3">
        <span className="inline-flex h-14 items-center rounded-ctl bg-accent px-5 font-display text-label text-on-accent uppercase">
          Cor de ação
        </span>
        <span className="inline-flex h-14 items-center rounded-ctl border border-border-strong px-5 text-body-strong text-accent-ink">
          Texto na cor
        </span>
      </div>
    </main>
  );
}
