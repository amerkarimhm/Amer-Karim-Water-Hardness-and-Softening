# Amer Karim - Water Hardness and Softening

An Arabic study tool for the water chapter of the Thanawiya Amma chemistry course: hardness measured by an EDTA titration, the scales the numbers are reported in, the lime needed to soften temporary hardness, and the usual description of the water.

**Live page:** https://amerkarimhm.github.io/Amer-Karim-Water-Hardness-and-Softening/

## What it does

- **From a titration.** Give the sample volume, the volume of EDTA used and the EDTA concentration, and the page gives the hardness in milligrams of calcium carbonate per litre, the moles of EDTA used and the mass of calcium carbonate equivalent.
- **The scales.** Convert that number to ppm, Clark degrees, German degrees and French degrees.
- **Softening.** Give the temporary hardness and the volume of water, and the page gives the calcium oxide needed per litre and in total.
- **The description.** Say whether the water is soft, moderately hard, hard or very hard.

## The chemistry

Hardness is reported as the mass of calcium carbonate equivalent in a litre of water. In a titration with EDTA, one mole of EDTA takes one mole of the calcium and magnesium ions, so

    mg/L as CaCO3 = (V(EDTA) in mL x M(EDTA) x 100.09 x 1000) / V(sample) in mL

The scales divide that same number by their own factor: 14.25 for a Clark degree, 17.85 for a German degree and 10 for a French degree.

Temporary hardness comes from calcium bicarbonate. Boiling or adding lime turns it into calcium carbonate:

    Ca(HCO3)2 + Ca(OH)2  ->  2 CaCO3 + 2 H2O

Two calcium carbonate equivalents per mole of lime, so the calcium oxide needed is half a mole per mole of equivalent, that is 56.08 / 2 = 28.04 g per mole of CaCO3 equivalent.

The usual bands: soft below 60 mg/L, moderately hard to 120, hard to 180, very hard above that.

## Running it

Open `index.html` in a browser. Nothing to install, no network calls, no tracking. The chemistry lives in `lib.js` and runs unchanged in the browser and in Node.

```bash
npm test
```

## Tests

Nine tests in `test/hardness.test.js` with the built-in `node:test` runner: the titration result against the formula, a bigger sample reading lower for the same EDTA volume, the three degrees scales, the lime dose per litre and for a cubic metre, the four classification bands with their boundaries, a round trip from titration to degrees, the input checks in Arabic, the library loaded in a bare context with no `module` object, and that the page loads the same library the tests run.

## Licence

MIT, see `LICENSE`.