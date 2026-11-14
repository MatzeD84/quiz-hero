import test from 'node:test';
import assert from 'node:assert/strict';
import { createCatalogCache } from '../public/js/admin/catalog-cache.js';

test('media tabs share the same in-flight and completed catalog, with a bounded lifetime', async () => {
    let calls = 0, clock = 0, resolve;
    const cache = createCatalogCache(() => { calls++; return new Promise(done => { resolve = done; }); }, { now: () => clock, ttl: 100 });
    const first = cache.get('media');
    const concurrent = cache.get('media');
    assert.equal(first, concurrent);
    await Promise.resolve();
    resolve({ ok: true, media: [1] });
    const data = await first;
    assert.equal(await cache.get('media'), data);
    assert.equal(calls, 1);
    clock = 101;
    const expired = cache.get('media');
    await Promise.resolve();
    resolve({ ok: true, media: [2] });
    assert.deepEqual((await expired).media, [2]);
    assert.equal(calls, 2);
});

test('mutation invalidation wins over an older in-flight request', async () => {
    const pending = [];
    const cache = createCatalogCache(() => new Promise(resolve => pending.push(resolve)));
    const stale = cache.get('media');
    await Promise.resolve();
    cache.clear();
    const fresh = cache.get('media');
    await Promise.resolve();
    pending[1]({ ok: true, media: ['new'] });
    await fresh;
    pending[0]({ ok: true, media: ['old'] });
    await stale;
    assert.deepEqual((await cache.get('media')).media, ['new']);
});

test('failed reads can be retried and clearing also removes the avatar catalog', async () => {
    let calls = 0;
    const cache = createCatalogCache(async action => ({ ok: ++calls > 1, action }));
    assert.equal((await cache.get('media')).ok, false);
    assert.equal((await cache.get('media')).ok, true);
    await cache.get('avatars');
    cache.clear();
    await cache.get('avatars');
    assert.equal(calls, 4);
});
