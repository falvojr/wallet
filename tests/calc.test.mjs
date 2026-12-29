import { beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';

// The modules read localStorage when they load, so the stub must exist before the import.
const stored = new Map();
globalThis.localStorage = {
  getItem: key => stored.get(key) ?? null,
  setItem: (key, value) => stored.set(key, value),
};

const { portfolio, settings } = await import('../js/state.js');
const { classActualPct, portfolioTotalBRL, recommendedClasses, recommendedItems } = await import('../js/calc.js');

// Invented portfolio. Both classes are declared in BRL, so no quote is needed.
function importPortfolio({ fixedIncome = 0, cash = 0, house = 0, reserve = 0, reserveGoal = 0 }) {
  portfolio.import({
    fixedIncome: { target: 70, items: [{ id: 'CDB Banco', amount: fixedIncome }] },
    storeOfValue: { target: 30, items: [{ id: 'Reais em Espécie', amount: cash }] },
    assets: { items: house > 0 ? [{ id: 'Casa', amount: house }] : [] },
    emergencyReserve: { goal: reserveGoal, items: reserve > 0 ? [{ id: 'Tesouro Selic', amount: reserve }] : [] },
  });
}

beforeEach(() => {
  settings.recommendedClassCount = 1;
  settings.recommendedAssetCount = 1;
});

test('recommends the class below its target', () => {
  importPortfolio({ fixedIncome: 75000, cash: 25000 });
  assert.deepEqual(recommendedClasses(), ['storeOfValue']);
});

test('within the recommended class, picks the asset furthest below its share', () => {
  portfolio.import({
    fixedIncome: { target: 70, items: [{ id: 'CDB Banco', amount: 40000 }, { id: 'LCI Banco', amount: 10000 }] },
    storeOfValue: { target: 30, items: [{ id: 'Reais em Espécie', amount: 50000 }] },
  });
  assert.deepEqual(recommendedClasses(), ['fixedIncome']);
  assert.deepEqual(recommendedItems('fixedIncome'), ['LCI Banco']);
});

test('recommends nothing when every class is on target', () => {
  importPortfolio({ fixedIncome: 70000, cash: 30000 });
  assert.deepEqual(recommendedClasses(), []);
});

test('personal assets do not change percentages or recommendations', () => {
  importPortfolio({ fixedIncome: 75000, cash: 25000, house: 500000 });
  assert.equal(classActualPct('fixedIncome'), 75);
  assert.equal(classActualPct('storeOfValue'), 25);
  assert.deepEqual(recommendedClasses(), ['storeOfValue']);
});

test('a complete emergency reserve does not change percentages or recommendations', () => {
  importPortfolio({ fixedIncome: 70000, cash: 30000, reserve: 50000, reserveGoal: 50000 });
  assert.equal(classActualPct('fixedIncome'), 70);
  assert.deepEqual(recommendedClasses(), []);
});

test('an incomplete emergency reserve is the only recommendation', () => {
  importPortfolio({ fixedIncome: 75000, cash: 25000, reserve: 10000, reserveGoal: 50000 });
  assert.deepEqual(recommendedClasses(), ['emergencyReserve']);
});

test('the first contribution after the reserve follows the largest target', () => {
  importPortfolio({ reserve: 50000, reserveGoal: 50000 });
  assert.deepEqual(recommendedClasses(), ['fixedIncome']);
});

test('classes outside the rebalancing have no current percentage', () => {
  importPortfolio({ fixedIncome: 70000, cash: 30000, house: 500000, reserve: 50000, reserveGoal: 50000 });
  assert.equal(classActualPct('assets'), null);
  assert.equal(classActualPct('emergencyReserve'), null);
});

test('the portfolio total still includes every class', () => {
  importPortfolio({ fixedIncome: 70000, cash: 30000, house: 500000, reserve: 50000, reserveGoal: 50000 });
  assert.deepEqual(portfolioTotalBRL(), { total: 650000, partial: false });
});
