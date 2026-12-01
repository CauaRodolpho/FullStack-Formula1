const { test } = require('node:test');
const assert = require('node:assert/strict');
const { getCatalog } = require('../dist/services/catalog.service');
const { existsSync } = require('node:fs');
const path = require('node:path');

test('editorial catalog exposes team assets without fabricated performance metrics', () => {
  const catalog = getCatalog('teams');
  assert.equal(catalog.data.length, 11);
  const ferrari = getCatalog('teams', 'ferrari').data;
  assert.equal(ferrari.logo, '/teams/ferrari.webp');
  assert.equal(ferrari.car, '/cars/ferrari.webp');
  assert.equal(ferrari.metrics, undefined);
  assert.equal(catalog.meta.source, 'apexmetrics-editorial');
  for (const team of catalog.data) {
    for (const asset of [team.logo, team.car]) {
      assert.ok(existsSync(path.join(__dirname, '../../Frontend/public', asset)), asset);
    }
  }
});

test('circuit catalog contains track details and rejects unknown or prototype IDs', () => {
  assert.equal(getCatalog('circuits').data.length, 23);
  assert.equal(getCatalog('circuits', 'interlagos').data.image, '/circuits/interlagos.webp');
  for (const id of ['missing', 'toString', '__proto__']) {
    assert.throws(
      () => getCatalog('teams', id),
      (error) => error.statusCode === 404,
    );
  }
});

test('catalog selects a registered season without silently reusing another year', () => {
  assert.equal(getCatalog('teams', undefined, '2026').meta.season, '2026');
  assert.equal(getCatalog('circuits', 'interlagos', '2026').meta.season, '2026');
  assert.throws(
    () => getCatalog('teams', undefined, '2027'),
    (error) => error.statusCode === 404,
  );

  for (const season of ['current', '26', '__proto__']) {
    assert.throws(
      () => getCatalog('circuits', undefined, season),
      (error) => error.statusCode === 400,
    );
  }
});
