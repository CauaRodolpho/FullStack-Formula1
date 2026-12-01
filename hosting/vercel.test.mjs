import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { readFile, access } from 'node:fs/promises';
import app from '../api/index.js';

test('Vercel entry serves the existing API with JSON errors and season validation', async () => {
  const server = createServer(app);
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  const origin = `http://127.0.0.1:${server.address().port}`;

  try {
    const health = await fetch(`${origin}/api/v1/health`);
    assert.equal(health.status, 200);
    assert.equal((await health.json()).status, 'online');

    const invalidSeason = await fetch(`${origin}/api/v1/drivers?season=invalid`);
    assert.equal(invalidSeason.status, 400);
    assert.equal((await invalidSeason.json()).status, 'error');

    const missing = await fetch(`${origin}/api/v1/missing`);
    assert.equal(missing.status, 404);
    assert.match(missing.headers.get('content-type'), /application\/json/);

    const catalog = await fetch(`${origin}/api/v1/teams/ferrari?season=2026`);
    assert.equal(catalog.status, 200);
    const team = await catalog.json();
    assert.equal(team.meta.season, '2026');
    assert.equal(team.data.metrics, undefined);

    const nextSeason = await fetch(`${origin}/api/v1/circuits?season=2027`);
    assert.equal(nextSeason.status, 404);
    const invalidCatalogSeason = await fetch(`${origin}/api/v1/teams?season=current`);
    assert.equal(invalidCatalogSeason.status, 400);
    const multipleSeasons = await fetch(`${origin}/api/v1/teams?season=2026&season=2027`);
    assert.equal(multipleSeasons.status, 400);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      });
      server.closeAllConnections();
    });
  }
});

test('Vercel static artifact has the Angular shell and required images without design references', async () => {
  const directory = new URL('../Frontend/dist/f1-blog/browser/', import.meta.url);
  const html = await readFile(new URL('index.html', directory), 'utf8');
  assert.match(html, /<app-root/);
  await access(new URL('previews/dashboard.jpg', directory));
  await access(new URL('cars/mercedes.webp', directory));
  await assert.rejects(access(new URL('.ideias', directory)), { code: 'ENOENT' });
});
