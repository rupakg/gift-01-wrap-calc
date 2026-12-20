// Wrap Calc: box dimensions in, paper size and cutting diagram out.
import config from "./series-config.js";
import { getGift, renderHeader, renderFooter, applyGiftTheme } from "./shell.js";
import { initShare } from "./share.js";
import { sparkleSVG, ribbonSVG } from "./tokens/graphics.js";
import { toCm, fromCm, cutSize, layouts, validate, DEFAULTS_CM } from "./calc.js";
import { diagramSVG } from "./diagram.js";

const gift = getGift(document.documentElement.dataset.gift);
if (!gift) throw new Error("Set <html data-gift> to a gift number from series-config.json");
applyGiftTheme(gift);
renderHeader(document.getElementById("site-header"));
renderFooter(document.getElementById("site-footer"), gift);
initShare({
  button: document.getElementById("share-btn"),
  status: document.getElementById("share-status"),
  fallbackInput: document.getElementById("share-fallback"),
  title: `${gift.name} | ${config.seriesName}`,
});

const $ = (id) => document.getElementById(id);
const form = $("calc-form");
const inputs = { L: $("in-l"), W: $("in-w"), H: $("in-h"), seam: $("in-seam"), end: $("in-end"), roll: $("in-roll") };
let unit = "cm";
const STORE = "wrapcalc.v1";

document.querySelector(".hero-art").innerHTML =
  `<span class="spark spark-1">${sparkleSVG({ size: 20, index: 0 })}</span><span class="spark spark-2">${sparkleSVG({ size: 14, index: 2 })}</span><span class="spark spark-3">${sparkleSVG({ size: 16, index: 4 })}</span>`;
$("ribbon-slot").innerHTML = ribbonSVG({ width: 240, height: 48 });

const dec = (v) => (Math.round(v * 100) / 100).toString();
function fmt(cm) {
  const v = unit === "in" ? fromCm(cm, "in") : cm;
  return `${(Math.round(v * 10) / 10).toFixed(1)} ${unit}`;
}
const fmtCut = (cm) => `${dec(cutSize(cm, unit))} ${unit}`;
const other = () => (unit === "cm" ? "in" : "cm");
function fmtOther(cm) {
  const o = other();
  return `${(Math.round(fromCm(cm, o) * 10) / 10).toFixed(1)} ${o}`;
}
const readNum = (el) => (el.value.trim() === "" ? NaN : Number(el.value));

function read() {
  const f = (el) => toCm(readNum(el), unit);
  const rollRaw = inputs.roll.value.trim();
  return {
    L: f(inputs.L), W: f(inputs.W), H: f(inputs.H), seam: f(inputs.seam), end: f(inputs.end),
    roll: rollRaw === "" ? null : f(inputs.roll),
  };
}

function render() {
  const v = read();
  const out = $("results");
  const errBox = $("errors");
  const anyBox = [inputs.L, inputs.W, inputs.H].some((el) => el.value.trim() !== "");
  const errs = validate(v);
  errBox.textContent = anyBox ? errs.join(" ") : "";
  if (errs.length) { out.hidden = true; return; }
  out.hidden = false;
  const lays = layouts(v);
  const pick = lays[0];
  const names = { L: "length", W: "width", H: "height" };
  const showRoll = v.roll != null;
  const rollOk = showRoll && pick.fits;
  const [around, across] = [pick.around, pick.across];
  $("paper-size").textContent = `${fmtCut(around)} x ${fmtCut(across)}`;
  $("paper-alt").textContent = `${fmtOther(around)} x ${fmtOther(across)} exact; cut sizes are rounded up (${unit === "in" ? "to 1/8 in" : "to 0.5 cm"}).`;
  $("paper-area").textContent = `Area about ${unit === "in" ? dec(fromCm(1, "in") ** 2 * pick.area) + " sq in" : dec(pick.area) + " sq cm"}.`;
  const roll = $("roll-result");
  roll.hidden = !showRoll;
  if (showRoll) {
    const rl = pick.rollLength;
    const axisName = pick.rollAxis === "across" ? "across" : "around";
    const axisLen = pick.rollAxis === "across" ? pick.across : pick.around;
    roll.textContent = rollOk
      ? `On a ${fmt(v.roll)} wide roll: run the "${axisName}" side (${fmtCut(axisLen)}) across the roll and cut ${fmtCut(rl)} along it.`
      : `A ${fmt(v.roll)} wide roll is too narrow for this box in any layout. Piece the paper or use a wider roll.`;
  }
  $("layout-note").textContent = `Layout: the box ${names[pick.a]} (${fmt(pick.aLen)}) runs along the paper's across direction${showRoll ? ", chosen to use the least roll" : ", chosen as the smallest of three"}.`;

  // formulas with the live numbers
  const b = pick.b, c = pick.c;
  $("formulas").innerHTML = [
    `<li><span class="f-name">Around</span> <code>2 x (b + c) + seam</code><br><code class="f-num">2 x (${fmt(b)} + ${fmt(c)}) + ${fmt(v.seam)} = ${fmt(pick.around)}</code></li>`,
    `<li><span class="f-name">End flap</span> <code>max(b, c) / 2 + trim</code><br><code class="f-num">${fmt(Math.max(b, c))} / 2 + ${fmt(v.end)} = ${fmt(pick.flap)}</code></li>`,
    `<li><span class="f-name">Across</span> <code>a + 2 x flap</code><br><code class="f-num">${fmt(pick.aLen)} + 2 x ${fmt(pick.flap)} = ${fmt(pick.across)}</code></li>`,
  ].join("");
  $("formula-key").textContent = `a = the box side along the paper's across direction (${fmt(pick.aLen)}); b and c = the other two sides (${fmt(b)}, ${fmt(c)}).`;

  // compare table
  $("compare-body").innerHTML = lays.map((l, i) =>
    `<tr${l === pick ? ' class="is-best"' : ""}><th scope="row">${names[l.a]} along</th><td>${fmt(l.around)} x ${fmt(l.across)}</td><td>${unit === "in" ? dec(fromCm(1, "in") ** 2 * l.area) : dec(l.area)}</td><td>${l === pick ? "Recommended" : ""}</td></tr>`
  ).join("");
  $("compare-head-area").textContent = unit === "in" ? "Area (sq in)" : "Area (sq cm)";

  $("diagram-wrap").innerHTML = diagramSVG({
    lay: pick, seam: v.seam, fmt: (x) => fmt(x),
    label: { around: `${fmt(pick.around)} around`, across: `${fmt(pick.across)} across` },
  });
  $("print-summary").textContent = `Box ${fmt(v.L)} x ${fmt(v.W)} x ${fmt(v.H)}. Cut ${fmtCut(around)} x ${fmtCut(across)}.`;
  save();
}

