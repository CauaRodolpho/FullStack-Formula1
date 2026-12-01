import { cacheService } from './cache.service';

class OpenF1Client {
  private readonly cacheKey = 'openf1:headshots';
  private pending: Promise<Record<string, string>> | null = null;

  async getDriverHeadshots(): Promise<Record<string, string>> {
    const cached = cacheService.get<Record<string, string>>(this.cacheKey);

    if (cached) {
      return cached;
    }

    if (this.pending) {
      return this.pending;
    }

    this.pending = this.loadDriverHeadshots();

    try {
      return await this.pending;
    } finally {
      this.pending = null;
    }
  }

  private async loadDriverHeadshots(): Promise<Record<string, string>> {
    try {
      const response = await fetch('https://api.openf1.org/v1/drivers?session_key=latest', {
        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        return {};
      }

      const drivers: unknown = await response.json();

      if (!Array.isArray(drivers)) {
        return {};
      }

      const headshots: Record<string, string> = {};

      for (const driver of drivers) {
        if (!this.isDriverWithHeadshot(driver)) {
          continue;
        }

        const acronym = driver.name_acronym.trim().toUpperCase();
        headshots[acronym] = driver.headshot_url.replace('1col', '4col');
      }

      cacheService.set(this.cacheKey, headshots, 86400);
      return headshots;
    } catch {
      // Retratos são opcionais: falhas da OpenF1 não devem impedir a classificação.
      // Não armazenamos esta falha no cache para permitir recuperação na próxima consulta.
      return {};
    }
  }

  private isDriverWithHeadshot(
    value: unknown,
  ): value is { name_acronym: string; headshot_url: string } {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const driver = value as Record<string, unknown>;

    if (
      typeof driver.name_acronym !== 'string' ||
      driver.name_acronym.trim().length === 0 ||
      typeof driver.headshot_url !== 'string'
    ) {
      return false;
    }

    try {
      const imageUrl = new URL(driver.headshot_url);
      return imageUrl.protocol === 'https:' && imageUrl.username === '' && imageUrl.password === '';
    } catch {
      return false;
    }
  }
}

export const openF1Client = new OpenF1Client();
