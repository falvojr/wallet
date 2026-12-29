// Minimal localStorage for Node. Import it before any app module, because they read the storage when they load.
const stored = new Map();

globalThis.localStorage = {
  getItem: key => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
};
