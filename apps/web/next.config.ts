import type { NextConfig } from 'next';

// Cabeçalhos de segurança aplicados a todas as rotas.
// HSTS: sem `preload` de propósito — só habilite após confirmar que TODOS os
// subdomínios de ham.org.br servem HTTPS. `includeSubDomains` já cobre o host.
const securityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(self), microphone=(self), geolocation=(self), browsing-topics=()',
  },
  // Protege contra clickjacking na camada CSP (complementa X-Frame-Options).
  // Para uma CSP completa (script-src etc.), adote nonce por request antes.
  { key: 'Content-Security-Policy', value: "frame-ancestors 'self'" },
];

const nextConfig: NextConfig = {
  output: 'standalone',
  reactStrictMode: true,
  poweredByHeader: false,
  transpilePackages: ['@app/shared-types'],
  typedRoutes: true,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
