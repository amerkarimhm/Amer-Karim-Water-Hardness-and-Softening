const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const H = require('../lib.js');

test('a titration gives the hardness in milligrams of calcium carbonate per litre', () => {
  const r = H.fromTitration({ sampleVolumeMl: 50, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  assert.ok(Math.abs(r.mgPerL - 200.18) < 0.01, 'mg/L ' + r.mgPerL);
  assert.ok(Math.abs(r.ppm - r.mgPerL) < 1e-12);
  assert.ok(Math.abs(r.molesEdta - 1e-4) < 1e-15, 'moles ' + r.molesEdta);
  assert.ok(Math.abs(r.equivalentCaco3Mg - 10.009) < 0.001, 'equivalent mass in the sample ' + r.equivalentCaco3Mg);
});

test('the mass of equivalent in the sample is the hardness times the sample volume, in milligrams', () => {
  const r = H.fromTitration({ sampleVolumeMl: 50, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  assert.ok(Math.abs(r.equivalentCaco3Mg - r.mgPerL * 50 / 1000) < 1e-9, 'the two must agree');
  const big = H.fromTitration({ sampleVolumeMl: 200, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  assert.ok(Math.abs(big.equivalentCaco3Mg - 10.009) < 0.001, 'the mass depends on the EDTA only');
  assert.ok(big.mgPerL < r.mgPerL);
});

test('a bigger sample of the same water reads a lower hardness', () => {
  const small = H.fromTitration({ sampleVolumeMl: 25, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  const big = H.fromTitration({ sampleVolumeMl: 100, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  assert.ok(Math.abs(small.mgPerL - 400.36) < 0.02, 'small ' + small.mgPerL);
  assert.ok(Math.abs(big.mgPerL - 100.09) < 0.01, 'big ' + big.mgPerL);
  assert.ok(small.mgPerL > big.mgPerL);
});

test('the degrees scales divide by their own factors', () => {
  const d = H.toDegrees({ mgPerL: 200.18 });
  assert.ok(Math.abs(d.clark - 200.18 / 14.25) < 1e-9, 'clark ' + d.clark);
  assert.ok(Math.abs(d.german - 200.18 / 17.85) < 1e-9, 'german ' + d.german);
  assert.ok(Math.abs(d.french - 20.018) < 1e-9, 'french ' + d.french);
});

test('the lime dose is half a mole of calcium oxide per mole of calcium carbonate equivalent', () => {
  const r = H.limeDose({ mgPerL: 200.18, volumeL: 1 });
  assert.ok(Math.abs(r.mgPerLCaO - 56.08) < 0.01, 'mg/L CaO ' + r.mgPerLCaO);
  const thousand = H.limeDose({ mgPerL: 200.18, volumeL: 1000 });
  assert.ok(Math.abs(thousand.totalCaOG - 56.08) < 0.02, 'kg for a cubic metre ' + thousand.totalCaOG);
  assert.ok(Math.abs(thousand.totalCaOMg - 56080) < 20, 'mg total ' + thousand.totalCaOMg);
});

test('the water is classified on the usual four bands', () => {
  assert.strictEqual(H.classify({ mgPerL: 30 }).band, 'soft');
  assert.strictEqual(H.classify({ mgPerL: 60 }).band, 'moderately hard');
  assert.strictEqual(H.classify({ mgPerL: 119 }).band, 'moderately hard');
  assert.strictEqual(H.classify({ mgPerL: 150 }).band, 'hard');
  assert.strictEqual(H.classify({ mgPerL: 200 }).band, 'very hard');
  assert.strictEqual(H.classify({ mgPerL: 200 }).label, 'عسر شديد');
});

test('the titration and the degrees agree when round-tripped', () => {
  const r = H.fromTitration({ sampleVolumeMl: 100, edtaVolumeMl: 12.5, edtaMolarity: 0.02 });
  const d = H.toDegrees({ mgPerL: r.mgPerL });
  assert.ok(Math.abs(d.mgPerL - r.mgPerL) < 1e-9);
  assert.ok(Math.abs(d.french * 10 - r.mgPerL) < 1e-9);
});

test('bad inputs are refused with an Arabic message', () => {
  assert.throws(() => H.fromTitration({ sampleVolumeMl: 0, edtaVolumeMl: 10, edtaMolarity: 0.01 }), /أكبر من صفر/);
  assert.throws(() => H.fromTitration({ sampleVolumeMl: 50, edtaVolumeMl: 0, edtaMolarity: 0.01 }), /أكبر من صفر/);
  assert.throws(() => H.toDegrees({ mgPerL: -5 }), /بالسالب/);
  assert.throws(() => H.classify({ mgPerL: -1 }), /بالسالب/);
  assert.throws(() => H.limeDose({ mgPerL: 'abc' }), /رقم/);
});

test('the library works in a bare context with no module object', () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'lib.js'), 'utf8');
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  assert.strictEqual(typeof ctx.Hardness.fromTitration, 'function');
  const r = ctx.Hardness.fromTitration({ sampleVolumeMl: 50, edtaVolumeMl: 10, edtaMolarity: 0.01 });
  assert.ok(Math.abs(r.mgPerL - 200.18) < 0.01);
});

test('the page loads the same library the tests run', () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
  assert.ok(html.includes('lib.js'), 'the page must load lib.js');
  assert.ok(/Hardness\.(fromTitration|toDegrees|limeDose|classify)/.test(html), 'the page must call the library');
});