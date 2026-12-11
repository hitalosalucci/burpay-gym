import { createSerwistRoute } from '@serwist/turbopack';

/** Gera o service worker no build (@serwist/turbopack, ADR 0005). Servido em /sw.js. */
export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: 'src/sw/sw.ts',
    useNativeEsbuild: true,
  },
);
