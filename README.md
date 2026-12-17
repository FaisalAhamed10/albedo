# ALBEDO

An immersive flagship store for a fictional dermatologist-led skincare brand. "Albedo" is the share of light a surface gives back.

## Run it

```
npm install
npm run dev       # http://localhost:5330
npm run build     # type-check and production build into dist/
npm run preview   # serves dist/ on http://localhost:5331
```

Hosting in a subfolder (GitHub Pages): set `VITE_BASE_PATH=/repo-name/` when building, and copy `dist/index.html` to `dist/404.html`.

## Structure

```
src/
  App.tsx              routes, page transitions, light/dark world switching
  data/                products (prices in INR), ingredients, concerns, reviews, articles
  lib/store.ts         cart, wishlist, compare, account, orders (localStorage)
  lib/motion.ts        GSAP, ScrollTrigger, SplitText, Lenis, WebGL checks
  components/          nav, intro film, footer, overlays, shared UI, ingredient diagrams
  home/                Hero (relightable photo shader), Light and Dark sections
  three/               procedural packages, product viewer, niacinamide molecule
  pages/               shop, product, science, journal, checkout, account, compare
scripts/
  render.py            Blender/Cycles product photography
  images.py            renders -> responsive WebP
```

## How the visuals were made

- Product and ingredient pictures are original renders. To redo them:
  `blender -b --factory-startup -P scripts/render.py -- OUT_DIR hero still:all detail:all dark:all ing:all`, then `python scripts/images.py OUT_DIR`.
- The hero was rendered once per light. A small WebGL shader adds the five exposures, so the pointer moves the lighting.
- The 3D products are generated in code. No model files are used.
- Skin, laboratory and interior photographs load from Unsplash.

## Fallbacks

- `prefers-reduced-motion`: no intro, smooth scroll, pinning or reveals.
- No hardware WebGL: photographs replace every 3D scene. Add `?no3d` to a URL to preview this.

## Before using this for a real client

Brand name, formulas, pH values, prices, ratings, reviews and stories are samples. Checkout, accounts and the newsletter are simulated and store data only in the visitor's browser. Have regulatory copy (especially SPF claims) reviewed, and trademark-check the name.
