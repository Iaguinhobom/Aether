import test from 'node:test';
import assert from 'node:assert/strict';
import {
  NAVIGATION_ITEMS,
  getInitials,
  getMobileOverflowItems,
  getMobilePrimaryItems,
  getNavigationItem,
  getTimeOfDayGreeting,
  resolveModuleFromPath,
} from './navigation';
import {
  DEFAULT_PREFERENCES,
  loadPreferences,
  sanitizePreferences,
  savePreferences,
} from './preferences';

test('NAVIGATION_ITEMS defines all 8 required workspace modules in order', () => {
  assert.deepEqual(
    NAVIGATION_ITEMS.map((item) => item.id),
    ['dashboard', 'intelligence', 'projects', 'memory', 'studio', 'flow', 'insights', 'settings'],
  );
});

test('resolveModuleFromPath resolves known routes and falls back to dashboard', () => {
  assert.equal(resolveModuleFromPath('/'), 'dashboard');
  assert.equal(resolveModuleFromPath('/projects/'), 'projects');
  assert.equal(resolveModuleFromPath('/INSIGHTS'), 'insights');
  assert.equal(resolveModuleFromPath('/unknown-route'), 'dashboard');
});

test('mobile navigation partitions primary and overflow items cleanly without duplicates', () => {
  const primary = getMobilePrimaryItems();
  const overflow = getMobileOverflowItems();
  assert.equal(primary.length, 4);
  assert.equal(overflow.length, 4);
  const combinedIds = new Set([...primary, ...overflow].map((i) => i.id));
  assert.equal(combinedIds.size, NAVIGATION_ITEMS.length);
});

test('getNavigationItem returns matching item metadata', () => {
  const flow = getNavigationItem('flow');
  assert.equal(flow.label, 'Flow');
  assert.equal(flow.path, '/flow');
});

test('getTimeOfDayGreeting formats morning, afternoon, and evening greetings accurately', () => {
  assert.equal(getTimeOfDayGreeting(8, 'Alex'), 'Good morning, Alex');
  assert.equal(getTimeOfDayGreeting(14, 'Alex'), 'Good afternoon, Alex');
  assert.equal(getTimeOfDayGreeting(21, 'Alex'), 'Good evening, Alex');
  assert.equal(getTimeOfDayGreeting(10, '   '), 'Good morning');
});

test('getInitials generates deterministic monogram initials', () => {
  assert.equal(getInitials('Workspace Owner'), 'WO');
  assert.equal(getInitials('Aether'), 'AE');
  assert.equal(getInitials(''), 'AE');
});

test('sanitizePreferences clamps malformed values to safe defaults', () => {
  const sanitized = sanitizePreferences({
    displayName: '  Elena Vance  ',
    sidebarCollapsed: true,
    density: 'invalid-density',
    accent: 'electric-blue',
    reducedMotion: 'yes',
  });

  assert.deepEqual(sanitized, {
    displayName: 'Elena Vance',
    sidebarCollapsed: true,
    density: DEFAULT_PREFERENCES.density,
    accent: 'electric-blue',
    reducedMotion: DEFAULT_PREFERENCES.reducedMotion,
  });
});

test('loadPreferences and savePreferences round-trip safely through storage', () => {
  const store = new Map<string, string>();
  const mockStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
  };

  const saved = savePreferences(
    {
      displayName: 'Elena Vance',
      sidebarCollapsed: true,
      density: 'compact',
      accent: 'electric-blue',
      reducedMotion: true,
    },
    mockStorage,
  );
  assert.equal(saved, true);

  const loaded = loadPreferences(mockStorage);
  assert.equal(loaded.displayName, 'Elena Vance');
  assert.equal(loaded.sidebarCollapsed, true);
  assert.equal(loaded.density, 'compact');
  assert.equal(loaded.accent, 'electric-blue');
  assert.equal(loaded.reducedMotion, true);
});