function save() {
  try { localStorage.setItem(STORE, JSON.stringify({ unit, vals: Object.fromEntries(Object.entries(inputs).map(([k, el]) => [k, el.value])) })); } catch {}
}
function restore() {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || "null");
    if (!s) return false;
    unit = s.unit === "in" ? "in" : "cm";
    for (const [k, el] of Object.entries(inputs)) if (typeof s.vals?.[k] === "string") el.value = s.vals[k];
    return true;
  } catch { return false; }
}

const exactCm = {};
const shownValue = {};
function setUnit(next, convert) {
  if (convert && next !== unit) {
    for (const [k, el] of Object.entries(inputs)) {
      if (el.value.trim() === "" || !Number.isFinite(Number(el.value))) continue;
      // An untouched converted value keeps its exact centimetres, so cm -> in -> cm does not drift.
      const cm = el.value === shownValue[k] ? exactCm[k] : toCm(Number(el.value), unit);
      el.value = dec(fromCm(cm, next));
      exactCm[k] = cm;
      shownValue[k] = el.value;
    }
  }
  unit = next;
  document.querySelectorAll('input[name="unit"]').forEach((r) => (r.checked = r.value === unit));
  document.querySelectorAll(".unit-label").forEach((n) => (n.textContent = unit));
  const step = unit === "in" ? "0.125" : "0.1";
  Object.values(inputs).forEach((el) => el.setAttribute("step", step));
}
function setDefaults() {
  // Friendly round defaults per unit: 2 cm / 1 cm, or 1 in / 0.5 in.
  inputs.seam.value = unit === "in" ? "1" : String(DEFAULTS_CM.seam);
  inputs.end.value = unit === "in" ? "0.5" : String(DEFAULTS_CM.end);
}
function setExample(L, W, H, u) {
  setUnit(u, false);
  setDefaults();
  inputs.L.value = L; inputs.W.value = W; inputs.H.value = H; inputs.roll.value = "";
  render();
}

const restored = restore();
setUnit(unit, false);
if (!restored) { setDefaults(); inputs.L.value = 30; inputs.W.value = 20; inputs.H.value = 10; }
document.querySelectorAll('input[name="unit"]').forEach((r) => r.addEventListener("change", () => { setUnit(r.value, true); render(); }));
form.addEventListener("input", render);
form.addEventListener("submit", (e) => e.preventDefault());
$("ex-shoebox").addEventListener("click", () => setExample(30, 20, 10, "cm"));
$("ex-cube").addEventListener("click", () => setExample(15, 15, 15, "cm"));
$("ex-book").addEventListener("click", () => setExample(12, 9, 4, "in"));
$("reset-defaults").addEventListener("click", () => { setDefaults(); render(); });
$("print-btn").addEventListener("click", () => window.print());
render();
