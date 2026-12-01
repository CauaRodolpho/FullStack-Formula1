import { readFile, readdir, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { build } from '../Frontend/node_modules/esbuild/lib/main.js';

const browserDirectory = 'Frontend/dist/f1-blog/browser';
const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json',
};
const assets = {};

async function collectFiles(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) {
      continue;
    }

    const file = path.join(directory, entry.name);

    if (entry.isDirectory()) {
      await collectFiles(file);
      continue;
    }

    const relativePath = `/${path.relative(browserDirectory, file).split(path.sep).join('/')}`;
    assets[relativePath] = {
      body: (await readFile(file)).toString('base64'),
      contentType: contentTypes[path.extname(file)] ?? 'application/octet-stream',
    };
  }
}

await collectFiles(browserDirectory);
await mkdir('dist/server', { recursive: true });
await build({
  entryPoints: ['hosting/worker.ts'],
  outfile: 'dist/server/index.js',
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  minify: true,
  plugins: [
    {
      name: 'embedded-assets',
      setup(builder) {
        builder.onResolve({ filter: /^virtual:apex-assets$/ }, () => ({
          path: 'assets',
          namespace: 'apex-assets',
        }));
        builder.onLoad({ filter: /.*/, namespace: 'apex-assets' }, () => ({
          contents: `export default ${JSON.stringify(assets)};`,
          loader: 'js',
        }));
      },
    },
  ],
});
console.log(
  `Worker preparado com ${Object.keys(assets).length} arquivos estáticos e API integrada.`,
);
