# Portfolio

UX research and human factors work, alongside street and travel photography.

**Live site:** [ehfang.github.io](https://ehfang.github.io)

![The Photography page: a photo from Macau beside a globe drawn in text characters, lit by the sun as it was when the photo was taken, with the real night sky behind it](docs/globe.jpg)

## The globe

The Photography page is built around a globe drawn in monospace characters. Each photo is a star on the globe at the place it was taken. Pick one and the globe turns to bring it to the front, and the light and sky change to match the moment the shutter fired.

### Drawn in type, cell by cell

Nothing is a texture or a 3D model. Each frame, every character cell on the disc is traced back to a latitude and longitude:

- **Land** comes from a 360 × 180 bitmask of 1° squares, built from the Natural Earth 1:50m outlines and packed into about 8 KB.
- **Ocean** is a sparse field of faint dots, on a checkerboard so it reads as texture rather than a fill.
- **Latitude and longitude lines** every 30° run across the water only. Their curves say "sphere" even when only an edge of the globe shows.

### Lit by the real sun

Every photo carries its timestamp. `src/lib/sun.ts` turns that into the **subsolar point**, the spot where the sun was directly overhead, using NOAA's low-precision solar formulas, which are accurate to well under a degree. The globe is lit from that point:

- the day side is bright
- the night side keeps enough fill light to show its coastlines
- a little twilight reaches past the terminator

When you step to another photo, the light eases round to its new position along the shortest path. A place's photos are ordered from morning to night, whatever day each was taken, so stepping through them moves the sun steadily one way around the globe.

### Choosing the characters

Land brightness is shown by ink density, not opacity. Every land character is drawn at full strength; the brighter steps simply use characters with more ink:

```
-  ~  =  *  #  $        darkest → brightest
```

Picking these took more testing than anything else on the page. The order isn't simply "more pixels means brighter", because the characters are only about 6 px tall on a desktop screen:

- **`@` was left out.** It is the usual choice for the densest step in ASCII art, but its curls blur at this size and it looked *dimmer* than `#`. `$` is built mostly from straight strokes, stays crisp, and reads as the top step.
- **`+` was left out** because it renders with the same ink as `=`, so two of the bands looked identical.
- **`%` was left out** because, placed between `#` and `$`, it looked brighter or dimmer than `#` depending on which band surrounded it: a simultaneous-contrast effect, not a difference in ink.

The bands are **rings of equal angular width** around the sun, measured as the angle from the subsolar point. They are not equal steps of light level, which left the bands uneven in width. With equal angles, the six bands read as concentric rings.

### Sharp at any size

The globe scales with scroll, which left some rows of text crisp and others soft and dim. Two fixes:

- **Matched resolution.** Once the scroll scale settles, the canvas is re-fitted to its actual on-screen size and device pixel ratio, instead of being drawn larger and downsampled.
- **Row snapping.** Each row's baseline is rounded to a whole device pixel, so the thin strokes (the dashes most of all) land on the pixel grid the same way in every row.

### The sky behind it

The starfield (`src/components/fx/Starfield.tsx`) is the real night sky at the moment of the photo: all 2,851 stars of magnitude 5.5 and brighter from the Hipparcos catalogue, via d3-celestial. Each star's colour comes from its B–V index, from blue-white for hot stars to orange for cool ones. The sky is lined up with the ground using Greenwich sidereal time, so it turns with the globe as you drag it.

### Handling

- **Spin and drag.** The globe spins slowly on its own (one turn about every two minutes) and can be dragged, with a little momentum. Turning towards a place tilts it towards that place without going all the way to the pole.
- **Stars are real buttons**, not canvas drawings, so they're focusable and clickable. They are repositioned every frame, nudged apart when two would overlap on screen, and fade out as they round the edge of the globe.
- **The photo's glow** behind each image is its dominant colour. It's computed by shrinking the image to a few pixels and weighting colourful, bright pixels more heavily, so a night street's neon wins over its black sky.
- **Reduced motion** is respected throughout.

## The rest of the site

- **Home** opens on a type-led hero over a custom WebGL shader (`LiquidIridescence`): domain-warped noise rendered at half resolution, paused when off screen, and shown as a single still frame under `prefers-reduced-motion`. Below it are research, publications, skills, awards, and contact.
- **Case studies** (`/work`) are long-form write-ups of research projects.
- **Photography** (`/photography`) is the globe and photo stack described above.

The visual language is dark editorial monochrome: type-led layouts, hairline borders, and generous whitespace, with colour kept for the hero water, the photos, and the gold of a hovered link.

## Built with

Vite, React 19, TypeScript, Tailwind CSS v4 (design tokens in `@theme`), Motion, and React Router. Fonts are self-hosted. All copy lives in typed modules under `src/data/`. Photography is downscaled at build time and declares its dimensions to avoid layout shift.

```bash
npm install
npm run dev      # local dev server
npm run build    # production build to dist/
```

```
src/
  components/globe/   the ASCII globe
  components/fx/      starfield, liquid shader, glows
  lib/sun.ts          subsolar point from a timestamp
  data/               content, land mask, star catalogue, photo places
  sections/           home-page sections
  pages/              home, case studies, photography
```

Every push to `main` builds the site and deploys it to GitHub Pages through `.github/workflows/deploy.yml`. A generated `404.html` lets client-side routes deep-link on static hosting, and the known routes (`/work`, each `/work/<slug>`, `/photography`) also get their own copy of the shell so they return a 200 status instead of a 404.
