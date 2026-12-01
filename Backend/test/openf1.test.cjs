const { test } = require('node:test');
const assert = require('node:assert/strict');
const { openF1Client } = require('../dist/services/openf1-client');
const { cacheService } = require('../dist/services/cache.service');

function expireHeadshots() {
  cacheService.set('openf1:headshots', {}, -1);
}

test('OpenF1 ignores malformed rows and unsafe image URLs', async () => {
  const originalFetch = global.fetch;
  expireHeadshots();
  global.fetch = async () => ({
    ok: true,
    json: async () => [
      null,
      'invalid driver',
      { name_acronym: '', headshot_url: 'https://example.com/driver.webp' },
      { name_acronym: 'BAD', headshot_url: 'javascript:alert(1)' },
      { name_acronym: 'OLD', headshot_url: 'http://example.com/driver.webp' },
      { name_acronym: 'NUM', headshot_url: 123 },
      { name_acronym: ' ver ', headshot_url: 'https://example.com/1col/driver.webp' },
    ],
  });

  try {
    assert.deepEqual(await openF1Client.getDriverHeadshots(), {
      VER: 'https://example.com/4col/driver.webp',
    });
  } finally {
    global.fetch = originalFetch;
    expireHeadshots();
  }
});

test('OpenF1 failure does not prevent a later successful request', async () => {
  const originalFetch = global.fetch;
  expireHeadshots();
  let requests = 0;
  global.fetch = async () => {
    requests++;

    if (requests === 1) {
      throw new Error('network unavailable');
    }

    return {
      ok: true,
      json: async () => [{ name_acronym: 'HAM', headshot_url: 'https://example.com/ham.webp' }],
    };
  };

  try {
    assert.deepEqual(await openF1Client.getDriverHeadshots(), {});
    assert.deepEqual(await openF1Client.getDriverHeadshots(), {
      HAM: 'https://example.com/ham.webp',
    });
    assert.equal(requests, 2);
  } finally {
    global.fetch = originalFetch;
    expireHeadshots();
  }
});

test('OpenF1 shares simultaneous requests and accepts an empty driver list', async () => {
  const originalFetch = global.fetch;
  expireHeadshots();
  let requests = 0;
  let finishRequest;
  global.fetch = async () => {
    requests++;
    await new Promise((resolve) => {
      finishRequest = resolve;
    });
    return { ok: true, json: async () => [] };
  };

  try {
    const first = openF1Client.getDriverHeadshots();
    const second = openF1Client.getDriverHeadshots();
    finishRequest();
    assert.deepEqual(await Promise.all([first, second]), [{}, {}]);
    assert.equal(requests, 1);
  } finally {
    global.fetch = originalFetch;
    expireHeadshots();
  }
});

test('OpenF1 rejects malformed top-level responses without poisoning the cache', async () => {
  const originalFetch = global.fetch;
  expireHeadshots();
  let requests = 0;
  global.fetch = async () => {
    requests++;
    return { ok: true, json: async () => ({ drivers: [] }) };
  };

  try {
    assert.deepEqual(await openF1Client.getDriverHeadshots(), {});
    assert.deepEqual(await openF1Client.getDriverHeadshots(), {});
    assert.equal(requests, 2);
  } finally {
    global.fetch = originalFetch;
    expireHeadshots();
  }
});
