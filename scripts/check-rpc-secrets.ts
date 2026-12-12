import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Fails when a credential-shaped RPC URL reaches the client bundle.
 *
 * `shared/` and `src/` are shipped to the browser; an RPC key placed there is
 * public the moment it builds. Provider keys belong behind an `INDEXER_*` env
 * var, never in these trees.
 */
const ROOTS = ['shared', 'src'];
const SOURCE = /\.(?:ts|tsx|js|jsx|json)$/;
const SKIP = /(?:\.test\.|\.spec\.|\.d\.ts$|openapi\.json$)/;

const PATTERNS: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  { name: 'a /v1/<32+ hex> provider key', pattern: /\/v1\/[0-9a-fA-F]{32,}/ },
  { name: 'an Alchemy or QuickNode /v2/<token> key', pattern: /\/v2\/[A-Za-z0-9_-]{20,}/ },
  { name: 'an Infura /v3/<key> key', pattern: /\/v3\/[A-Za-z0-9_-]{20,}/ },
  {
    name: 'a credential query parameter',
    pattern: /[?&](?:api_?key|apikey|token|key)=[A-Za-z0-9_-]{20,}/i,
  },
];

type File = { path: string };

function* sourceFiles(directory: string): Generator<File> {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;

    const path = join(directory, entry.name);

    if (entry.isDirectory()) yield* sourceFiles(path);
    else if (SOURCE.test(entry.name) && !SKIP.test(path)) yield { path };
  }
}

const offenders: string[] = [];

for (const root of ROOTS) {
  for (const file of sourceFiles(root)) {
    const lines = readFileSync(file.path, 'utf8').split('\n');

    lines.forEach((line, index) => {
      for (const { name, pattern } of PATTERNS) {
        if (pattern.test(line)) offenders.push(`${file.path}:${index + 1} contains ${name}`);
      }
    });
  }
}

if (offenders.length > 0) {
  console.error('RPC credentials must not ship in the client bundle:');

  for (const offender of offenders) console.error(`  ${offender}`);

  console.error('Move the key behind an INDEXER_* environment variable.');
  process.exit(1);
}

console.log('check:secrets — no RPC credentials under shared/ or src/.');
