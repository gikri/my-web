import assert from 'node:assert/strict';
import test from 'node:test';
import { randomUUID } from 'node:crypto';
import { createShareToken, verifyShareToken, isSharedFile, downloadUrl } from './share.ts';

test('share sessions require the correct secret and an unexpired signature', () => {
  const secret = randomUUID();
  const token = createShareToken(secret);
  assert.ok(verifyShareToken(token, secret));
  assert.ok(!verifyShareToken(token, randomUUID()));
  assert.ok(!verifyShareToken(token + '0', secret));
  assert.ok(!verifyShareToken(token, ''));
  assert.ok(!verifyShareToken(createShareToken(secret, Date.now() - 86_400_000), secret));
});

test('shared links preserve special characters in a single filename segment', () => {
  const prefix = randomUUID() + '-';
  const file = prefix + '자료 #1? 100%.pdf';
  assert.ok(isSharedFile(file));
  const url = new URL(downloadUrl(file), 'https://example.org');
  assert.equal(decodeURIComponent(url.pathname), '/api/download/' + file);
  for (const invalid of ['', 'readme', prefix, prefix + 'a/b', prefix + 'a\\b', prefix + 'a\n']) {
    assert.ok(!isSharedFile(invalid));
  }
});
