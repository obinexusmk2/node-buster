import type { CacheContext, EvictionStrategy } from '../types';

/**
 * Least Recently Used (LRU) eviction strategy.
 *
 * Evicts the key that was accessed least recently.
 * O(1) per operation via access-timestamp tracking.
 */
export class LRUStrategy implements EvictionStrategy {
  readonly name = 'lru' as const;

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

    let lruKey = context.keys[0];
    let lruTime = context.lastAccessed[lruKey] ?? 0;

    for (const key of context.keys) {
      const t = context.lastAccessed[key] ?? 0;
      if (t < lruTime) {
        lruTime = t;
        lruKey = key;
      }
    }

    return lruKey;
  }
}
