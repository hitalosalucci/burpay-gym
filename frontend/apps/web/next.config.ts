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
