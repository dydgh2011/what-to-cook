const assert = require('node:assert/strict');
const { test } = require('node:test');

const origin = 'http://127.0.0.1:' + (process.env.PORT || 3000);

async function getPage(path, status = 200) {
  const response = await fetch(origin + path, {
    redirect: 'error',
    signal: AbortSignal.timeout(10000),
  });
  assert.equal(response.status, status);
  assert.match(response.headers.get('content-type'), /text\/html/);
  const html = await response.text();
  assert.match(html, /^\s*<!doctype html>\s*<html lang="en">/i);
  assert.doesNotMatch(html, /[\u3131-\u318e\uac00-\ud7a3]/, 'Korean text');
  assert.doesNotMatch(html, /\beyJ[\w-]+\.[\w-]+\.[\w-]+/);
  return html;
}

for (const [path, expected] of [
  ['/', /<label for="textarea">What's in your fridge\?<\/label>/],
  ['/about', /github\.com\/dydgh2011\/what-to-cook/],
  ['/sign', /id="signInForm"/],
  ['/claim', /id="claim-form"/],
  ['/community', /id="post-list"/],
  ['/friends', /IN DEVELOPMENT/],
  ['/settings', />\s*Save changes\s*</],
  ['/notifications', /No notifications yet/],
  ['/profile', /id="user-name"/],
  ['/email-verification', />Resend</],
  ['/email-verification-notification', /Send verification email/],
  ['/board/post-create-form', />Publish</],
  ['/privacy-policy', /Privacy Policy for What to Cook/],
  ['/terms-of-service', /Welcome to What to Cook/],
]) {
  test('renders ' + path + ' in English', async () => {
    assert.match(await getPage(path), expected);
  });
}

for (const [name, query, expected] of [
  ['missing', '', 'empty'],
  ['blank', '?search=%20%20', 'empty'],
  ['51-character', '?search=' + 'a'.repeat(51), 'too-long'],
]) {
  test('rejects ' + name + ' ingredients', async () => {
    const html = await getPage('/search' + query, 400);
    assert.ok(html.includes(`data-search-status="${expected}"`));
  });
}

test('answers a demo search with labeled samples', async (t) => {
  const home = await getPage('/');
  if (!home.includes('data-search-mode="sample"')) {
    // Never spend live provider quota from this suite.
    return t.skip('the server uses live search');
  }
  const search = (ingredients) =>
    getPage('/search?' + new URLSearchParams({ search: ingredients }));

  const found = await search('eggs, leftover rice, scallions');
  assert.match(found, /data-search-status="found"/);
  assert.match(found, /Egg fried rice/);
  assert.match(found, /Sample result/);
  assert.equal(found.match(/class="result-link-container/g).length, 3);

  const missing = await search('<script>alert(1)</script>');
  assert.match(missing, /data-search-status="no-dish"/);
  assert.match(missing, /data-search-mode="sample"/);
  assert.doesNotMatch(missing, /alert\(1\)/);
});
