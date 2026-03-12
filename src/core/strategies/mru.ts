import type { CacheContext, EvictionStrategy } from '../types';

/**
 * Most Recently Used (MRU) eviction strategy.
 *
 * Evicts the key that was accessed most recently.
 * Suited for streaming pipelines where recently-used items are unlikely to be re-used.
 */
export class MRUStrategy implements EvictionStrategy {
  readonly name = 'mru' as const;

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

    let mruKey = context.keys[0];
    let mruTime = context.lastAccessed[mruKey] ?? 0;

    for (const key of context.keys) {
      const t = context.lastAccessed[key] ?? 0;
      if (t > mruTime) {
        mruTime = t;
        mruKey = key;
      }
    }

    return mruKey;
  }
}
