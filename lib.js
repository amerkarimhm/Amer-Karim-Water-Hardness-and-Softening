// Amer Karim Water Hardness and Softening - hardness as calcium carbonate from an EDTA titration, the degrees scales,
// the lime needed to soften temporary hardness, and the usual classification of the water (no DOM)
(function (root) {
  'use strict';

  var CACO3 = 100.09;   // g/mol
  var CAO = 56.08;      // g/mol
  var SCALES = { clark: 14.25, german: 17.85, french: 10 };

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }
  function positive(v, name) {
    var n = num(v, name);
    if (n <= 0) throw new Error(name + ' لازم يكون أكبر من صفر');
    return n;
  }

  // the titration: every mole of EDTA takes one mole of calcium carbonate equivalent
  function fromTitration(opts) {
    var o = opts || {};
    var vSample = positive(o.sampleVolumeMl, 'حجم العينة');
    var vEdta = positive(o.edtaVolumeMl, 'حجم الـ EDTA');
    var mEdta = positive(o.edtaMolarity, 'تركيز الـ EDTA');
    var mg = vEdta * mEdta * CACO3 * 1000 / vSample;
    return {
      mgPerL: mg,
      ppm: mg,
      molesEdta: vEdta * mEdta / 1000,
      equivalentCaco3Mg: vEdta * mEdta * CACO3 * 1000
    };
  }

  // the same hardness in the scales the textbooks and the water reports use
  function toDegrees(opts) {
    var o = opts || {};
    var mg = num(o.mgPerL, 'العسر بالمليجرام لكل لتر');
    if (mg < 0) throw new Error('العسر مش ممكن يكون بالسالب');
    return {
      mgPerL: mg,
      ppm: mg,
      clark: mg / SCALES.clark,
      german: mg / SCALES.german,
      french: mg / SCALES.french
    };
  }

  // temporary hardness only: calcium bicarbonate plus lime gives calcium carbonate and water
  function limeDose(opts) {
    var o = opts || {};
    var mg = positive(o.mgPerL, 'العسر المؤقت');
    var litres = o.volumeL === undefined ? 1 : positive(o.volumeL, 'حجم الماء');
    var caco3MolPerL = mg / CACO3;
    var caoMolPerL = caco3MolPerL / 2;
    var caoMgPerL = caoMolPerL * CAO;
    return {
      mgPerLCaO: caoMgPerL,
      totalCaOMg: caoMgPerL * litres,
      totalCaOG: caoMgPerL * litres / 1000,
      caco3MolPerL: caco3MolPerL
    };
  }

  // how the water is usually described on the report
  function classify(opts) {
    var o = opts || {};
    var mg = num(o.mgPerL, 'العسر');
    if (mg < 0) throw new Error('العسر مش ممكن يكون بالسالب');
    var band = mg < 60 ? 'soft' : mg < 120 ? 'moderately hard' : mg < 180 ? 'hard' : 'very hard';
    var arabic = { soft: 'ماء يسير', 'moderately hard': 'عسر متوسط', hard: 'ماء عسر', 'very hard': 'عسر شديد' };
    return { mgPerL: mg, band: band, label: arabic[band] };
  }

  var api = {
    CACO3: CACO3,
    CAO: CAO,
    SCALES: SCALES,
    fromTitration: fromTitration,
    toDegrees: toDegrees,
    limeDose: limeDose,
    classify: classify
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Hardness = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);