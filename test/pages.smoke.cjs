const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const vm = require('node:vm');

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
  // One syntax error disables every button that the script sets up.
  inlineScripts(html).forEach(
    (code) => new vm.Script(code, { filename: path }),
  );
  return html;
}

function inlineScripts(html) {
  return [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
}

// Runs the page's last inline script with stand-ins for the browser, the shared
// helpers in public/scripts/index.js, and a server that accepts or rejects.
function runPageScript(html, { accepts, fields = {} }) {
  const seen = { requests: [], success: [], errors: [], closed: false };
  const elements = {};
  const element = (id) =>
    (elements[id] ??= {
      style: {},
      classList: { add() {}, remove() {} },
      addEventListener: (type, listener) => (elements[id][type] = listener),
    });
  const page = vm.createContext({
    document: {
      getElementById: element,
      getElementsByName: (name) => [{ value: fields[name] }],
    },
    window: {
      location: { href: origin + '/page/token&cook' },
      close: () => (seen.closed = true),
    },
    FormData: class extends Map {
      constructor() {
        super(Object.entries(fields));
      }
    },
    setTimeout: (callback) => callback(),
    showLoading() {},
    hideLoading() {},
    messagePopup: (message) => seen.success.push(message),
    alertPopup: (message) => seen.errors.push(message),
    errorPopup: (message) => seen.errors.push(message),
    async sendPostRequest(url, data) {
      seen.requests.push({ ...data });
      if (!accepts) throw { response: { data: { message: 'Rejected' } } };
    },
  });
  vm.runInContext(inlineScripts(html).at(-1), page);
  return { page, seen, elements };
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

for (const accepts of [false, true]) {
  const outcome = accepts
    ? 'success after an accepted'
    : 'only the error after a rejected';

  test('shows ' + outcome + ' reset email request', async () => {
    const { page, seen } = runPageScript(await getPage('/sign'), {
      accepts,
      fields: { localId: 'cook' },
    });
    await page.resetPassword();
    assert.deepEqual(seen.requests, [{ userId: 'cook' }]);
    assert.equal(seen.success.length, accepts ? 1 : 0);
    assert.deepEqual(seen.errors, accepts ? [] : ['Rejected']);
  });

  test('shows ' + outcome + ' password reset', async () => {
    const html = await getPage('/auth/reset-password-page/token&cook');
    const { seen, elements } = runPageScript(html, {
      accepts,
      fields: { newPassword: 'Abcd123!', 'newPassword-check': 'Abcd123!' },
    });
    await elements.resetPasswordForm.submit({
      preventDefault() {},
      target: {},
    });
    assert.deepEqual(seen.requests, [
      { newPassword: 'Abcd123!', token: 'token', userId: 'cook' },
    ]);
    assert.equal(seen.success.length, accepts ? 1 : 0);
    assert.deepEqual(seen.errors, accepts ? [] : ['Rejected']);
    assert.equal(seen.closed, accepts);
  });

  test('shows ' + outcome + ' email verification', async () => {
    const html = await getPage('/auth/email-verification-page/token');
    const { seen, elements } = runPageScript(html, { accepts });
    await new Promise(setImmediate);
    assert.equal(seen.requests.length, 1);
    assert.equal(elements.widget.style.display, accepts ? 'block' : 'none');
    assert.equal(elements['loader-on-screen'].style.display, 'none');
    assert.deepEqual(seen.errors, accepts ? [] : ['Rejected']);
    assert.equal(seen.closed, accepts);
  });
}

test('checks the confirmed password before sending it', async () => {
  const html = await getPage('/auth/reset-password-page/token&cook');
  const inputs = html.match(/<input name="newPassword[^>]*>/g);
  assert.equal(inputs.length, 2);
  for (const input of inputs) assert.match(input, / type="password"/);

  const { seen, elements } = runPageScript(html, {
    accepts: true,
    fields: { newPassword: 'Abcd123!', 'newPassword-check': 'Abcd123?' },
  });
  await elements.resetPasswordForm.submit({ preventDefault() {}, target: {} });
  assert.deepEqual(seen.requests, []);
  assert.deepEqual(seen.success, []);
  assert.equal(seen.errors.length, 1);
});

for (const name of ['email-verification', 'reset-password']) {
  test('links the ' + name + ' email footer to real pages', async () => {
    const file = join(__dirname, '..', 'views', 'mail', name + '.ejs');
    const links = [
      ...readFileSync(file, 'utf8').matchAll(
        /href="<%= locals\.baseURL %>([^"<]+)"/g,
      ),
    ];
    assert.equal(links.length, 2);
    for (const [, path] of links) await getPage('/' + path);
  });
}

test('reorders only the navigation menu on small screens', async () => {
  const response = await fetch(origin + '/stylesheets/index.css');
  const css = (await response.text()).replace(/\/\*[\s\S]*?\*\//g, '');
  const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\border:/g)].flatMap(
    (m) => m[1].split(',').map((selector) => selector.trim()),
  );
  assert.ok(selectors.length > 0);
  for (const selector of selectors)
    assert.match(selector, /^(\.navbar-nav |#)/);
});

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
