import { test } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';

test('shared profile URLs serve the Angular application shell', async () => {
  const response = await worker.fetch(new Request('https://example.com/drivers?driver=verstappen'));
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /<app-root/);
});

test('assets retain their image content type', async () => {
  const response = await worker.fetch(new Request('https://example.com/cars/mercedes.webp'));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'image/webp');
  assert.ok((await response.arrayBuffer()).byteLength > 1000);
});

test('unknown API routes and unsupported methods are rejected', async () => {
  const missing = await worker.fetch(new Request('https://example.com/api/v1/toString'));
  const invalidSeason = await worker.fetch(
    new Request('https://example.com/api/v1/drivers?season=invalid'),
  );
  const post = await worker.fetch(
    new Request('https://example.com/api/v1/health', { method: 'POST' }),
  );
  assert.equal(missing.status, 404);
  assert.equal(invalidSeason.status, 400);
  assert.equal(post.status, 405);
});
