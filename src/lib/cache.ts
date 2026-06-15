type CacheEntry<T> = {
  value: T;
  expiresAt: number;
};

type CacheAdapter = {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds: number): Promise<void>;
};

class MemoryCache implements CacheAdapter {
  private store = new Map<string, CacheEntry<unknown>>();

  async get<T>(key: string) {
    const entry = this.store.get(key);
    if (!entry) return null;
    if (entry.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return entry.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number) {
    this.store.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  }
}

class UpstashRedisCache implements CacheAdapter {
  constructor(
    private readonly url: string,
    private readonly token: string
  ) {}

  async get<T>(key: string) {
    const res = await fetch(`${this.url}/get/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${this.token}` },
      cache: "no-store"
    });
    if (!res.ok) return null;
    const payload = (await res.json()) as { result?: string | null };
    if (!payload.result) return null;
    return JSON.parse(payload.result) as T;
  }

  async set<T>(key: string, value: T, ttlSeconds: number) {
    await fetch(`${this.url}/setex/${encodeURIComponent(key)}/${ttlSeconds}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify(JSON.stringify(value)),
      cache: "no-store"
    });
  }
}

const memoryCache = new MemoryCache();

export function getCacheAdapter(): CacheAdapter {
  if (process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN) {
    return new UpstashRedisCache(
      process.env.UPSTASH_REDIS_REST_URL,
      process.env.UPSTASH_REDIS_REST_TOKEN
    );
  }
  return memoryCache;
}

export async function withCache<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<{ data: T; cache: "hit" | "miss"; refreshedAt: string }> {
  const adapter = getCacheAdapter();
  const cached = await adapter.get<{ data: T; refreshedAt: string }>(key);
  if (cached) {
    return { ...cached, cache: "hit" };
  }

  const data = await loader();
  const refreshedAt = new Date().toISOString();
  await adapter.set(key, { data, refreshedAt }, ttlSeconds);
  return { data, cache: "miss", refreshedAt };
}
