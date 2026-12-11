import type { NextConfig } from 'next';
import { withSerwist } from '@serwist/turbopack';

const config: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@burpay/contracts', '@burpay/mocks', '@burpay/tokens', '@burpay/ui'],
  poweredByHeader: false,
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Abrir pelo IP da rede com subdomínio (ex.: forja.192.168.1.13.nip.io:3000, no celular).
  allowedDevOrigins: ['**.nip.io', '**.sslip.io'],
  // A rota de ícones lê do disco os ícones prontos das marcas (ADR 0023). Sem isso, na Vercel
  // eles ficam fora da função e o manifest perde os ícones (o app não instala).
  outputFileTracingIncludes: {
    '/**/icons/*': ['./public/marcas/*/icones/**/*'],
  },
  // Um service worker por origem, em /sw.js com escopo / (ADR 0005).
  async rewrites() {
    return { beforeFiles: [{ source: '/sw.js', destination: '/serwist/sw.js' }] };
  },
  async headers() {
    return [
      {
        source: '/sw.js',
        headers: [
          { key: 'Cache-Control', value: 'no-cache' },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
};

export default withSerwist(config);
