// /health é PÚBLICO (healthcheck do Coolify/Docker). Mantido mínimo de
// propósito: não divulga versão/build/ambiente, para o atacante não enumerar
// versões de execução. Build/versão para diagnóstico vão em endpoint autenticado.
export interface HealthCheck {
  status: 'ok' | 'degraded' | 'down';
  uptime: number;
  timestamp: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

export * from './hello';
export * from './versao';
