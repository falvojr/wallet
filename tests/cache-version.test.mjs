import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = 'origin/main';
const root = fileURLToPath(new URL('..', import.meta.url));
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
const cacheName = source => source.match(/CACHE_NAME = '([^']+)'/)[1];

// The commit where this work left the main branch, or null when it is not available, as in a ZIP download.
function baseCommit() {
  try {
    return git('merge-base', BASE, 'HEAD');
  } catch {
    return null;
  }
}

test('a change in the app files comes with a new CACHE_NAME', context => {
  const base = baseCommit();
  if (!base && !process.env.CI) return context.skip(`${BASE} is not available`);
  assert.ok(base, `${BASE} is required in CI`);

  const worker = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const appFiles = [...worker.matchAll(/'\.\/([^']+)'/g)].map(match => match[1]);
  const changed = git('diff', '--name-only', base, '--', ...appFiles);
  if (!changed) return;

  assert.notEqual(cacheName(worker), cacheName(git('show', `${base}:sw.js`)), `Increment CACHE_NAME in sw.js. Changed files:\n${changed}`);
});
