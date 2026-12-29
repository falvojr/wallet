import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { t } from '../js/i18n.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const read = path => readFileSync(join(root, path), 'utf8').replaceAll('\r\n', '\n');
const filesIn = (folder, extension) => readdirSync(join(root, folder)).filter(name => name.endsWith(extension)).toSorted().map(name => `${folder}/${name}`);

const html = read('index.html');
const scripts = ['app.js', ...filesIn('js', '.js')];

test('the Service Worker precaches every app file', () => {
  const listed = [...read('sw.js').matchAll(/'\.\/([^']+)'/g)].map(match => match[1]);
  assert.deepEqual(listed.toSorted(), ['index.html', 'style.css', 'manifest.json', ...scripts].toSorted());
});

test('CDN libraries use an exact version', () => {
  const libraries = [...html.matchAll(/cdn\.jsdelivr\.net\/npm\/([^/"]+)/g)].map(match => match[1]);
  assert.ok(libraries.length > 0);
  assert.deepEqual(libraries.filter(library => !/@\d+\.\d+\.\d+$/.test(library)), []);
});

test('every interface text exists and is used', () => {
  const source = read('js/i18n.js');
  const code = [html, ...scripts.filter(path => path !== 'js/i18n.js').map(read)].join('\n');
  const defined = [...source.matchAll(/^ {4}(\w+):/gm)].map(match => match[1]);
  const used = [...code.matchAll(/\btn?\('(\w+)'|data-i18n[\w-]*="(\w+)"/g)].map(match => match[1] ?? match[2]);
  assert.deepEqual([...new Set(used)].filter(key => !defined.includes(key)), [], 'used but not defined');
  assert.deepEqual(defined.filter(key => !new RegExp(`['"]${key}['"]`).test(code)), [], 'defined but not used');
});

test('the static HTML shows the same texts as i18n.js', () => {
  const different = [];
  const compare = (key, actual) => {
    if (actual.replace(/\s+/g, ' ').trim() !== t(key)) different.push(key);
  };

  for (const [, attributes, text] of html.matchAll(/<[a-z]\w*((?:\s+[\w-]+(?:="[^"]*")?)*)\s*>([^<]*)/g)) {
    const attribute = name => attributes.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];
    if (attribute('data-i18n')) compare(attribute('data-i18n'), text);
    for (const name of ['title', 'aria-label', 'placeholder']) {
      if (attribute(`data-i18n-${name}`)) compare(attribute(`data-i18n-${name}`), attribute(name) ?? '');
    }
  }
  for (const [, tag, key, content] of html.matchAll(/<(\w+)[^>]*\sdata-i18n-html="(\w+)"[^>]*>([\s\S]*?)<\/\1>/g)) compare(key, content);

  assert.deepEqual(different, []);
});

test('the ADR index matches the ADR files', () => {
  const rows = [...read('docs/adr/README.md').matchAll(/^\| \[(\d{4})\]\(([^)]+)\) \| (.+?) \| (.+?) \| (.+?) \|$/gm)].map(match => match.slice(1));
  const records = filesIn('docs/adr', '.md').filter(path => !path.endsWith('README.md')).map(path => {
    const [, number, title] = read(path).match(/^# (\d{4})\. (.+)$/m);
    const field = name => read(path).match(new RegExp(`^- \\*\\*${name}\\*\\*: (.+)$`, 'm'))[1];
    return [number, path.replace('docs/adr/', ''), title, field('Tipo'), field('Status')];
  });
  assert.deepEqual(rows, records);
});

test('links between documents point to files that exist', () => {
  const broken = [];
  for (const path of ['README.md', 'AGENTS.md', ...filesIn('docs', '.md'), ...filesIn('docs/adr', '.md')]) {
    // Fenced blocks hold templates and examples, not links.
    const text = read(path).replace(/^```[\s\S]*?^```/gm, '');
    for (const [, target] of text.matchAll(/\]\((?!https?:|#)([^)#]+)[^)]*\)/g)) {
      if (!existsSync(join(root, dirname(path), target))) broken.push(`${path}: ${target}`);
    }
  }
  assert.deepEqual(broken, []);
});
