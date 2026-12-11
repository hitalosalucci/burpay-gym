import { createSerwistRoute } from '@serwist/turbopack';

/** Gera o service worker no build (@serwist/turbopack, ADR 0005). Servido em /sw.js. */
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: 'src/sw/sw.ts',
    useNativeEsbuild: true,
    // Build e public/ (marcas, ícones) no pré-cache, com as fontes: o app instalado abre completo.
    globPatterns: [
      '.next/static/**/*.{js,css,html,ico,png,svg,webp,avif,jpg,jpeg,gif,json,webmanifest,woff,woff2}',
      'public/**/*',
    ],
  },
);
