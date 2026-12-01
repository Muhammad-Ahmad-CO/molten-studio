# Molten Studio

A one-page studio site in hot yellow and black, built around liquid.
Interfaces, motion and identities for ambitious brands.

This is a rebrand and upgrade of the MIT-licensed "Molten Ink" React +
Vite + Tailwind CSS v4 template by Kedhareswer Naidu. The original
template's liquid/WebGL core (navy loader, pointer-following ink, roaming
blob, scroll-growing showreel) is kept intact; on top of it this version
adds a professional client identity, a real rendered showreel video, a
featured-work accordion, a motion footer, liquid-glass buttons, an amber
aurora behind the manifesto and a post-loader thumbnail morph.

## What is inside

- **Studio identity** — Molten Studio: wordmark "Molten" + script "studio",
  tagline "Interfaces, motion and identities for ambitious brands.",
  12 client projects (Noor Bank, Atlas Coffee Co., Meridian Hotels, Pulse
  Fitness, Halcyon Skincare, Orbit Pay, Fern & Field, Vantage Motors,
  Lumen Audio, Casa Verde, Northwind Energy, Bloom Floral) and contact
  hello@moltenstudio.co.
- **Real showreel video** — `public/assets/showreel.mp4` (1920x1080, 12s):
  a Sumi brush-stroke title ("MOLTEN STUDIO / SHOWREEL 2026") followed by
  a golden Aurora Silk loop. Rendered with Remotion 4 from the MIT
  21st.dev blocks `@21st/components/sumi-brush-title` and
  `@21st/components/aurora-silk`, recoloured hot yellow on black. The
  glass play button really plays/pauses it and the progress ring tracks
  real playback.
- **Wow layer** (`src/wow.ts` + `src/wow.css`, additive only) — scroll-
  expanding showreel with "scroll to expand" tag, motion footer (curtain
  clip reveal + parallax, diagonal marquee, gradient-masked REACH OUT
  wipe-in, spring magnetic email pill), 5-strip featured-work accordion
  above the 12-item grid, manifesto text-rotate ("We make them loud /
  liquid / unforgettable"), liquid-glass buttons, amber aurora behind the
  manifesto only, post-loader thumbnail morph into an ink-blob arc.
- **Footer glove** — the gloved peace-sign hand (`public/assets/glove.webp`,
  433x848) sits over the sign-off and drifts gently with the cursor
  (static on touch / reduced motion).
- **Local assets** — every image and the video live in `public/assets/`;
  nothing is hotlinked from a CDN.

## Run it

```bash
npm install
npm run dev      # local dev server
npm run build    # production build into dist/
npm run preview  # serve the production build locally
```

Requires Node 20+.

## Deploy (Vercel)

Import this repo in Vercel. Framework preset: **Vite**. Build command
`npm run build`, output directory `dist` (see `vercel.json`). No
environment variables are needed.

## Credits

- Original template: "Molten Ink" by Kedhareswer Naidu (MIT).
- Showreel blocks: Aurora Silk and Sumi Brush Title by 21st.dev (MIT),
  rendered locally with Remotion and recoloured for this site.
