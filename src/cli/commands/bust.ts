import type { CacheStrategy } from '../../core/types';
import { CacheBuster } from '../../core/cache-buster';

export interface BustCommandOptions {
  strategy: CacheStrategy;
  ttl?: number;
  verbose: boolean;
}

export function bustCommand(url: string, options: BustCommandOptions): void {
  const buster = new CacheBuster({ strategy: options.strategy });

  const result = buster.bust(url, {
    strategy: options.strategy,
    ttl: options.ttl,
    verbose: options.verbose,
  });

  if (options.verbose) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(result.bustedUrl);
  }
}
