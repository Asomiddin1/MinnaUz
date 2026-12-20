import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createPreviewRequestGuard } from './live-preview-guard.ts';

describe('createPreviewRequestGuard (frontend out-of-order race prevention)', () => {
  it('aborts older requests and rejects stale out-of-order responses when level switches rapidly', async () => {
    const guard = createPreviewRequestGuard();
    const applied = [];

    // Request 1: N5 (slow response resolving after N3)
    const req1 = guard.begin();
    // Request 2: N3 (supersedes N5 immediately)
    const req2 = guard.begin();

    assert.equal(req1.signal.aborted, true, 'First request signal must be aborted');
    assert.equal(req1.isCurrent(), false, 'First request must no longer be current');
    assert.equal(req2.signal.aborted, false, 'Latest request signal must stay active');
    assert.equal(req2.isCurrent(), true, 'Latest request must remain current');

    // Simulate out-of-order resolution: req2 resolves first, req1 resolves later
    await Promise.resolve().then(() => {
      if (req2.isCurrent()) applied.push('N3');
    });
    await new Promise((r) => setTimeout(r, 10)).then(() => {
      if (req1.isCurrent()) applied.push('N5');
    });

    assert.deepEqual(applied, ['N3']);
  });
});
