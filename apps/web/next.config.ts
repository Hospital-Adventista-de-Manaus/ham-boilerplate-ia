import { execSync } from 'node:child_process';
import type { NextConfig } from 'next';

/** Nome do repositório (git remote origin) — identifica o projeto no selo de verificação do gestão-td.
 * Sem .git (build Docker), cai no `name` do package.json raiz. */
function repoName(): string {
  try {
    const url = execSync('git config --get remote.origin.url', { stdio: ['ignore', 'pipe', 'ignore'] })
      .toString()
      .trim();
    const nome = url.replace(/\.git$/, '').split(/[/:]/).pop();
    if (nome) return nome;
  } catch {
    // sem git/remote: usa o fallback abaixo
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('../../package.json') as { name?: string }).name ?? '';
  } catch {
    return '';
  }
}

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
  experimental: {
    typedRoutes: true,
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },
  env: {
    NEXT_PUBLIC_HAM_REPO: repoName(),
  },
};

export default nextConfig;
