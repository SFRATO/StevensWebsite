// Checks the /nj-seller-closing-costs/ estimator against the figures published on
// the page (which match the NJ Division of Taxation fee schedules). Run with
// `npm run test:estimator`.
import assert from 'node:assert/strict';
import {
  estimateSellerFees,
  exitTaxFloorCents,
  formatCents,
  graduatedPercentFeeCents,
  realtyTransferFeeCents,
} from '../src/utils/njSellerFees.ts';

const cases: [string, () => void][] = [];
const test = (name: string, fn: () => void) => cases.push([name, fn]);
const d = (dollars: number) => Math.round(dollars * 100);

// The page's worked-examples table: price, standard fee, reduced fee.
const worked: [number, number, number][] = [
  [300_000, 1715, 525],
  [400_000, 3215, 1495],
  [500_000, 4175, 1925],
  [750_000, 6775, 3200],
];

for (const [price, std, reduced] of worked) {
  test(`RTF at ${price}: standard ${std}, reduced ${reduced}`, () => {
    assert.equal(realtyTransferFeeCents(price), d(std));
    assert.equal(realtyTransferFeeCents(price, true), d(reduced));
  });
}

test('schedule jump at $350,000 ($2,105) vs $350,500 ($2,739.80)', () => {
  assert.equal(realtyTransferFeeCents(350_000), d(2105));
  assert.equal(realtyTransferFeeCents(350_500), d(2739.8));
  assert.equal(formatCents(realtyTransferFeeCents(350_500)), '$2,739.80');
});

test('part of $500 counts as a full unit', () => {
  assert.equal(realtyTransferFeeCents(300_001), realtyTransferFeeCents(300_500));
  assert.ok(realtyTransferFeeCents(300_001) > realtyTransferFeeCents(300_000));
});

test('$1.2M example: RTF $11,995 + GPF 1% $12,000 = $23,995', () => {
  assert.equal(realtyTransferFeeCents(1_200_000), d(11995));
  assert.equal(graduatedPercentFeeCents(1_200_000), d(12000));
  const e = estimateSellerFees(1_200_000);
  assert.equal(e.totalCents, d(23995));
});

test('GPF: none at exactly $1M; Division example $2.75M owes $68,750', () => {
  assert.equal(graduatedPercentFeeCents(1_000_000), 0);
  assert.equal(graduatedPercentFeeCents(2_750_000), d(68750));
  assert.equal(graduatedPercentFeeCents(2_000_000), d(20000));
  assert.equal(graduatedPercentFeeCents(2_000_001), d(40000.02));
  assert.equal(graduatedPercentFeeCents(4_000_000), d(140000));
});

test('exit-tax floor is 2% of price, nonresidents only', () => {
  for (const [price, floor] of [[300_000, 6000], [400_000, 8000], [500_000, 10000], [750_000, 15000]]) {
    assert.equal(exitTaxFloorCents(price), d(floor));
  }
  assert.equal(estimateSellerFees(400_000).exitTaxFloorCents, 0);
  assert.equal(estimateSellerFees(400_000, { nonresident: true }).exitTaxFloorCents, d(8000));
  assert.equal(estimateSellerFees(400_000, { nonresident: true }).totalCents, d(3215 + 8000));
});

test('empty or invalid prices give zero', () => {
  for (const p of [0, -5, NaN, Infinity]) assert.equal(estimateSellerFees(p).totalCents, 0);
});

let failed = 0;
for (const [name, fn] of cases) {
  try {
    fn();
    console.log(`ok   ${name}`);
  } catch (err) {
    failed++;
    console.error(`FAIL ${name}\n     ${(err as Error).message}`);
  }
}
console.log(`\n${cases.length - failed}/${cases.length} passed`);
if (failed) process.exit(1);
