import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { Logger, ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

type SecurableResponse = { setHeader(name: string, value: string): void };

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);

  const port = config.get<number>('PORT', 3001);
  const corsOrigins = config
    .get<string>('CORS_ORIGINS', 'http://localhost:3000')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  // CORS: nunca liberar credenciais com origem curinga "*" (o navegador bloqueia
  // essa combinação e é um antipadrão). Com allowlist explícita, credenciais ok.
  const allowWildcard = corsOrigins.includes('*');
  app.enableCors({ origin: corsOrigins, credentials: !allowWildcard });

  // Esconde a tecnologia do servidor (remove "X-Powered-By: Express").
  const expressInstance = app.getHttpAdapter().getInstance();
  expressInstance.disable('x-powered-by');

  // Cabeçalhos de segurança em todas as respostas da API.
  expressInstance.use(
    (_req: unknown, res: SecurableResponse, next: () => void) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('X-Frame-Options', 'DENY');
      res.setHeader('Referrer-Policy', 'no-referrer');
      res.setHeader(
        'Strict-Transport-Security',
        'max-age=31536000; includeSubDomains',
      );
      res.setHeader('Content-Security-Policy', "frame-ancestors 'none'");
      next();
    },
  );

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.setGlobalPrefix('', { exclude: ['health'] });

  await app.listen(port, '0.0.0.0');
  Logger.log(`API listening on :${port}`, 'Bootstrap');
}

bootstrap();
