export interface HealthCheck {
  status: 'ok' | 'degraded' | 'down';
  uptime: number;
  timestamp: string;
  /**
   * NÃO exponha versão/build/ambiente no /health PÚBLICO — isso entrega ao
   * atacante as versões de execução. Se precisar, sirva atrás de autenticação
   * num endpoint interno.
   */
  version?: string;
  /** Id do build da API (commit do deploy ou carimbo AAMMDD.HHMM). */
  build?: string;
}

export interface ApiError {
  statusCode: number;
  message: string;
  error?: string;
}

export * from './hello';
export * from './versao';
