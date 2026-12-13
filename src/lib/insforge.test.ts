import test from 'node:test';
import assert from 'node:assert/strict';
import { createBrowserInsForgeClient, normalizeInsForgeError } from './insforge';

test('createBrowserInsForgeClient returns null when config values are missing', () => {
  assert.equal(createBrowserInsForgeClient(null, null), null);
  assert.equal(createBrowserInsForgeClient('https://example.insforge.app', null), null);
  assert.equal(createBrowserInsForgeClient(null, 'anon_test'), null);
});

test('createBrowserInsForgeClient initializes InsForgeClient when valid baseUrl and anonKey are provided', () => {
  const client = createBrowserInsForgeClient('https://example.insforge.app', 'anon_test');
  assert.ok(client);
  assert.ok(client.auth);
  assert.ok(client.database);
  assert.ok(client.storage);
});

test('normalizeInsForgeError safely extracts error messages without throwing', () => {
  assert.equal(normalizeInsForgeError(null, 'Fallback'), 'Fallback');
  assert.equal(normalizeInsForgeError('Direct error'), 'Direct error');
  assert.equal(normalizeInsForgeError({ message: 'Invalid credentials' }), 'Invalid credentials');
  assert.equal(normalizeInsForgeError({ message: '   ' }, 'Fallback'), 'Fallback');
});
