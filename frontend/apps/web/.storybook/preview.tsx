import type { CSSProperties } from 'react';
import type { Decorator, Preview } from '@storybook/nextjs-vite';
import { academias } from '@burpay/mocks';
import { calcularMarca, type Cantos, type EntradaMarca, type Tema } from '@burpay/tokens';
import { barlow, barlowCondensed } from '../src/app/fontes';
import '../src/styles/global.css';

const MARCAS: Record<string, EntradaMarca> = Object.fromEntries(
  academias.map((a) => [a.endereco.slug, a.marca]),
);

/** Aplica calcularMarca no contêiner da história, igual ao root layout da academia (ADR 0009). */
const comMarca: Decorator = (Story, ctx) => {
  const g = ctx.globals as {
    academia?: string;
    tema?: Tema | '';
    cantos?: Cantos | '';
    cor?: string;
  };
  const base =
    g.academia === 'personalizada'
      ? MARCAS.usinabox!
      : (MARCAS[g.academia ?? ''] ?? MARCAS.usinabox!);
  const marca = calcularMarca({
    ...base,
    corPrincipal: g.academia === 'personalizada' && g.cor ? g.cor : base.corPrincipal,
    tema: g.tema || base.tema,
    cantos: g.cantos || base.cantos,
  });
  return (
    <div
      data-theme={marca.tema}
      data-corners={marca.atributoCantos}
      style={marca.variaveis as CSSProperties}
      className={`${barlow.variable} ${barlowCondensed.variable} min-h-dvh bg-bg p-4 font-body text-text`}
    >
      <Story />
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
