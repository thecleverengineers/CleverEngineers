import test from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { projects, toolkit } from '../src/data.js';

test('featured projects have unique identifiers and matching artwork', async () => {
  assert.equal(projects.length, 11);
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  for (const p of projects) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    if (p.domain) assert.match(p.domain, /^[a-z0-9.-]+\.(in|pro|online|com)$/);
    assert.ok(['Business software', 'E-commerce', 'Consumer platforms'].includes(p.group));
    assert.ok(p.summary && p.features.length);
    const svg = await readFile(new URL('../assets/' + p.id + '.svg', import.meta.url), 'utf8');
    assert.match(svg, /^<svg /);
    assert.match(svg, /<\/svg>$/);
  }
});
test('all toolkit categories contain skills', () => {
  assert.ok(toolkit.length > 0);
  for (const item of toolkit) assert.ok(item.name && item.description && item.skills.length);
});
test('hero artwork, fonts and entry points exist', async () => {
  for (const path of ['../index.html', '../src/app.js', '../src/styles.css', '../assets/form-one.webp', '../assets/form-two.webp', '../assets/fonts/Inter-Bold.ttf', '../assets/fonts/Inter-Regular.ttf']) {
    await access(new URL(path, import.meta.url));
  }
});
