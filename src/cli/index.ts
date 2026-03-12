import { Command } from 'commander';
import { bustCommand } from './commands/bust';
import { benchmarkCommand } from './commands/benchmark';
import type { CacheStrategy } from '../core/types';

const VALID_STRATEGIES: CacheStrategy[] = ['lru', 'mru', 'arc', 'belady'];

const parseIntArg = (value: string): number => parseInt(value, 10);

const program = new Command();

program
  .name('buster')
  .description('@obinexusmk2/buster — Cache busting utility for stateless Node.js environments')
  .version('0.1.0', '-V, --version', 'Output the current version');

program
  .command('bust <url>')
  .description('Generate a cache-busted URL')
  .option(
    '-s, --strategy <strategy>',
    `Eviction strategy to use (${VALID_STRATEGIES.join('|')})`,
    'lru'
  )
  .option('--ttl <ms>', 'Time-to-live in milliseconds', parseIntArg)
  .option('-v, --verbose', 'Print full result as JSON', false)
  .action((url: string, options: { strategy: string; ttl?: number; verbose: boolean }) => {
    const strategy = options.strategy as CacheStrategy;
    if (!VALID_STRATEGIES.includes(strategy)) {
      console.error(`Invalid strategy "${strategy}". Choose from: ${VALID_STRATEGIES.join(', ')}`);
      process.exit(1);
    }
    bustCommand(url, { strategy, ttl: options.ttl, verbose: options.verbose });
  });

program
  .command('benchmark')
  .description('Benchmark all cache eviction strategies')
  .option('-i, --iterations <n>', 'Number of iterations', parseIntArg, 10000)
  .option('-c, --capacity <n>', 'Cache capacity', parseIntArg, 3)
  .option('-v, --verbose', 'Print verbose output', false)
  .action((options: { iterations: number; capacity: number; verbose: boolean }) => {
    benchmarkCommand({
      iterations: options.iterations,
      capacity: options.capacity,
      verbose: options.verbose,
    });
  });

program.parse(process.argv);
