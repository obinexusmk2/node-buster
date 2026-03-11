/**
 * Cache strategy identifiers supported by node-buster.
 */
export type CacheStrategy = 'lru' | 'mru' | 'arc' | 'belady';

/**
 * Network topology modes for distributed busting.
 */
export type TopologyMode = 'star' | 'mesh' | 'ring' | 'hybrid';

/**
 * Options passed to a bust operation.
 */
export interface BustOptions {
  /** Cache eviction strategy to apply. Defaults to 'lru'. */
  strategy?: CacheStrategy;
  /** Time-to-live in milliseconds. When set, busted keys expire after this duration. */
  ttl?: number;
  /** Network topology hint for distributed coordination. */
  topology?: TopologyMode;
  /** Enable verbose logging output. */
  verbose?: boolean;
  /** Callback invoked on bust errors. */
  onError?: (error: Error) => void;
}

/**
 * Result returned by a successful bust operation.
 */
export interface BustResult {
  /** Deterministic cache key derived from the input URL/path. */
  key: string;
  /** URL with cache-busting query parameter appended. */
  bustedUrl: string;
  /** Unix timestamp (ms) at the time of busting. */
  timestamp: number;
  /** Strategy that was active for this operation. */
  strategy: CacheStrategy;
  /** Expiry timestamp if ttl was set; undefined otherwise. */
  expiresAt?: number;
}

/**
 * Context passed to eviction strategy implementations.
 * Immutable — strategies return updated copies.
 */
export interface CacheContext {
  /** All currently tracked keys. */
  readonly keys: ReadonlyArray<string>;
  /** Access-count map: key → number of accesses. */
  readonly accessCounts: Readonly<Record<string, number>>;
  /** Last-access timestamp map: key → unix ms. */
  readonly lastAccessed: Readonly<Record<string, number>>;
  /** Maximum number of entries the cache should hold. */
  readonly capacity: number;
}

/**
 * Interface all eviction strategies must implement.
 */
export interface EvictionStrategy {
  readonly name: CacheStrategy;
  /**
   * Determines whether the given key should be evicted from the cache.
   */
  shouldEvict(key: string, context: CacheContext): boolean;
  /**
   * Called on each cache access. Returns updated context.
   */
  onAccess(key: string, context: CacheContext): CacheContext;
  /**
   * Selects the best candidate key to evict when the cache is full.
   * Returns the key to remove, or null if nothing should be evicted.
   */
  selectEvictionCandidate(context: CacheContext): string | null;
}

/**
 * Public interface for the stateless CacheBuster.
 */
export interface ICacheBuster {
  bust(url: string, overrides?: Partial<BustOptions>): BustResult;
  generateKey(url: string): string;
}
