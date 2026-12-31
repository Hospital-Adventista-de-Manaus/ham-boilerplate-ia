# Segurança

> Lista mínima. Não substitui review humana.

## Segredos

- **Nada de segredo no Git.** `.env` está no `.gitignore`. `.env.example` é o único arquivo de env versionado.
- **Em produção:** todas as variáveis ficam nas configs do Coolify (criptografadas no banco do Coolify).
- **Rotacione** chaves quando alguém com acesso sair do time.

## CORS

- API libera **apenas** origens listadas em `CORS_ORIGINS` (env, vírgula).
- Em prod, **nunca** use `*`. Liste explicitamente os domínios do front.

## Headers HTTP

Já aplicados no código, em toda resposta:

- **Web (`apps/web/next.config.ts`):** `headers()` com HSTS, `X-Content-Type-Options: nosniff`,
  `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy` e CSP `frame-ancestors`.
  `poweredByHeader: false` remove o `X-Powered-By`.
- **API (`apps/api/src/main.ts`):** middleware com `nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy: no-referrer`, HSTS e CSP `frame-ancestors 'none'`; `disable('x-powered-by')`.

> Evitamos `helmet()` com defaults na API de propósito: ele manda
> `Cross-Origin-Resource-Policy: same-origin`, que **quebraria** as chamadas do front
> (origem diferente da API). Se for adotar helmet, configure `crossOriginResourcePolicy`
> para `cross-origin` e revise a CSP.

Para uma CSP completa no front (`script-src` etc.), adote **nonce por request** antes de
restringir — uma CSP estrita sem nonce quebra o Next.js.

## Rate limiting

- Global, via `@nestjs/throttler` (`apps/api/src/app.module.ts`). Padrão: **120 req / 60 s por IP**,
  configurável por `THROTTLE_TTL` e `THROTTLE_LIMIT`.
- O IP do cliente vem de **`CF-Connecting-IP`** (`CfThrottlerGuard`), correto atrás do
  **Cloudflare Tunnel** — `req.ip`/`X-Forwarded-For` na origem seriam o IP do `cloudflared`.
- O `/health` é isento (`@SkipThrottle`) para não barrar healthcheck/monitoração.
- Endpoints de login/auth devem receber um limite **mais apertado** (`@Throttle`) quando criados.

## Inputs

- **Toda** request da API valida o body com `class-validator` via DTO.
- `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` (em `main.ts`)
  descarta e **rejeita** (400) requests com campos não-declarados.
- Frontend valida antes de enviar (UX), mas **a fonte da verdade é a API**.

## Autenticação (quando adicionar)

- Use JWT em cookie **HttpOnly + Secure + SameSite=Lax** (não localStorage).
- Tokens com TTL curto (1h) + refresh token rotativo.
- Hash de senha com `argon2` ou `bcrypt` (cost ≥ 12).

## SQL / DB

- Use ORM/Query builder (Prisma, Drizzle, TypeORM) — nunca string-concat de SQL.
- Migrations versionadas no repo.
- Backup automatizado configurado no Coolify (databases têm setting próprio).

## Dependências

- `pnpm audit --audit-level high` roda na CI (passo informativo, não bloqueia).
- Roda `pnpm audit` antes de release significativo.
- Dependabot/Renovate recomendado para PRs automáticos de update.
- **Next.js:** manter atualizado — versões < 14.2.25 / 15.2.3 têm o CVE-2025-29927
  (bypass de middleware). O boilerplate usa a linha 16.x.

## Logs

- **Não logue** senhas, tokens, CPF, dados de cartão.
- Logs estruturados em JSON em produção (use `nestjs-pino` quando precisar).

## Em caso de incidente

1. Rotacione segredos no Coolify.
2. Force redeploy.
3. Investigue logs (Coolify guarda, mas também replique pra um sink externo se for crítico).
4. Documente o incidente num arquivo `docs/incidents/YYYY-MM-DD-slug.md`.
