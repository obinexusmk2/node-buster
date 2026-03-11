import type { BustOptions, BustResult, CacheStrategy, ICacheBuster } from './types';

/**
 * Stateless cache buster. Each instance is independent — no shared global state.
 *
 * The buster appends a `cacheBuster` query parameter to URLs/paths and returns
 * a `BustResult` object. Callers are responsible for any state they wish to track
 * (e.g., which modules have been loaded).
 */
export class CacheBuster implements ICacheBuster {
  private readonly defaultOptions: Required<Pick<BustOptions, 'strategy'>>;

  constructor(options: BustOptions = {}) {
    this.defaultOptions = {
      strategy: options.strategy ?? 'lru',
    };
  }

  /**
   * Generates a cache-busted URL by appending `?cacheBuster=<timestamp>`.
   * This is a pure, side-effect-free operation.
   */
  bust(url: string, overrides?: Partial<BustOptions>): BustResult {
    const strategy: CacheStrategy = overrides?.strategy ?? this.defaultOptions.strategy;
    const ttl = overrides?.ttl;
    const timestamp = Date.now();

    const separator = url.includes('?') ? '&' : '?';
    const bustedUrl = `${url}${separator}cacheBuster=${timestamp}`;

    const result: BustResult = {
      key: this.generateKey(url),
      bustedUrl,
      timestamp,
      strategy,
    };

    if (ttl !== undefined) {
      result.expiresAt = timestamp + ttl;
    }

    return result;
  }

  /**
   * Derives a deterministic, stable cache key from a URL or file path.
   * Strips query parameters and normalises slashes so the same resource
   * always maps to the same key regardless of existing query strings.
   */
  generateKey(url: string): string {
    // Strip existing query string / fragment
    const clean = url.split('?')[0].split('#')[0];
    // Normalise separators
    return clean.replace(/\\/g, '/').replace(/\/+/g, '/').toLowerCase();
  }
}
