// Cutting diagram as inline SVG. Sheet: "around" runs left to right, "across" top to bottom.
// Faces run b, c, b, c then the seam overlap strip. Dashed lines are folds. System fonts only.
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function diagramSVG({ lay, seam, fmt, label }) {
  const VW = 340, PAD_L = 30, PAD_T = 22, PAD_R = 12, PAD_B = 34;
  const maxH = 300;
  const k = Math.min((VW - PAD_L - PAD_R) / lay.around, (maxH - PAD_T - PAD_B) / lay.across);
  const w = lay.around * k, h = lay.across * k;
  const VH = Math.round(h + PAD_T + PAD_B);
  const x0 = PAD_L, y0 = PAD_T;
  const flap = lay.flap * k, a = lay.aLen * k, b = lay.b * k, c = lay.c * k, s = seam * k;
  const xs = [x0, x0 + b, x0 + b + c, x0 + 2 * b + c, x0 + 2 * b + 2 * c];
  const yTop = y0 + flap, yBot = y0 + flap + a;
  const cx = (i, j) => (xs[i] + xs[j]) / 2;
  const showFaceText = (xs[1] - xs[0]) > 38 && a > 16;
  const names = [lay.b, lay.c, lay.b, lay.c];
  const faceLabels = ["Side", "Side", "Side", "Side"];
  let g = "";
  g += `<rect class="dg-sheet fx-dg" x="${x0}" y="${y0}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"/>`;
  g += `<rect class="dg-flap fx-dg" style="--i:1" x="${x0}" y="${y0}" width="${(w - s).toFixed(1)}" height="${flap.toFixed(1)}"/>`;
  g += `<rect class="dg-flap fx-dg" style="--i:1" x="${x0}" y="${yBot.toFixed(1)}" width="${(w - s).toFixed(1)}" height="${flap.toFixed(1)}"/>`;
  g += `<rect class="dg-box fx-dg" style="--i:2" x="${x0}" y="${yTop.toFixed(1)}" width="${(w - s).toFixed(1)}" height="${a.toFixed(1)}"/>`;
  g += `<rect class="dg-seam fx-dg" style="--i:3" x="${(x0 + w - s).toFixed(1)}" y="${y0}" width="${s.toFixed(1)}" height="${h.toFixed(1)}"/>`;
  for (const x of xs.slice(1, 4)) g += `<line class="dg-fold" x1="${x.toFixed(1)}" y1="${y0}" x2="${x.toFixed(1)}" y2="${(y0 + h).toFixed(1)}"/>`;
  g += `<line class="dg-fold" x1="${x0}" y1="${yTop.toFixed(1)}" x2="${(x0 + w).toFixed(1)}" y2="${yTop.toFixed(1)}"/>`;
  g += `<line class="dg-fold" x1="${x0}" y1="${yBot.toFixed(1)}" x2="${(x0 + w).toFixed(1)}" y2="${yBot.toFixed(1)}"/>`;
  if (showFaceText) {
    const my = (yTop + yBot) / 2;
    [[0, 1, lay.b], [1, 2, lay.c], [2, 3, lay.b], [3, 4, lay.c]].forEach(([i, j, v], n) => {
      g += `<text class="dg-face" x="${cx(i, j).toFixed(1)}" y="${my.toFixed(1)}" text-anchor="middle">${esc(fmt(v))}</text>`;
    });
  }
  if (flap > 14) {
    g += `<text class="dg-note" x="${(x0 + (w - s) / 2).toFixed(1)}" y="${(y0 + flap / 2 + 4).toFixed(1)}" text-anchor="middle">end flap</text>`;
    g += `<text class="dg-note" x="${(x0 + (w - s) / 2).toFixed(1)}" y="${(yBot + flap / 2 + 4).toFixed(1)}" text-anchor="middle">end flap</text>`;
  }
  if (s > 9) g += `<text class="dg-note" transform="translate(${(x0 + w - s / 2 + 4).toFixed(1)} ${(y0 + h / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">seam overlap</text>`;
  // dimension labels
  g += `<text class="dg-dim" x="${(x0 + w / 2).toFixed(1)}" y="${(y0 + h + 22).toFixed(1)}" text-anchor="middle">${esc(label.around)}</text>`;
  g += `<text class="dg-dim" transform="translate(12 ${(y0 + h / 2).toFixed(1)}) rotate(-90)" text-anchor="middle">${esc(label.across)}</text>`;
  const desc = `Cutting diagram. Cut a sheet ${label.around} by ${label.across}. Dashed lines show where the paper folds around the box; shaded bands are end flaps and the seam overlap.`;
  return `<svg class="diagram" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="${esc(desc)}" focusable="false">${g}</svg>`;
}
