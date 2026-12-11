import { useLayoutEffect, type CSSProperties, type ReactNode } from 'react';
import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { academias } from '@burpay/mocks';
import { calcularMarca, type Cantos, type EntradaMarca, type Tema } from '@burpay/tokens';
import { barlow, barlowCondensed } from '../src/app/fontes';
import '../src/styles/global.css';

const MARCAS: Record<string, EntradaMarca> = Object.fromEntries(
  academias.map((a) => [a.endereco.slug, a.marca]),
);

interface Globais {
  academia?: string;
  tema?: Tema | '';
  cantos?: Cantos | '';
  cor?: string;
}

/** Leva a marca também ao <html>, como no app: folhas, modais e toasts abrem em portal no <body>. */
function NoDocumento({ entrada }: { entrada: EntradaMarca }) {
  useLayoutEffect(() => {
    const marca = calcularMarca(entrada);
    const html = document.documentElement;
    html.dataset.theme = marca.tema;
    if (marca.atributoCantos) html.dataset.corners = marca.atributoCantos;
    else delete html.dataset.corners;
    for (const [k, v] of Object.entries(marca.variaveis)) html.style.setProperty(k, v);
    html.classList.add(barlow.variable, barlowCondensed.variable);
    document.body.classList.add('font-body', 'text-text', 'bg-bg');
  }, [entrada]);
  return null;
}

function Moldura({ entrada, children }: { entrada: EntradaMarca; children: ReactNode }) {
  const marca = calcularMarca(entrada);
  return (
    <div
      data-theme={marca.tema}
      data-corners={marca.atributoCantos}
      style={marca.variaveis as CSSProperties}
      className={`${barlow.variable} ${barlowCondensed.variable} bg-bg p-4 font-body text-text`}
    >
      {children}
    </div>
  );
}

/**
 * Aplica calcularMarca no contêiner da história, igual ao root layout da academia (ADR 0009).
 * Com `parameters.tresAcademias`, mostra a mesma história nas três academias de exemplo, lado a lado.
 */
const comMarca: Decorator = (Story, ctx) => {
  if (ctx.parameters.tresAcademias) {
    return (
      <div className="grid min-h-dvh grid-cols-1 md:grid-cols-3">
        {academias.map((a) => (
          <section key={a.id} aria-label={a.marca.nome}>
            <Moldura entrada={a.marca}>
              <Story />
            </Moldura>
          </section>
        ))}
      </div>
    );
  }
  const g = ctx.globals as Globais;
  const base =
    g.academia === 'personalizada'
      ? MARCAS.usinabox!
      : (MARCAS[g.academia ?? ''] ?? MARCAS.usinabox!);
  return (
    <div className="min-h-dvh bg-bg">
      <NoDocumento
        entrada={{
          ...base,
          corPrincipal: g.academia === 'personalizada' && g.cor ? g.cor : base.corPrincipal,
          tema: g.tema || base.tema,
          cantos: g.cantos || base.cantos,
        }}
      />
      <Moldura
        entrada={{
          ...base,
          corPrincipal: g.academia === 'personalizada' && g.cor ? g.cor : base.corPrincipal,
          tema: g.tema || base.tema,
          cantos: g.cantos || base.cantos,
        }}
      >
        <Story />
      </Moldura>
    </div>
  );
};

const preview: Preview = {
  decorators: [comMarca],
  globalTypes: {
    academia: {
      description: 'Academia de exemplo',
      toolbar: {
        title: 'Academia',
        icon: 'paintbrush',
        items: [
          { value: 'usinabox', title: 'Usina Box (escuro, lima)' },
          { value: 'mare', title: 'Academia Maré (claro, laranja, arredondado)' },
          { value: 'forja', title: 'Forja Barbell Club (escuro, vermelho, suave)' },
          { value: 'personalizada', title: 'Personalizada (cor livre)' },
        ],
        dynamicTitle: true,
      },
    },
    tema: {
      description: 'Força o tema',
      toolbar: {
        title: 'Tema',
        icon: 'mirror',
        items: [
          { value: '', title: 'Da academia' },
          { value: 'escuro', title: 'Escuro' },
          { value: 'claro', title: 'Claro' },
        ],
        dynamicTitle: true,
      },
    },
    cantos: {
      description: 'Força os cantos',
      toolbar: {
        title: 'Cantos',
        icon: 'component',
        items: [
          { value: '', title: 'Da academia' },
          { value: 'retos', title: 'Retos' },
          { value: 'suaves', title: 'Suaves' },
          { value: 'arredondados', title: 'Arredondados' },
        ],
        dynamicTitle: true,
      },
    },
    cor: { description: 'Cor principal da academia personalizada' },
  },
  initialGlobals: { academia: 'usinabox', tema: '', cantos: '', cor: '#3D5AFE' },
  parameters: {
    layout: 'fullscreen',
    a11y: { test: 'error' },
    viewport: {
      options: {
        iphoneSE: {
          name: 'iPhone SE',
          styles: { width: '375px', height: '667px' },
          type: 'mobile',
        },
        iphone15: {
          name: 'iPhone 15',
          styles: { width: '393px', height: '852px' },
          type: 'mobile',
        },
        pixel7: { name: 'Pixel 7', styles: { width: '412px', height: '915px' }, type: 'mobile' },
        desktop: {
          name: 'Desktop 1440',
          styles: { width: '1440px', height: '900px' },
          type: 'desktop',
        },
      },
    },
    controls: { expanded: true },
  },
};

export default preview;
