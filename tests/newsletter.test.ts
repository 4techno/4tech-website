import assert from 'node:assert/strict';
import test from 'node:test';
import { onRequestPost } from '../functions/api/newsletter';

test('unconfigured newsletter never confirms or reads a submitted email', async () => {
  const request = new Request('https://4tech.example/api/newsletter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'visitor@example.test' }),
  });

  const response = onRequestPost({ request });
  assert.equal(response.status, 503);
  assert.equal(response.headers.get('Cache-Control'), 'no-store');
  assert.equal(request.bodyUsed, false);
  const body = await response.json();
  assert.equal(body.status, 'newsletter_not_configured');
  assert.equal(JSON.stringify(body).includes('visitor@example.test'), false);
  assert.equal(body.subscribedAt, undefined);
});
