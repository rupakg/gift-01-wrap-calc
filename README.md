# Wrap Calc (Gift 1)

![Wrap Calc preview](og/og.png)

Enter a box's length, width and height and get the wrapping paper sheet size, with the seam overlap and end trim shown, a cutting diagram (inline SVG) and the formulas with your numbers filled in. Works in cm and inches. Optional roll width picks the layout that uses the least roll. Free, MIT licensed, provided as-is.

Part of the Playing Santa: Gifts Unwrapped series. Find every gift at the [Gifting Apps Hub](https://playing-santa-hub.vercel.app/).

Try it: [Wrap Calc](https://gift-01-wrap-calc.vercel.app/)

## How to use

1. Open the app and pick your units, **cm** or **in**.
2. Enter the box's **Length**, **Width** and **Height**. No box handy? Tap one of the examples (Shoebox, Cube or Book box) to fill them in.
3. Check the **Allowances**. Seam overlap and end trim start at sensible defaults; change them for thick paper or neat corners, or press **Reset allowances**.
4. If your paper comes on a roll, enter the **Roll width** (optional). The app then picks the layout that uses the least roll.
5. Read **Paper you need**: the sheet size to cut, with the overlap and trim shown.
6. Follow the **Cutting diagram** to mark and cut the sheet. Open **The formulas** to see the working with your numbers, or **Other ways to lay the paper** to compare the three layouts.
7. Press **Print the cutting guide** to take it to the wrapping table, or use **Share this gift** to pass the app on.

Your numbers are remembered in your browser only, so the app is ready where you left off.

## Stack

Plain HTML, CSS and ES modules. No dependencies, no build step, no backend, no third-party scripts, no API keys. Inputs are remembered in `localStorage` only (key `wrapcalc.v1`).

## Run it

```
python3 -m http.server 9001   # then open http://localhost:9001 (ES modules need http, not file://)
npm test                      # hand-verified worked examples (node:test, Node 20+)
npm run lint
npm run build                 # repo check: LICENSE, README, disclaimer, no third-party scripts, key scan
```

## The method

Sheet: "around" runs around the box, "across" runs along the box plus the end flaps. Pick one box side `a` to run across; the other two are `b` and `c`.

- around = 2 x (b + c) + seam overlap
- end flap = max(b, c) / 2 + end trim
- across = a + 2 x end flap

All three choices of `a` are computed and the smallest sheet is recommended (or, with a roll width, the least roll used). Defaults: seam overlap 2 cm (1 in), end trim 1 cm (0.5 in). Cut sizes round up to 0.5 cm or 1/8 in. This is an estimate for a standard single wrap with folded ends; thick paper, ribbon or very uneven boxes may need more.

## Tests

`tests/calc.test.mjs` holds three hand-worked examples (30 x 20 x 10 cm, a 15 cm cube, 12 x 9 x 4 in), roll-width cases and rounding/validation. The expected numbers are written out in the comments.

## Files

- `calc.js` pure maths (no DOM); `diagram.js` SVG builder; `app.js` UI wiring
- `shell.js`, `share.js`, `series-config.*`, `tokens/`, `scripts/` come from the plain template (do not edit)
- `og/og.png` original Open Graph image (1200 x 630); its OG tags point at https://gift-01-wrap-calc.vercel.app/

## Attributions

All graphics are original inline SVG or generated art; no third-party fonts, images or code. System fonts only.

## License

MIT, see `LICENSE`. Hosting: Vercel (`*.vercel.app`).
