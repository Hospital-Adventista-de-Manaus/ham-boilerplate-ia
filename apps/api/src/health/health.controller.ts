import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { HealthCheck } from '@app/shared-types';

// Isento de rate limit: healthcheck do container e monitoração batem aqui.
// Resposta mínima de propósito — não divulga versão, build nem ambiente, para
// que um atacante não enumere as versões de execução pelo /health.
@SkipThrottle()
@Controller('health')
export class HealthController {
  private readonly bootedAt = Date.now();

  @Get()
  check(): HealthCheck {
    return {
      status: 'ok',
      uptime: Math.floor((Date.now() - this.bootedAt) / 1000),
      timestamp: new Date().toISOString(),
    };
  }
}
