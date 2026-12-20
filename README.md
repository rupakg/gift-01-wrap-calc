# Wrap Calc (Gift 1)

Enter a box's length, width and height and get the wrapping paper sheet size, with the seam overlap and end trim shown, a cutting diagram (inline SVG) and the formulas with your numbers filled in. Works in cm and inches. Optional roll width picks the layout that uses the least roll. Part of the "Playing Santa: Gifts Unwrapped" series. Free, MIT licensed, provided as-is.

## Stack

Plain HTML, CSS and ES modules. No dependencies, no build step, no backend, no third-party scripts, no API keys. Inputs are remembered in `localStorage` only (key `wrapcalc.v1`).

## Run it

```
python3 -m http.server 8000   # then open http://localhost:8000 (ES modules need http, not file://)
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
- `og/og.png` original Open Graph image (1200 x 630); replace the `REPLACE_ME` host in `index.html` once the Vercel URL exists

## Attributions

All graphics are original inline SVG or generated art; no third-party fonts, images or code. System fonts only.

## License

MIT, see `LICENSE`. Hosting: Vercel (`*.vercel.app`).
