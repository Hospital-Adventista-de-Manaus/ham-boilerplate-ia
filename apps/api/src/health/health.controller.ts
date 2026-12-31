import { Controller, Get } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import type { HealthCheck } from '@app/shared-types';

@SkipThrottle()
@Controller('health')
export class HealthController {
  private readonly bootedAt = Date.now();

  // Resposta mínima de propósito: não divulga versão, build nem ambiente.
  // Um atacante não deve conseguir enumerar versões de execução pelo /health.
  @Get()
  check(): HealthCheck {
    return {
      status: 'ok',
      uptime: Math.floor((Date.now() - this.bootedAt) / 1000),
      timestamp: new Date().toISOString(),
    };
  }
}
