import { cp, mkdir, rm, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { SITE_FILES } from '../server/site/agentSurface';

// Builds the Vercel Build Output API tree directly. The API is one Node.js
// function; the Vite build is served as static files with an SPA fallback.
const output = '.vercel/output';
const fn = `${output}/functions/api.func`;

await rm(output, { recursive: true, force: true });

await mkdir(fn, { recursive: true });

await build({
  entryPoints: ['api/index.ts'],
  outfile: `${fn}/index.js`,
  bundle: true,
  format: 'esm',
  platform: 'node',
  target: 'es2022',
  minify: true,
  logLevel: 'info',
});

await writeFile(`${fn}/package.json`, `${JSON.stringify({ type: 'module' }, null, 2)}\n`);

await writeFile(
  `${fn}/.vc-config.json`,
  `${JSON.stringify(
    // Cold starts on a suspended Postgres branch can outlast the 10 s default;
    // the per-query statement timeout in server/db/client.ts still bounds queries.
    { runtime: 'nodejs22.x', handler: 'index.js', launcherType: 'Nodejs', maxDuration: 30 },
    null,
    2
  )}\n`
);

await cp('build', `${output}/static`, { recursive: true });

// robots.txt, llms.txt, sitemap.xml and openapi.json are static on Vercel: the CDN
// answers them and the SPA fallback never sees them. The Bun server serves the same
// bodies from server/routes/site.ts, so both paths share one source of truth.
for (const file of SITE_FILES) {
  await writeFile(`${output}/static${file.path}`, file.body);
}

await writeFile(
  `${output}/config.json`,
  `${JSON.stringify(
    {
      version: 3,
      routes: [
        { src: '/api/(.*)', dest: '/api' },
        { handle: 'filesystem' },
        { src: '/(.*)', dest: '/index.html' },
      ],
    },
    null,
    2
  )}\n`
);
