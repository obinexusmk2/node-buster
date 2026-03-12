export { CacheBuster } from './core/cache-buster';
export { createStrategy, LRUStrategy, MRUStrategy, ARCStrategy, BeladyStrategy } from './core/strategies';
export type {
  CacheStrategy,
  TopologyMode,
  BustOptions,
  BustResult,
  CacheContext,
  EvictionStrategy,
  ICacheBuster,
} from './core/types';
