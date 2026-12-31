import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

/**
 * Rate limiting com o IP REAL do cliente.
 *
 * Atrás da Cloudflare + proxy (Traefik/Coolify), `req.ip` seria o IP do proxy,
 * fazendo todos os usuários dividirem o mesmo balde. Aqui o rastreio usa, nesta
 * ordem: `CF-Connecting-IP` (a Cloudflare define e o cliente não forja),
 * depois o primeiro IP de `X-Forwarded-For`, e por fim `req.ip`.
 */
@Injectable()
export class CfThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const headers = (req.headers ?? {}) as Record<string, string | string[]>;

    const cf = headers['cf-connecting-ip'];
    if (typeof cf === 'string' && cf.trim()) return cf.trim();

    const xff = headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.trim()) {
      return xff.split(',')[0].trim();
    }

    return (req.ip as string) ?? 'unknown';
  }
}
