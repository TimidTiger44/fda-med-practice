import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getNdcCandidates, formatNdc } from '../src/utilities/ndc.js';
import { getDrugsByNdc, getDrugByPackageNdc } from '../src/utilities/drugApi.js';

// Synthetic, non-clinical test data, not an actual medication listing.
const result = {
  product_id: '12345-678_test',
  generic_name: 'Example generic',
  brand_name: 'Example brand',
  active_ingredients: [{ name: 'Ingredient A', strength: '10 mg/1' }, { name: 'Ingredient B', strength: '5 mg/1' }],
  packaging: [
    { package_ndc: '12345-678-09', description: 'Example package' },
    { package_ndc: '12345-678-10' },
  ],
};
const otherResult = {
  ...result,
  product_id: '12345-0678_second',
  packaging: [{ package_ndc: '12345-0678-9' }],
};

test('handles all three padding positions and ambiguous values', () => {
  assert.deepEqual(getNdcCandidates('01234-5678-90'), ['1234-5678-90']);
  assert.deepEqual(getNdcCandidates('12345-0678-90'), ['12345-678-90']);
  assert.deepEqual(getNdcCandidates('12345-6789-01'), ['12345-6789-1']);
  assert.deepEqual(getNdcCandidates('12345-0678-09'), ['12345-678-09', '12345-0678-9']);
  assert.equal(formatNdc('12345-678-09'), '12345-0678-09');
  assert.equal(formatNdc('12345-0678-9'), '12345-0678-09');
  assert.throws(() => getNdcCandidates('1234'), /format/);
});

test('searches all candidates and excludes nonmatching packages', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    assert.equal(url.searchParams.get('search'), 'packaging.package_ndc:"12345-678-09" OR packaging.package_ndc:"12345-0678-9"');
    return new Response(JSON.stringify({ results: [result, otherResult] }));
  });
  const drugs = await getDrugsByNdc('12345-0678-09');
  assert.equal(drugs.length, 2);
  assert.equal(drugs[0].genericName, 'Example generic');
  assert.equal(drugs[0].brandName, 'Example brand');
  assert.equal(drugs[0].strength, 'Ingredient A: 10 mg/1; Ingredient B: 5 mg/1');
  assert.equal(drugs[0].packageNdc, '12345-678-09');
  assert.equal(drugs[1].packageNdc, '12345-0678-9');
});

test('loads the selected product by exact package NDC and product ID', async t => {
  t.mock.method(globalThis, 'fetch', async () =>
    new Response(JSON.stringify({ results: [result] }))
  );
  const drug = await getDrugByPackageNdc('12345-678-09', result.product_id);
  assert.equal(drug.packageDescription, 'Example package');
  assert.equal(await getDrugByPackageNdc('12345-678-09', 'incorrect'), null);
});

test('treats 404 as no result and reports other HTTP errors', async t => {
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    new Response(null, { status: 404 })
  );
  assert.deepEqual(await getDrugsByNdc('12345-0678-09'), []);
  fetchMock.mock.mockImplementation(async () => new Response(null, { status: 429 }));
  await assert.rejects(getDrugsByNdc('12345-0678-09'), /HTTP 429/);
});
