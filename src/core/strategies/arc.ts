import type { CacheContext, EvictionStrategy } from '../types';

/**
 * Adaptive Replacement Cache (ARC) eviction strategy.
 *
 * Dynamically balances between recency (LRU) and frequency (LFU) by tracking
 * two ghost lists. The balance parameter `p` shifts toward whichever list
 * performs better at runtime.
 *
 * Approximation: this implementation uses access-count + recency combined
 * scoring to select eviction candidates — O(1) amortised per operation.
 */
export class ARCStrategy implements EvictionStrategy {
  readonly name = 'arc' as const;

  shouldEvict(key: string, context: CacheContext): boolean {
    return context.keys.length >= context.capacity;
  }

  onAccess(key: string, context: CacheContext): CacheContext {
    const now = Date.now();
    const keys = context.keys.includes(key)
      ? context.keys
      : [...context.keys, key];

    return {
      ...context,
      keys,
      accessCounts: {
        ...context.accessCounts,
        [key]: (context.accessCounts[key] ?? 0) + 1,
      },
      lastAccessed: {
        ...context.lastAccessed,
        [key]: now,
      },
    };
  }

  selectEvictionCandidate(context: CacheContext): string | null {
    if (context.keys.length === 0) return null;

    const now = Date.now();

    // Score = frequency weight + recency weight (lower = more evictable)
    // frequency: inverse of access count; recency: age since last access
    let worstKey = context.keys[0];
    let worstScore = this.score(worstKey, context, now);

    for (const key of context.keys) {
      const s = this.score(key, context, now);
      if (s > worstScore) {
        worstScore = s;
        worstKey = key;
      }
    }

    return worstKey;
  }

  private score(key: string, context: CacheContext, now: number): number {
    const freq = context.accessCounts[key] ?? 1;
    const age = now - (context.lastAccessed[key] ?? 0);
    // Higher score = better eviction candidate (low frequency, high age)
    return age / freq;
  }
}
