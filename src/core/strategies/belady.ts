import type { CacheContext, EvictionStrategy } from '../types';

/**
 * Belady's Optimal (heuristic approximation) eviction strategy.
 *
 * Belady's algorithm is theoretically optimal: evict the item whose next use
 * is furthest in the future. Since future access is unknown at runtime, this
 * implementation approximates it using inverse-frequency as a proxy — items
 * that have been accessed least frequently are assumed to be needed least soon.
 *
 * Use case: performance benchmarking and theoretical analysis.
 */
export class BeladyStrategy implements EvictionStrategy {
  readonly name = 'belady' as const;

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

    // Approximation: evict the key with the lowest access frequency
    let candidate = context.keys[0];
    let minCount = context.accessCounts[candidate] ?? 0;

    for (const key of context.keys) {
      const count = context.accessCounts[key] ?? 0;
      if (count < minCount) {
        minCount = count;
        candidate = key;
      }
    }

    return candidate;
  }
}
