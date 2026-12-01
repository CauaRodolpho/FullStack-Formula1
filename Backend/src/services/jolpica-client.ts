import { env } from '../config/env';
import { AppError } from '../middlewares/error.middleware';

class JolpicaClient {
  private readonly pending = new Map<string, Promise<unknown>>();

  async get<T>(path: string): Promise<T> {
    const existingRequest = this.pending.get(path);

    if (existingRequest) {
      return existingRequest as Promise<T>;
    }

    const request = this.request(path);
    this.pending.set(path, request);

    try {
      // O formato é descrito pelos tipos do provedor e validado nos mapeadores de domínio.
      return (await request) as T;
    } finally {
      this.pending.delete(path);
    }
  }

  private async request(path: string): Promise<unknown> {
    try {
      for (let attempt = 0; attempt < 2; attempt++) {
        const response = await fetch(`${env.f1ApiBaseUrl}${path}`, {
          signal: AbortSignal.timeout(6000),
          headers: { Accept: 'application/json', 'User-Agent': 'ApexMetrics/1.0' },
        });

        if (response.ok) {
          return await response.json();
        }

        if ([502, 503, 504].includes(response.status) && attempt === 0) {
          await new Promise((resolve) => setTimeout(resolve, 250));
          continue;
        }

        throw new AppError(
          response.status === 403
            ? 'A fonte de dados recusou esta consulta. Tente novamente mais tarde.'
            : 'A fonte de dados está temporariamente indisponível. Tente novamente.',
          502,
        );
      }

      throw new AppError('Não foi possível consultar a fonte de dados.', 503);
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }

      throw new AppError('Fonte de dados temporariamente indisponível. Tente novamente.', 503);
    }
  }
}

export const jolpicaClient = new JolpicaClient();
