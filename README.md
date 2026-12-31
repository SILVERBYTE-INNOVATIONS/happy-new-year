# happy-new-year


A New Year countdown experience built by **Silverbyte Innovations**. Silver particles spell out **2026** and morph into **2027** at midnight on the viewer's own clock, with fireworks to ring in the new year.

## Demo

Once published with GitHub Pages, the live site will be available at:

```
https://SILVERBYTE-INNOVATIONS.github.io/happy-new-year/
```

## Features

- **3D particle countdown** — 9,000 silver particles form the digits `2026` and morph into `2027` at midnight (based on the viewer's local clock).
- **Live countdown timer** — displays hours, minutes, and seconds remaining in `HH:MM:SS` format.
- **Preview button** — lets visitors preview the midnight morph on demand for 5 seconds.
- **Fireworks finale** — a canvas-based particle burst plays when the clock hits midnight or during preview.
- **Shimmering wordmark** — an animated gradient sheen on the `SILVERBYTE` text.
- **Accessibility-aware** — respects `prefers-reduced-motion`; skips animation and fireworks for users who request reduced motion.
- **Responsive** — fits all four digits on any viewport, from mobile to ultrawide, with safe-area support for notched devices.

## How it works

The project is intentionally dependency-light:

- **Three.js (r128 via CDN)** renders the particle system using a custom `ShaderMaterial`.
- **Canvas 2D** is used offscreen to rasterize the digits `2`, `0`, `2`, `6`, and `7` into point samples, and on-screen for the fireworks.
- **GLSL shaders** handle per-particle animation: idle shimmer, morph interpolation between `2026` and `2027`, and a traveling wave during the transition.
- Only the **last digit** changes position (`6` → `7`); the first three digits stay still for a smoother, more readable effect.

### File structure

```
happy-new-year/
├── index.html     # Markup, font import, and script/CSS links
├── style.css      # Dark theme, layout, wordmark sheen animation
├── script.js      # Particle system, countdown logic, fireworks
└── README.md      # This file
```

## Running locally

No build step is required. Either open `index.html` directly, or serve the folder:

```bash
# Python 3
python -m http.server 8000
```

Then visit <http://localhost:8000>.

## Deployment

The project is published with **GitHub Pages**:

1. Go to **Settings → Pages**.
2. Set **Source** to `Deploy from a branch`.
3. Choose branch `main`, folder `/ (root)`, and save.
4. The site goes live at `https://SILVERBYTE-INNOVATIONS.github.io/happy-new-year/`.

## Customization

| What | Where |
|---|---|
| Target year | `midnight = new Date(2027, 0, 1).getTime()` in `script.js` |
| Particle count | `const N = 9000` in `script.js` |
| Preview duration | `previewUntil = Date.now() + 5000` in `script.js` |
| Wordmark text | `<div id="mark">SILVERBYTE</div>` in `index.html` |
| Brand colors | CSS custom properties and gradient in `style.css` |
| Fireworks density/speed | `fireworks()` in `script.js` |

## Browser support

Works in all modern browsers that support WebGL and `prefers-reduced-motion`. Tested in Chrome, Firefox, Safari, and Edge on desktop and mobile.

## License

© Silverbyte Innovations. All rights reserved.
````
