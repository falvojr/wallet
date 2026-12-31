# wallet

Minha Holding: a personal PWA to follow a buy and hold portfolio. It runs entirely in the browser, with no backend. Data stays in the user's `localStorage`, and the site is published by GitHub Pages from `main`.

This is the guide for people and AI agents who work in this repository.

**Language**: this file, code, comments, ADR file names and commit messages in English. The interface, the README and everything in `docs/` in Brazilian Portuguese.

## Map

| Path | What it holds |
| --- | --- |
| `README.md` | Entry point for people: how to use the app, the strategy behind it and common questions |
| `app.js` | Bootstrap, interface events (delegated on `#panels`), modals, import and export |
| `js/state.js` | Domain (`Portfolio`, `Preferences`, `PriceCache`, `Settings`), persistence and theme |
| `js/calc.js` | Pure calculations: totals, percentages and contribution recommendation |
| `js/render.js` | Interface rendering (template literals and `innerHTML`) |
| `js/chart.js` | Bubble chart (D3) and colors taken from the theme |
| `js/api.js` | Quotes (brapi.dev for equities, CoinGecko for crypto and exchange rates) |
| `js/i18n.js` | All interface texts (pt-BR) |
| `sw.js` | Service Worker (precache and runtime cache) |
| `docs/adr/` | Decisions, one per file |
| `docs/portfolio-json.md` | Format of the exported JSON, the contract between the app and whoever reads the backup |
| `tests/` | Calculation tests and repository checks, with Node's own runner and no dependencies |

Dependencies point one way: `render`, `chart` and `calc` read the state; `api` writes to `prices`; `app` coordinates everything; `i18n` depends on nobody.

## Rules

1. **Plain HTML, CSS and JavaScript (ES2023+)**, straight in the browser. No frameworks, TypeScript, bundlers, build step or npm dependencies.
2. **Only two external libraries**, D3 and Lucide, from a CDN and cached by the Service Worker. The URL carries the exact version (`d3@7.9.2`, not `d3@7`).
3. **Never commit tokens or portfolio data.** API tokens live only in the user's `localStorage`. Tests use invented portfolios.
4. **When an app file changes, increment `CACHE_NAME`** in `sw.js` (`holding-vN`), so installed apps receive the change. Once per pull request is enough.
5. **When the exported data changes, update** [docs/portfolio-json.md](docs/portfolio-json.md).
6. **Text the user sees always goes through `t()` or `tn()`** in `js/i18n.js`, never hardcoded in JavaScript.
7. **HTML built with template literals escapes user data** with `esc()` (in `js/render.js`).

## Workflow

1. Serve the project root with any static server, for example `python -m http.server 8123`. The Service Worker answers from the cache and updates in the background, so reload twice after changing a file.
2. Work on a branch and open a pull request to `main`. Merging publishes the app.
3. The interface has no automated tests. Check it in the browser: JSON import, Metas tab, table sorting, modals, Configurações and bubble chart.

## Decisions

One file per decision in [docs/adr](docs/adr/README.md), with context, decision and consequences. Read the existing ones before a structural change, and record a new one when the decision matters.

## Check and commit

- Run `node --test` in the project root (Node 22.7 or newer) before every commit. It must end with 0 failures. GitHub runs the same command on every pull request.
- Messages in English, as `type: what changed`, with `feat`, `fix`, `docs`, `refactor` or `chore`.

| File | What it checks |
| --- | --- |
| `tests/calc.test.mjs` | Percentages and contribution recommendation |
| `tests/portfolio-json.test.mjs` | The documented JSON example imports and exports without loss |
| `tests/project.test.mjs` | Offline files, CDN versions, interface texts, ADR index and documentation links |
| `tests/cache-version.test.mjs` | A new `CACHE_NAME` when the app changes compared with `origin/main` |

## Code conventions

- Lines up to 160 characters (see `.editorconfig`). The limit is a ceiling, not a goal:
  - single-line comments and simple expressions that fit are not broken;
  - chains with several steps, nested ternaries, long objects and blocks with more than one statement keep the usual indentation, even when they would fit on one line;
  - content strings (`js/i18n.js`) may exceed the limit and are not split with concatenation.
- Meaningful names, no abbreviations. Two-space indentation.
- Comments: `//` on a single line, `/* */` in multiline blocks. Sentences end with a period and respect the 160 columns. In multiline blocks, a line breaks only at the end of a sentence. Section titles are short `//` comments, without decorative dashes.
- List and table events are delegated on `#panels` with data attributes (`data-goto`, `data-sort`, `data-toggle-chart`).
- Modals use the native `<dialog>` with `showModal()`. Their internal state is cleared on the `close` event.
- `localStorage` uses the `holding_*` keys defined in `STORAGE_KEYS` (`js/state.js`). Every import goes through `normalizePortfolioData`.
- Accessibility: a clickable control is a `<button>`, a sortable table exposes `aria-sort`, the active tab exposes `aria-current`.
- Material Design 3 is the interface reference. Design tokens live in `style.css`, with light and dark themes through `[data-theme]`.
