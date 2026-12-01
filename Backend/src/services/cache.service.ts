interface CacheEntry<T> {
  data: T;
  expiresAt: number;
  updatedAt: string;
}

class CacheService {
  private store = new Map<string, CacheEntry<unknown>>();

  get<T>(key: string): T | null {
    const entry = this.store.get(key);
    if (!entry) {
      return null;
    }

    if (Date.now() > entry.expiresAt) {
      this.store.delete(key);
      return null;
    }

    return entry.data as T;
  }

  updatedAt(key: string): string | null {
    return this.store.get(key)?.updatedAt ?? null;
  }

  set<T>(key: string, data: T, ttlSeconds: number): void {
    this.store.set(key, {
      data,
      updatedAt: new Date().toISOString(),
      expiresAt: Date.now() + ttlSeconds * 1000,
    });
  }
}

export const cacheService = new CacheService();
