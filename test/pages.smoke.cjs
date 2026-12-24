const assert = require('node:assert/strict');
const { test } = require('node:test');

const origin = 'http://127.0.0.1:' + (process.env.PORT || 3000);
for (const [path, expected] of [
  ['/', /오늘 뭐 해/],
  ['/about', /github\.com\/dydgh2011\/what-to-cook/],
  ['/sign', /id="signInForm"/],
]) {
  test('renders ' + path + ' locally', async () => {
    const response = await fetch(origin + path, {
      redirect: 'error',
      signal: AbortSignal.timeout(10000),
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get('content-type'), /text\/html/);
    const html = await response.text();
    assert.match(html, expected);
    assert.doesNotMatch(html, /\beyJ[\w-]+\.[\w-]+\.[\w-]+/);
  });
}
