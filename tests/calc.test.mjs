// Hand-verified worked examples. Each expected number was worked out on paper first.
import test from "node:test";
import assert from "node:assert/strict";
import { layouts, cutSize, toCm, fromCm, validate, ceilTo } from "../calc.js";

const close = (a, b, msg) => assert.ok(Math.abs(a - b) < 1e-9, `${msg}: got ${a}, want ${b}`);

test("Example 1: 30 x 20 x 10 cm, seam 2, end 1", () => {
  // a=L: around 2(20+10)+2=62, flap 20/2+1=11, across 30+22=52, area 3224
  // a=W: around 2(30+10)+2=82, flap 15+1=16, across 20+32=52, area 4264
  // a=H: around 2(30+20)+2=102, flap 16, across 10+32=42, area 4284
  const r = layouts({ L: 30, W: 20, H: 10, seam: 2, end: 1 });
  assert.deepEqual(r.map((x) => x.a), ["L", "W", "H"]);
  close(r[0].around, 62, "around"); close(r[0].across, 52, "across"); close(r[0].area, 3224, "area");
  close(r[1].area, 4264, "area W"); close(r[2].area, 4284, "area H");
  assert.equal(cutSize(r[0].around, "cm"), 62);
});

test("Example 2: 15 cm cube, seam 2, end 1", () => {
  // around 2(15+15)+2=62, flap 7.5+1=8.5, across 15+17=32, area 1984; all three layouts equal
  const r = layouts({ L: 15, W: 15, H: 15, seam: 2, end: 1 });
  for (const x of r) { close(x.around, 62, "around"); close(x.across, 32, "across"); close(x.area, 1984, "area"); }
});

test("Example 3: 12 x 9 x 4 in, seam 1 in, end 0.5 in (inches)", () => {
  // a=L: around 2(9+4)+1=27, flap 4.5+0.5=5, across 12+10=22, area 594
  // a=W: around 2(12+4)+1=33, flap 6.5, across 9+13=22, area 726
  // a=H: around 2(12+9)+1=43, flap 6.5, across 4+13=17, area 731
  const cm = (v) => toCm(v, "in");
  const r = layouts({ L: cm(12), W: cm(9), H: cm(4), seam: cm(1), end: cm(0.5) });
  assert.deepEqual(r.map((x) => x.a), ["L", "W", "H"]);
  close(fromCm(r[0].around, "in"), 27, "around"); close(fromCm(r[0].across, "in"), 22, "across");
  close(fromCm(r[0].area, "in") / 2.54, 594, "area in2");
  close(fromCm(r[1].around, "in"), 33, "around W"); close(fromCm(r[2].around, "in"), 43, "around H");
  assert.equal(cutSize(r[0].around, "in"), 27);
});

test("Roll width picks the layout that fits with least roll used", () => {
  // Example 1 with a 40 cm roll: only the H layout has a side (42)... check each side vs 40:
  // L: 62/52 no; W: 82/52 no; H: 102/42 no -> nothing fits.
  let r = layouts({ L: 30, W: 20, H: 10, seam: 2, end: 1, roll: 40 });
  assert.ok(r.every((x) => !x.fits));
  // 52 cm roll: L (across 52) fits, roll length 62; W (across 52) fits, length 82; H (42) fits, length 102.
  r = layouts({ L: 30, W: 20, H: 10, seam: 2, end: 1, roll: 52 });
  assert.equal(r[0].a, "L"); close(r[0].rollLength, 62, "rollLength"); assert.equal(r[0].rollAxis, "across");
});

test("Rounding and validation", () => {
  close(ceilTo(61.0000000001, 0.5), 61, "float noise");
  assert.equal(cutSize(61.1, "cm"), 61.5);
  assert.equal(cutSize(toCm(27.01, "in"), "in"), 27.125);
  assert.equal(validate({ L: 0, W: 5, H: 5, seam: 2, end: 1 }).length, 1);
  assert.equal(validate({ L: 5, W: 5, H: 5, seam: -1, end: 1 }).length, 1);
  assert.equal(validate({ L: 5, W: 5, H: 5, seam: 2, end: 1 }).length, 0);
});

test("empty seam or end asks for a value or 0, negative says negative", () => {
  const base = { L: 30, W: 20, H: 10, seam: 2, end: 1, roll: null };
  assert.match(validate({ ...base, seam: NaN })[0], /Enter a seam overlap, or 0/);
  assert.match(validate({ ...base, end: NaN })[0], /Enter an end trim, or 0/);
  assert.match(validate({ ...base, seam: -1 })[0], /cannot be negative/);
  assert.deepEqual(validate(base), []);
});
