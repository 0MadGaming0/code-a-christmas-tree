# A Magical Christmas Experience

An interactive, code-generated Christmas scene set in a snowy winter village. Built with vanilla HTML, CSS, JavaScript ES modules, HTML5 Canvas 2D, Three.js (WebGL), and the Web Audio API — with no build step and no image assets.

## Table of Contents

- [About the Project](#about-the-project)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Project Structure](#project-structure)
- [Controls & Interactions](#controls--interactions)
- [Visual Design](#visual-design)
- [Image-Free Design](#image-free-design)
- [Future Improvements](#future-improvements)
- [License](#license)

## About the Project

Created in the spirit of a creative-coding challenge (similar to Code-a-Pookalam), this project turns code into a winter wonderland rather than relying on static images or templates. The scene centers on an illuminated evergreen tree surrounded by a warm European-style Christmas village, interactive wrapped gifts, falling snow, a procedural Web Audio arrangement of *Carol of the Bells*, and a 3D flying Santa sleigh gliding across a moonlit sky.

## Features

- **Procedurally Generated Christmas Tree** (`tree.js`)
  - Offscreen high-DPI cached evergreen body with a sculpted bark trunk, deep volumetric interior shadow, 10 overlapping pine bough tiers, curved multi-tone pine needles, and snow-dusted tips.
  - 168 independently twinkling, pulsing, and colour-shifting fairy lights wrapped in organic spirals with additive glow halos.
  - Velvet crimson ribbons with gold trim and golden beaded garlands with animated travelling light waves.
  - 44 glossy interactive baubles (ruby, gold, silver, sapphire, emerald) with specular reflections, ambient pendulum sway, hover aura, and spring-physics click bursts.
  - Faceted 8-point golden Bethlehem star topper with pulsing corona, diffraction beams, subtle rotation, and orbiting stardust particles.
- **Interactive Christmas Presents** (`tree.js`, `index.html`, `styles.css`, `app.js`)
  - 7 uniquely patterned presents under the tree (stripes, diagonal, dots, stars, foil, plaid) with idle floating, sparkle glints, hover lift, and a `"Click to unwrap!"` tooltip.
  - Clicking any present focuses a matching 3D CSS gift box, detaches the bow, flips open the hinged lid, emits a golden light beam and sparkles, and reveals a cream-and-gold greeting card with **`MERRY CHRISTMAS & HAPPY NEW YEAR!`** and a unique New Year message per gift.
  - Gifts open independently, prevent rapid-click animation conflicts, close smoothly (`Close Card`, backdrop click, or `Escape`), and can be reopened anytime without hiding the rest of the collection.
- **Cinematic 3D Flying Santa & Reindeer** (`santa3d.js`)
  - Procedural Three.js WebGL scene rendered on a transparent overlay across the upper moonlit sky so the tree and presents stay unobstructed.
  - Sculpted Santa Claus (rosy cheeks, gold spectacles, layered white beard, drooping hat with bouncing pom-pom, fur-trimmed red coat, brown belt with gold buckle, waving right arm), red-and-gold sleigh with runners, lantern, toy sack, and miniature gifts, plus 3 animated flying reindeer with branching antlers, harnesses, bells, golden reins, and Rudolph's pulsing red nose.
  - Smooth looping trajectory with natural pitch/bank tilt, sparkling runner trail, and a projected speech bubble (`"HO! HO! HO!"` → `"MERRY CHRISTMAS!"` → `"WISHING YOU A WONDERFUL NEW YEAR!"`).
  - Includes a built-in 2D Canvas procedural fallback if WebGL or the Three.js CDN is unavailable.
- **Magical Christmas Village & Winter Environment** (`environment.js`)
  - Deep midnight-blue to arctic-emerald sky with subtle shifting aurora veil, twinkling starfield, occasional shooting stars, and a glowing full moon with subtle lunar craters.
  - Distant snowy mountain ridges, frosted pine silhouettes, winding snow-covered pathway, vintage street lamps with golden pools, and 6 distinct European cottages (simplified to 2 on narrow mobile screens) featuring snow-draped roofs, colourful eaves lights, warm glowing multi-pane windows, doors with holly wreaths, snow-capped fences, and rising chimney smoke.
  - Multi-depth parallax snowfall, ambient stardust motes, and bounded sparkle/wish burst particles.
- **Festive Audio** (`audio.js`, `santa-hohoho.mp3`)
  - Procedural Web Audio API arrangement of the public-domain traditional melody *Carol of the Bells* (*Shchedryk*, Mykola Leontovych, 1914) in G minor (3/4 time, 156 BPM) using additive celesta/bell voices, chimes, filtered string pad bass, subtle sleigh-bell mist, and a procedurally generated hall reverb.
  - Visual tree lights, star radiance, aurora, and garland pulses react softly to the music.
  - Dedicated Santa voice playback using the bundled `santa-hohoho.mp3` audio clip (no TTS or buzzing oscillator voice), synced to the speech bubble without interrupting the background music.
  - Gentle chime arpeggio when unwrapping a present.
- **Responsive UI & Accessibility**
  - Floating glassmorphic control dock that adapts across desktop and mobile viewports.
  - Semantic HTML, visible keyboard focus rings, ARIA labels/states, and `prefers-reduced-motion` support.

## Technology Stack

- **Markup & Styling:** HTML5, CSS3 (custom properties, gradients, 3D transforms, keyframes, media queries)
- **Scripting:** Vanilla JavaScript (ES Modules, no framework, no bundler)
- **2D Rendering:** HTML5 Canvas 2D API with high-DPI (`devicePixelRatio`) scaling and offscreen caching
- **3D Rendering:** Three.js `0.170.0` loaded as an ES module from jsDelivr CDN (with automatic 2D fallback)
- **Audio:** Web Audio API (procedural synthesis & convolution reverb) + HTML5 `Audio` (`santa-hohoho.mp3`)
- **Typography:** Google Fonts (`Cinzel`, `Cormorant Garamond`, `Inter`) with system serif/sans fallbacks
- **Build Tools / Dependencies:** None (`package.json` is not used)

## Getting Started

This project has **no build step** and **no npm dependencies** to install. Because it uses native ES modules (`<script type="module">`), serve the directory over HTTP rather than opening `index.html` directly via `file://`.

### 1. Clone the repository

If you are working from a Git clone, navigate into the project directory:

```bash
cd "Christmas Tree"
```

### 2. Install dependencies

No installation is required.

### 3. Run a local server

Using Python (recommended):

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a modern browser.

*(Alternatively, you can open the folder in VS Code and launch `index.html` with the Live Server extension.)*

### 4. Production build

No compilation or bundling step is required. To deploy, host the static project files as-is on any static file server.

## Project Structure

```text
Christmas Tree/
├── index.html        # Page layout, header typography, gift modal, and control dock
├── styles.css        # Atmospheric styling, responsive layout, and 3D gift card animations
├── app.js            # Main loop, DPR resizing, pointer/keyboard interactions, and UI wiring
├── tree.js           # Procedural Christmas tree, ornaments, lights, garlands, ribbons, and presents
├── environment.js    # Sky, aurora, full moon, mountains, Christmas village, snow, and particle bursts
├── santa3d.js        # Procedural Three.js 3D Santa, sleigh, reindeer, flight path, and 2D fallback
├── audio.js          # Web Audio API Carol of the Bells engine, gift chime, and Santa MP3 playback
├── santa-hohoho.mp3  # Bundled audio clip for Santa's "Ho! Ho! Ho!" greeting
└── README.md         # Project documentation
```

## Controls & Interactions

| Control / Action | Behaviour |
| --- | --- |
| **Play / Pause** (or `Space`) | Starts or pauses *Carol of the Bells* and unlocks Santa's audio |
| **Mute & Volume Slider** | Adjusts or mutes both music and sound effects |
| **Make a Wish** | Triggers a star surge, expanding light ring, rising stardust, shooting star, and seasonal wish toast |
| **Snow** | Toggles snowfall on/off |
| **Lights** | Toggles tree, village window/eave, and street lamp illumination |
| **Santa** | Replays Santa's `santa-hohoho.mp3` greeting on demand |
| **Fullscreen** | Enters or exits fullscreen mode |
| **Click any present** | Opens its animated gift box and New Year greeting card (`Escape` or backdrop closes) |
| **Click any ornament** | Swings the ornament with spring physics and bursts matching stardust |
| **Click the sky/snow** | Scatters delicate stardust sparkles |

## Visual Design

The scene uses a cohesive midnight-blue, arctic-emerald, crimson-velvet, and champagne-gold palette. Atmospheric layering places distant mountains, glowing cottages, and background snowfall behind the tree, while ground reflections, presents, ambient motes, and foreground snow create cinematic depth. Santa flies exclusively across the upper sky near the full moon so the Christmas tree remains the primary focal point.

## Image-Free Design

A static audit of the repository confirmed **no image assets** are used anywhere in the project:

- No `.png`, `.jpg`, `.jpeg`, `.gif`, `.webp`, or standalone `.svg` files.
- No `<img>` tags, CSS `background-image` / `url()` calls, `new Image()`, `TextureLoader`, or `GLTFLoader` usage.
- Inline `<svg>` icons in `index.html` are coded directly for the minimal control dock buttons.
- The only external network requests are Google Fonts CSS stylesheets (`index.html`) and the Three.js ES module CDN (`santa3d.js`). All visual scenes are generated programmatically in code.

## Future Improvements

- Bundle Three.js and fonts locally for full offline fidelity without CDN access.
- Add optional camera/parallax tilt responding subtly to pointer movement.
- Add an optional night-time toggle to switch between warm gold and cool frost-blue tree lighting themes.
- Expand gift customization so visitors can compose and share their own New Year message via URL query parameters.

## License

No license has been specified for this repository.
