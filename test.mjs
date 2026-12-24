// node test.mjs: checks the sound maths in index.html against made-up audio with known answers.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const src = readFileSync(new URL('index.html', import.meta.url), 'utf8').match(/<script id="dsp">([\s\S]*?)<\/script>/)[1];
const { F, FOUND, MODEL, levels, deviation, suggest, mud, noises, forQuiet } = new Function(src + ';return {F,FOUND,MODEL,levels,deviation,suggest,mud,noises,forQuiet}')();
let seed = 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647 - 0.5;
const sr = 48000;
// Noise shaped like a source playing through the equalizer: a sum of random-phase tones at 24 per octave.
function room(src, eq, sec = 6, broken = () => 0) {
  const x = new Float32Array(sr * sec);
  for (let f = 40; f < 15000; f *= 2 ** (1 / 24)) {
    const db = eq.reduce((s, e, i) => s + e * Math.exp(-((Math.log2(f / F[i]) / 0.85) ** 2)), 0) - 0.8 * Math.log2(f / 1000) + broken(f);
    const a = Math.sqrt(MODEL[src](f) * f) * 10 ** (db / 20), w = 2 * Math.PI * f * (1 + rnd() * 0.01) / sr, p = rnd() * 7;
    for (let i = 0; i < x.length; i++) x[i] += a * Math.sin(w * i + p);
  }
  const pk = x.reduce((m, v) => Math.max(m, Math.abs(v)), 0); return x.map(v => v / pk / 2);
}
for (const s of ['cd', 'fm']) {
  const dev = eq => deviation(levels(room(s, eq), sr), s, sr);
  const flat = dev([0, 0, 0, 0, 0]), found = dev(FOUND);
  assert(Math.max(...flat.map(Math.abs)) < 2, s + ' flat reads flat: ' + flat);
  assert(mud(found) > 6, s + ' photographed sliders read muddy: ' + mud(found));
  let eq = FOUND; for (let i = 0; i < 3; i++) eq = suggest(eq, dev(eq), s);
  assert(Math.max(...dev(eq).map(Math.abs)) < 4, s + ' settles within three listens: ' + eq);
  console.log(s, 'mud', mud(found).toFixed(1), 'first advice', suggest(FOUND, found, s) + '', 'settles at', eq + '');
}
assert.deepEqual(suggest([2, -6, -2, 4, 6], [-3, 5.2, 1.6, 1.5, -5.3], 'cd'), [2, -6, -2, 4, 6], 'one-mark moves on music are left alone (real reading, 2026-12-24 11:06)');
assert.deepEqual(suggest([-6, -6, 2, 6, 6], forQuiet([-3.5, 2.1, 1.2, -2.2, 2.4], 14), 'cd'), [-2, -6, 2, 6, 6], 'balanced when loud (real reading, 11:17): 14 dB quieter should only raise the 100 slider');
const dull = deviation(levels(room('fm', [0, 0, 0, 0, 0], 6, f => f > 5000 ? -15 : 0), sr), 'fm', sr);
assert.equal(suggest([0, 0, 0, 0, 0], dull, 'fm')[4], 6, 'dead tweeter asks for the most treble');
const hiss = Float32Array.from({ length: sr * 15 }, () => rnd() * 0.01);
assert.equal(noises(hiss, sr).length, 0, 'steady hiss is not a chirp');
const chirpy = hiss.slice();
for (const t of [2, 5, 7.5, 11]) for (let i = 0; i < sr * 0.12; i++) chirpy[t * sr + i | 0] += 0.01 * Math.sin(2 * Math.PI * (3000 + 6000 * i / sr) * i / sr) * Math.sin(Math.PI * i / sr / 0.12);
const got = noises(chirpy, sr);
assert.equal(got.length, 4, 'finds four chirps'); assert(got.every(e => e.hz > 2500 && e.hz < 5500), JSON.stringify(got));
console.log('chirps', got.map(e => `${e.t.toFixed(1)}s ${Math.round(e.hz)}Hz`).join(', '), '\nall good');
