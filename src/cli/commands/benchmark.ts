import { CacheBuster } from '../../core/cache-buster';
import { createStrategy } from '../../core/strategies';
import type { CacheStrategy, CacheContext } from '../../core/types';

const STRATEGIES: CacheStrategy[] = ['lru', 'mru', 'arc', 'belady'];
const SAMPLE_URLS = [
  'https://cdn.example.com/react.js',
  'https://cdn.example.com/lodash.js',
  'https://cdn.example.com/axios.js',
  'https://cdn.example.com/moment.js',
  'https://cdn.example.com/express.js',
];

export interface BenchmarkOptions {
  iterations: number;
  capacity: number;
  verbose: boolean;
}

export function benchmarkCommand(options: BenchmarkOptions): void {
  const buster = new CacheBuster();

  console.log(`\nBenchmarking cache strategies (${options.iterations} iterations, capacity=${options.capacity})\n`);
  console.log('Strategy  | Avg bust (µs) | Evictions');
  console.log('----------+---------------+----------');

  for (const strategyName of STRATEGIES) {
    const strategy = createStrategy(strategyName);

    let context: CacheContext = {
      keys: [],
      accessCounts: {},
      lastAccessed: {},
      capacity: options.capacity,
    };

    let evictions = 0;
    const t0 = performance.now();

    for (let i = 0; i < options.iterations; i++) {
      const url = SAMPLE_URLS[i % SAMPLE_URLS.length];
      const key = buster.generateKey(url);

      if (strategy.shouldEvict(key, context)) {
        const evict = strategy.selectEvictionCandidate(context);
        if (evict !== null) {
          const filteredKeys = context.keys.filter((k) => k !== evict);
          const newCounts = { ...context.accessCounts };
          const newAccessed = { ...context.lastAccessed };
          delete newCounts[evict];
          delete newAccessed[evict];
          context = { ...context, keys: filteredKeys, accessCounts: newCounts, lastAccessed: newAccessed };
          evictions++;
        }
      }

      context = strategy.onAccess(key, context);
    }

    const elapsed = performance.now() - t0;
    const avgUs = ((elapsed / options.iterations) * 1000).toFixed(2);

    console.log(`${strategyName.padEnd(9)} | ${avgUs.padStart(13)} | ${evictions}`);
  }

  console.log('');
}
