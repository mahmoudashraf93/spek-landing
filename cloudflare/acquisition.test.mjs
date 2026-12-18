import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const script = readFileSync(new URL('../assets/acquisition.js', import.meta.url), 'utf8');
function tap(path, canonical, privacy = false) {
  const calls = [];
  const handlers = {};
  const document = {
    querySelector: selector => selector === 'link[rel="canonical"]' && canonical ? {href: canonical} : null,
    addEventListener: (type, fn) => { handlers[type] = fn; }
  };
  const location = new URL(path, 'https://usespek.com');
  vm.runInNewContext(script, {
    document, location, navigator: {globalPrivacyControl: privacy}, URL,
    fetch: async url => calls.push(url)
  });
  const link = {href: 'https://apps.apple.com/app/id6748774580'};
  handlers.click({type: 'click', isTrusted: true, target: {closest: () => link}});
  return [new URL(link.href).searchParams.get('ct'), ...calls];
}

test('translator campaigns use published pairs and strip private parameters', () => {
  for (const slug of ['english-to-japanese', 'english-to-european-portuguese', 'arabic-to-chinese']) {
    const path = '/translate/' + slug;
    assert.deepEqual(tap(path + '/?q=private#input', 'https://usespek.com' + path + '/'),
      ['seo-' + slug, '/api/visit/store/seo-' + slug + '/direct']);
  }
});

test('unpublished paths, foreign pages, oversized tokens and privacy opt-outs stay untracked', () => {
  const path = '/translate/english-to-japanese/';
  const canonical = 'https://usespek.com' + path;
  const long = '/translate/english-to-' + 'a'.repeat(26) + '/';
  for (const args of [[path], [path, canonical, true], [path, 'https://example.org' + path],
    ['/translate/other-to-language/', canonical], [long, 'https://usespek.com' + long],
    [path, canonical + '?text=private']]) {
    assert.deepEqual(tap(...args), [null]);
  }
});
