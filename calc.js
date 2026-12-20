// Wrap Calc maths. Pure functions, no DOM, so they run in the browser and in Node tests.
// All internal values are in centimetres; the UI converts for display.
//
// Method: the paper wraps once around the box ("around"), with a seam overlap, and the two
// ends of the box are closed with folded flaps ("across").
//   Pick one box side `a` to run along the roll axis; the other two sides are b and c.
//   around = 2 * (b + c) + seam
//   flap   = max(b, c) / 2 + end        (each end: half the larger end-face side, plus trim)
//   across = a + 2 * flap  =  a + max(b, c) + 2 * end
//   area   = around * across
// There are three choices for `a`; we compute all three and recommend the smallest.

export const CM_PER_IN = 2.54;
export const DEFAULTS_CM = { seam: 2, end: 1 };
export const MAX_CM = 200;

export const toCm = (v, unit) => (unit === "in" ? v * CM_PER_IN : v);
export const fromCm = (v, unit) => (unit === "in" ? v / CM_PER_IN : v);

/** Round up to a multiple of `step`, ignoring floating-point noise. */
export function ceilTo(value, step) {
  return Math.ceil(value / step - 1e-9) * step;
}

/** Practical cut size: round up to 0.5 cm or 1/8 in. */
export function cutSize(valueCm, unit) {
  return unit === "in" ? ceilTo(fromCm(valueCm, "in"), 0.125) : ceilTo(valueCm, 0.5);
}

/** All three layouts for a box, each with its formulas' numeric results. Sorted best first. */
export function layouts({ L, W, H, seam, end, roll = null }) {
  const dims = { L, W, H };
  const names = ["L", "W", "H"];
  const out = names.map((a) => {
    const [b, c] = names.filter((n) => n !== a).map((n) => dims[n]);
    const around = 2 * (b + c) + seam;
    const flap = Math.max(b, c) / 2 + end;
    const across = dims[a] + 2 * flap;
    const result = { a, aLen: dims[a], b, c, around, flap, across, area: around * across };
    if (roll != null) {
      // Roll width limits one sheet dimension. The piece may be turned, so use the smaller side.
      const fitsAround = around <= roll + 1e-9;
      const fitsAcross = across <= roll + 1e-9;
      result.fits = fitsAround || fitsAcross;
      result.rollLength = fitsAcross && (!fitsAround || around <= across) ? around : fitsAround ? across : null;
      result.rollAxis = result.fits ? (fitsAcross && (!fitsAround || around <= across) ? "across" : "around") : null;
    }
    return result;
  });
  const key = (r) => (roll != null ? (r.fits ? r.rollLength : Infinity) : r.area);
  return out.sort((x, y) => key(x) - key(y) || x.area - y.area);
}

/** Validate raw numbers (already in cm). Returns an array of messages; empty means OK. */
export function validate({ L, W, H, seam, end, roll }) {
  const errs = [];
  for (const [k, v] of Object.entries({ length: L, width: W, height: H })) {
    if (!Number.isFinite(v) || v <= 0) errs.push(`Enter a ${k} greater than zero.`);
    else if (v > MAX_CM) errs.push(`The ${k} looks too large (limit ${MAX_CM} cm).`);
  }
  if (Number.isNaN(seam)) errs.push("Enter a seam overlap, or 0 for none.");
  else if (!Number.isFinite(seam) || seam < 0) errs.push("Seam overlap cannot be negative.");
  if (Number.isNaN(end)) errs.push("Enter an end trim, or 0 for none.");
  else if (!Number.isFinite(end) || end < 0) errs.push("End trim cannot be negative.");
  if (roll != null && (!Number.isFinite(roll) || roll <= 0)) errs.push("Roll width must be greater than zero, or left empty.");
  return errs;
}
