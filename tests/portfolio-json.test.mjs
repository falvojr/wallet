import './local-storage.mjs';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { portfolio, preferences, settings } from '../js/state.js';

const documentation = readFileSync(new URL('../docs/portfolio-json.md', import.meta.url), 'utf8');
const example = JSON.parse(documentation.match(/```json\r?\n([\s\S]*?)```/)[1]);

// Same steps as importPortfolio and exportPortfolio in app.js, without the interface.
function importAndExport(data) {
  portfolio.import(data);
  preferences.import(data.preferences);
  settings.applyExportable(data.preferences);
  return { ...portfolio.export(), preferences: { ...preferences.export(), ...settings.exportable } };
}

test('the documented example survives an import followed by an export', () => {
  const { syncedAt, ...exported } = importAndExport(example);
  const { syncedAt: documentedDate, ...documented } = example;
  assert.match(documentedDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(syncedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(exported, documented);
});

test('the token never leaves in the export', () => {
  settings.brapiToken = 'invented-token';
  assert.doesNotMatch(JSON.stringify(importAndExport(example)), /invented-token|brapiToken/);
});
