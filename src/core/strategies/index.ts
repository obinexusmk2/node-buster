export { LRUStrategy } from './lru';
export { MRUStrategy } from './mru';
export { ARCStrategy } from './arc';
export { BeladyStrategy } from './belady';

import type { CacheStrategy, EvictionStrategy } from '../types';
import { LRUStrategy } from './lru';
import { MRUStrategy } from './mru';
import { ARCStrategy } from './arc';
import { BeladyStrategy } from './belady';

/**
 * Returns an EvictionStrategy instance for the given strategy name.
 */
export function createStrategy(name: CacheStrategy): EvictionStrategy {
  switch (name) {
    case 'lru': return new LRUStrategy();
    case 'mru': return new MRUStrategy();
    case 'arc': return new ARCStrategy();
    case 'belady': return new BeladyStrategy();
  }
}
