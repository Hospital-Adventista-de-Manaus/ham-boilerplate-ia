import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerModule } from '@nestjs/throttler';
import { CfThrottlerGuard } from './common/cf-throttler.guard';
import { HealthModule } from './health/health.module';
import { HelloModule } from './hello/hello.module';

// Rate limit configurável por env (padrão: 120 req / 60 s por IP).
const THROTTLE_TTL_MS = Number(process.env.THROTTLE_TTL ?? 60) * 1000;
const THROTTLE_LIMIT = Number(process.env.THROTTLE_LIMIT ?? 120);

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env.local', '.env'],
    }),
    ThrottlerModule.forRoot([{ ttl: THROTTLE_TTL_MS, limit: THROTTLE_LIMIT }]),
    HealthModule,
    HelloModule,
  ],
  providers: [
    // Rate limiting global, com o IP real do cliente atrás da Cloudflare (Tunnel).
    { provide: APP_GUARD, useClass: CfThrottlerGuard },
  ],
})
export class AppModule {}
