/**
 * Procedural Layered Christmas Tree Art Renderer
 *
 * Performance & quality architecture:
 * - Renders the high-detail evergreen silhouette (trunk, deep volumetric shadow,
 *   10 layered pine bough tiers, 3,000+ curved shaded pine needles, snow-dusted tips)
 *   once per resize onto an offscreen canvas for crisp screenshot-grade richness at 60fps.
 * - Dynamically animates velvet ribbons, golden garlands with travelling light waves,
 *   165+ independently twinkling fairy lights, glossy swinging interactive ornaments,
 *   the radiant 8-point Christmas star topper, and glowing wrapped presents every frame.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const ORNAMENT_PALETTES = [
  { name: 'ruby', light: '#ff8a96', mid: '#c81d38', dark: '#5e0818', rim: '#ffccd2', sparkle: '#ff9ea8' },
  { name: 'gold', light: '#fff2b8', mid: '#e2a93b', dark: '#6d4709', rim: '#fff8d6', sparkle: '#ffe48f' },
  { name: 'silver', light: '#ffffff', mid: '#c6d4e1', dark: '#506070', rim: '#f4f9ff', sparkle: '#e4f2ff' },
  { name: 'sapphire', light: '#8fd2ff', mid: '#1f6fd4', dark: '#0b2c63', rim: '#d0ecff', sparkle: '#9cd8ff' },
  { name: 'emerald', light: '#8cf0c8', mid: '#158f68', dark: '#073c2d', rim: '#c7ffe9', sparkle: '#88f5cb' },
];

const LIGHT_COLORS = [
  { r: 255, g: 222, b: 140 }, // warm champagne gold
  { r: 255, g: 186, b: 102 }, // amber candle
  { r: 255, g: 245, b: 214 }, // ivory starlight
  { r: 255, g: 94, b: 108 },  // ruby glow
  { r: 120, g: 212, b: 255 }, // frost sapphire
  { r: 112, g: 238, b: 178 }, // emerald shimmer
];

export class ChristmasTree {
  constructor() {
    this.dpr = 1;
    this.centerX = 640;
    this.baseY = 600;
    this.treeHeight = 420;
    this.treeWidth = 290;
    this.topY = 180;
    this.starY = 172;

    this.foliageCanvas = null;
    this.foliageBounds = { x: 0, y: 0, w: 0, h: 0 };

    this.garlands = [];
    this.ribbons = [];
    this.ornaments = [];
    this.lights = [];
    this.presents = [];
    this.starSparkles = [];

    this.hoveredOrnament = null;
    this.hoveredPresent = null;
    this.starSurge = 0;

    this._generateBlueprint();
  }

  /**
   * Generate a deterministic, artistically balanced procedural layout
   * in normalized tree coordinates (nx relative to half-width, ny 0=top..1=bottom).
   */
  _generateBlueprint() {
    const rng = mulberry32(20261225);

    // 1. Garland & ribbon draped curves (6 cascading sweeps across the tree)
    this.garlands = [];
    this.ribbons = [];
    const tiers = [
      { ny: 0.14, sag: 0.048, widthFactor: 0.24 },
      { ny: 0.27, sag: 0.064, widthFactor: 0.39 },
      { ny: 0.42, sag: 0.075, widthFactor: 0.54 },
      { ny: 0.57, sag: 0.082, widthFactor: 0.69 },
      { ny: 0.72, sag: 0.09, widthFactor: 0.84 },
      { ny: 0.86, sag: 0.092, widthFactor: 0.96 },
    ];

    tiers.forEach((t, idx) => {
      const slant = idx % 2 === 0 ? -0.025 : 0.025;
      this.garlands.push({
        yStart: t.ny + slant,
        yEnd: t.ny - slant * 0.9,
        sag: t.sag,
        halfW: t.widthFactor * 0.9,
        beads: 18 + idx * 7,
        phase: idx * 0.85,
      });

      if (idx >= 1) {
        this.ribbons.push({
          yStart: t.ny - 0.045 - slant * 0.6,
          yEnd: t.ny + 0.028 + slant * 0.7,
          sag: t.sag * 0.78,
          halfW: t.widthFactor * 0.86,
          thickness: 5.2 + idx * 0.55,
        });
      }
    });

    // 2. Ornaments (46 balanced glossy baubles in red, gold, silver, blue, emerald)
    this.ornaments = [];
    const rows = [
      { ny: 0.17, count: 2, spread: 0.17 },
      { ny: 0.26, count: 3, spread: 0.29 },
      { ny: 0.35, count: 4, spread: 0.4 },
      { ny: 0.44, count: 5, spread: 0.51 },
      { ny: 0.54, count: 6, spread: 0.63 },
      { ny: 0.64, count: 7, spread: 0.73 },
      { ny: 0.75, count: 8, spread: 0.83 },
      { ny: 0.86, count: 9, spread: 0.93 },
    ];

    let colorIdx = 0;
    for (const row of rows) {
      for (let i = 0; i < row.count; i++) {
        const u = row.count === 1 ? 0 : (i / (row.count - 1)) * 2 - 1;
        const jitterX = (rng() - 0.5) * 0.075;
        const jitterY = (rng() - 0.5) * 0.032;
        const palette = ORNAMENT_PALETTES[(colorIdx + Math.floor(rng() * 2)) % ORNAMENT_PALETTES.length];
        colorIdx++;

        this.ornaments.push({
          nx: u * row.spread * 0.88 + jitterX,
          ny: row.ny + jitterY,
          sizeNorm: 0.026 + row.ny * 0.015 + rng() * 0.008,
          palette,
          swayPhase: rng() * Math.PI * 2,
          swaySpeed: 1.15 + rng() * 0.65,
          swayAmp: 0.05 + rng() * 0.045,
          kickVel: 0,
          kickAngle: 0,
          glintPhase: rng() * Math.PI * 2,
          hasStripe: rng() > 0.62,
          // Cached screen coordinates for hit detection
          sx: 0,
          sy: 0,
          sr: 10,
        });
      }
    }

    // 3. Fairy lights (165 glowing bulbs wrapped around organic spiral bands)
    this.lights = [];
    const totalLights = 168;
    for (let i = 0; i < totalLights; i++) {
      const t = i / (totalLights - 1);
      const ny = 0.06 + Math.pow(t, 0.78) * 0.88;
      const halfCone = this._coneWidthAt(ny);
      const spiral = Math.sin(t * Math.PI * 15.5 + rng() * 0.35);
      const nx = spiral * halfCone * (0.86 + rng() * 0.14);

      // Weight heavily toward warm golden/amber lights for a classic luxury glow
      const roll = rng();
      let color;
      if (roll < 0.44) color = LIGHT_COLORS[0];
      else if (roll < 0.64) color = LIGHT_COLORS[1];
      else if (roll < 0.78) color = LIGHT_COLORS[2];
      else if (roll < 0.87) color = LIGHT_COLORS[3];
      else if (roll < 0.94) color = LIGHT_COLORS[4];
      else color = LIGHT_COLORS[5];

      this.lights.push({
        nx,
        ny,
        color,
        altColor: LIGHT_COLORS[Math.floor(rng() * LIGHT_COLORS.length)],
        shiftsColor: rng() > 0.74,
        phase: rng() * Math.PI * 2,
        speed: 1.7 + rng() * 3.1,
        radiusNorm: 0.0085 + rng() * 0.0045,
        depth: Math.cos(t * Math.PI * 15.5) * 0.5 + 0.5,
      });
    }

    // 4. Orbiting stardust sparkles around the Christmas star
    this.starSparkles = [];
    for (let i = 0; i < 18; i++) {
      this.starSparkles.push({
        angle: (i / 18) * Math.PI * 2,
        distNorm: 0.065 + rng() * 0.075,
        speed: (0.28 + rng() * 0.45) * (rng() > 0.5 ? 1 : -1),
        size: 1.1 + rng() * 1.9,
        phase: rng() * Math.PI * 2,
      });
    }

    // 5. Interactive wrapped Christmas presents arranged neatly under the tree
    this.presents = [
      {
        id: 1,
        label: 'Crimson & Gold',
        pattern: 'stripes',
        nx: -0.62, nyOffset: 0.02, w: 0.27, h: 0.19,
        body: '#8b172c', side: '#550c1b', lid: '#aa223b', ribbon: '#f2cb6d', bow: true,
        message: 'May the coming year bring you courage to chase your dreams, strength to overcome challenges, and countless reasons to smile.',
        phase: 0.2, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 2,
        label: 'Emerald Wonder',
        pattern: 'diagonal',
        nx: 0.56, nyOffset: 0.015, w: 0.3, h: 0.2,
        body: '#12634e', side: '#0b4032', lid: '#1a7c62', ribbon: '#f4ce74', bow: true,
        message: 'A new year is a new chapter. Fill its pages with kindness, unforgettable memories, exciting adventures, and beautiful achievements.',
        phase: 1.4, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 3,
        label: 'Golden Starlight',
        pattern: 'dots',
        nx: -0.34, nyOffset: 0.055, w: 0.23, h: 0.15,
        body: '#d8b05c', side: '#a67f30', lid: '#edd086', ribbon: '#a81c36', bow: true,
        message: 'May every little step you take lead you closer to something extraordinary. Believe in yourself and make this year yours!',
        phase: 2.3, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 4,
        label: 'Midnight Sapphire',
        pattern: 'stars',
        nx: 0.28, nyOffset: 0.06, w: 0.24, h: 0.16,
        body: '#1c4480', side: '#102850', lid: '#2758a0', ribbon: '#e8eff7', bow: true,
        message: 'Leave behind what weighs you down. Carry forward what makes you stronger. Your next beautiful chapter begins now.',
        phase: 3.1, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 5,
        label: 'Silver Frost',
        pattern: 'foil',
        nx: -0.02, nyOffset: 0.075, w: 0.22, h: 0.135,
        body: '#c8d3de', side: '#95a5b5', lid: '#e3eaf2', ribbon: '#b81d38', bow: true,
        message: 'May your days be filled with peace, your heart with happiness, and your journey with opportunities you never imagined.',
        phase: 4.0, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 6,
        label: 'Winter Pine',
        pattern: 'plaid',
        nx: -0.84, nyOffset: 0.065, w: 0.185, h: 0.13,
        body: '#165848', side: '#0d392f', lid: '#20725e', ribbon: '#f6d580', bow: true,
        message: 'May the quiet magic of winter renew your spirit and guide you toward brighter mornings, deeper friendships, and joyful surprises.',
        phase: 4.9, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
      {
        id: 7,
        label: 'Royal Velvet',
        pattern: 'stripes',
        nx: 0.82, nyOffset: 0.06, w: 0.195, h: 0.135,
        body: '#9c1e34', side: '#651020', lid: '#ba2a44', ribbon: '#e9eff7', bow: true,
        message: 'Here is to dreaming boldly, laughing freely, and discovering beauty in every small moment the new year holds for you.',
        phase: 5.7, opened: false, sx: 0, sy: 0, sw: 0, sh: 0,
      },
    ];
  }

  _coneWidthAt(ny) {
    // Organic slightly flared evergreen profile
    return 0.055 + Math.pow(Math.max(0, Math.min(1, ny)), 0.88) * 0.96;
  }

  resize(width, height, dpr = 1) {
    this.dpr = dpr;
    this.centerX = width * 0.5;
    const isMobile = width <= 780;

    // Reserve clean editorial space for top headline and bottom dock
    // On mobile the dock collapses into a compact ~48px pill, keeping all presents visible and tappable
    const topReserved = isMobile
      ? Math.min(130, Math.max(92, height * 0.15))
      : Math.min(155, Math.max(106, height * 0.175));
    const bottomReserved = isMobile
      ? Math.min(126, Math.max(94, height * 0.145))
      : Math.min(150, Math.max(106, height * 0.165));
    const availableH = Math.max(200, height - topReserved - bottomReserved);

    this.treeHeight = Math.min(availableH * 0.9, width * 1.05, 580);
    // Slightly narrower max width on mobile so outermost presents never clip off narrow 320px viewports
    this.treeWidth = Math.min(this.treeHeight * 0.71, width * (isMobile ? 0.68 : 0.76));
    this.baseY = height - bottomReserved - Math.max(14, availableH * 0.06);
    this.topY = this.baseY - this.treeHeight;
    this.starY = this.topY - this.treeHeight * 0.015;

    this._renderFoliageCache();
  }

  /**
   * Render trunk + layered pine boughs + 3,000+ curved pine needles onto an
   * offscreen canvas for rich painterly/photographic depth at smooth 60fps.
   */
  _renderFoliageCache() {
    const padX = Math.ceil(this.treeWidth * 0.25);
    const padTop = Math.ceil(this.treeHeight * 0.08);
    const padBottom = Math.ceil(this.treeHeight * 0.2);
    const canvasW = Math.ceil(this.treeWidth + padX * 2);
    const canvasH = Math.ceil(this.treeHeight + padTop + padBottom);

    const off = document.createElement('canvas');
    off.width = Math.max(1, Math.round(canvasW * this.dpr));
    off.height = Math.max(1, Math.round(canvasH * this.dpr));
    const ctx = off.getContext('2d');
    ctx.scale(this.dpr, this.dpr);

    const cx = canvasW / 2;
    const topY = padTop;
    const baseY = padTop + this.treeHeight;
    const rng = mulberry32(773311);

    // 1. Realistic sculpted bark trunk
    const trunkW = Math.max(16, this.treeWidth * 0.125);
    const trunkH = this.treeHeight * 0.135;
    const trunkTop = baseY - this.treeHeight * 0.03;

    const trunkGrad = ctx.createLinearGradient(cx - trunkW / 2, 0, cx + trunkW / 2, 0);
    trunkGrad.addColorStop(0, '#1f120b');
    trunkGrad.addColorStop(0.28, '#4a2b19');
    trunkGrad.addColorStop(0.55, '#5c361e');
    trunkGrad.addColorStop(0.85, '#2e190e');
    trunkGrad.addColorStop(1, '#1a0e08');

    ctx.fillStyle = trunkGrad;
    ctx.beginPath();
    ctx.moveTo(cx - trunkW * 0.42, trunkTop);
    ctx.lineTo(cx + trunkW * 0.42, trunkTop);
    ctx.lineTo(cx + trunkW * 0.62, trunkTop + trunkH);
    ctx.quadraticCurveTo(cx, trunkTop + trunkH + 10, cx - trunkW * 0.62, trunkTop + trunkH);
    ctx.closePath();
    ctx.fill();

    // Subtle bark striations
    ctx.strokeStyle = 'rgba(20, 10, 5, 0.45)';
    ctx.lineWidth = 1.2;
    for (let i = -3; i <= 3; i++) {
      const bx = cx + i * (trunkW * 0.12);
      ctx.beginPath();
      ctx.moveTo(bx, trunkTop + 4);
      ctx.lineTo(bx + i * 1.6, trunkTop + trunkH - 4);
      ctx.stroke();
    }

    // 2. Deep dark volumetric interior core cone (anchors rich 3D depth)
    const coreGrad = ctx.createLinearGradient(cx, topY, cx, baseY);
    coreGrad.addColorStop(0, '#093126');
    coreGrad.addColorStop(0.4, '#06261e');
    coreGrad.addColorStop(1, '#031712');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.moveTo(cx, topY + 6);
    ctx.bezierCurveTo(
      cx - this.treeWidth * 0.18,
      topY + this.treeHeight * 0.35,
      cx - this.treeWidth * 0.36,
      baseY - this.treeHeight * 0.18,
      cx - this.treeWidth * 0.46,
      baseY - 4
    );
    ctx.quadraticCurveTo(cx, baseY + 14, cx + this.treeWidth * 0.46, baseY - 4);
    ctx.bezierCurveTo(
      cx + this.treeWidth * 0.36,
      baseY - this.treeHeight * 0.18,
      cx + this.treeWidth * 0.18,
      topY + this.treeHeight * 0.35,
      cx,
      topY + 6
    );
    ctx.closePath();
    ctx.fill();

    // 3. Layered evergreen bough tiers (bottom to top for natural overlap)
    const tierCount = 10;
    const shadePalettes = [
      '#05231b',
      '#083126',
      '#0b4130',
      '#0f523a',
      '#146444',
      '#1b754f',
      '#24875a',
    ];

    for (let t = tierCount - 1; t >= 0; t--) {
      const nyTop = 0.02 + (t / tierCount) * 0.78;
      const nyBot = Math.min(0.99, nyTop + 0.175 + (t / tierCount) * 0.065);
      const tierYTop = topY + nyTop * this.treeHeight;
      const tierYBot = topY + nyBot * this.treeHeight;
      const halfW = this._coneWidthAt(nyBot) * (this.treeWidth * 0.52);

      // Soft sculpted evergreen bough shadow layer underneath each tier
      ctx.fillStyle = 'rgba(2, 16, 12, 0.52)';
      ctx.beginPath();
      ctx.moveTo(cx, tierYTop - 4);
      ctx.quadraticCurveTo(cx - halfW * 0.65, tierYBot - 10, cx - halfW * 1.03, tierYBot + 10);
      ctx.quadraticCurveTo(cx, tierYBot + 24, cx + halfW * 1.03, tierYBot + 10);
      ctx.quadraticCurveTo(cx + halfW * 0.65, tierYBot - 10, cx, tierYTop - 4);
      ctx.closePath();
      ctx.fill();

      // Fan of dense organic pine branches & curved needles across the tier
      const branchClusters = Math.round(14 + (t / tierCount) * 26);
      for (let b = 0; b < branchClusters; b++) {
        const u = (b / (branchClusters - 1)) * 2 - 1; // -1..1
        const depthFactor = 1 - Math.abs(u) * 0.42;
        const spread = u * halfW * (0.94 + (rng() - 0.5) * 0.12);

        const rootX = cx + u * halfW * 0.22;
        const rootY = tierYTop + (tierYBot - tierYTop) * (0.1 + rng() * 0.48);
        const tipX = cx + spread;
        const tipY = tierYBot + Math.abs(u) * -8 + (rng() - 0.25) * 16 + depthFactor * 6;

        // Draw a fan of 9 curved needles per branch cluster
        const needles = 9;
        for (let n = 0; n < needles; n++) {
          const frac = (n / (needles - 1)) * 2 - 1;
          const lenBoost = 0.72 + rng() * 0.4;
          const nx = tipX + frac * (10 + (t / tierCount) * 12) + (rng() - 0.5) * 5;
          const ny = tipY + Math.abs(frac) * 5 + (rng() - 0.3) * 8;
          const cpX = (rootX + nx) * 0.5 + (nx - rootX) * 0.14;
          const cpY = (rootY + ny) * 0.5 - 6 * lenBoost;

          // Brighter emerald highlights toward outer & upper crown, deeper spruce inside
          let idx = Math.floor(rng() * shadePalettes.length);
          if (ny < tierYTop + (tierYBot - tierYTop) * 0.52) idx = Math.min(shadePalettes.length - 1, idx + 1);
          if (Math.abs(u) < 0.25 && n > 2 && n < 6) idx = Math.min(shadePalettes.length - 1, idx + 1);
          if (ny > tierYBot + 2) idx = Math.max(0, idx - 1);

          ctx.strokeStyle = shadePalettes[idx];
          ctx.lineWidth = 1.45 + rng() * 1.4 + (t / tierCount) * 0.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rootX + frac * 3, rootY + (rng() - 0.5) * 4);
          ctx.quadraticCurveTo(cpX, cpY, nx, ny);
          ctx.stroke();
        }

        // Delicate moonlit snow-dusted frosting on select outer tips
        if (Math.abs(u) > 0.38 && rng() > 0.46) {
          ctx.strokeStyle = `rgba(210, 234, 248, ${0.14 + rng() * 0.22})`;
          ctx.lineWidth = 1.3 + rng() * 1.3;
          ctx.beginPath();
          ctx.moveTo(tipX - 5, tipY - 3);
          ctx.quadraticCurveTo(tipX, tipY - 6, tipX + 6, tipY - 2);
          ctx.stroke();
        }
      }
    }

    // 4. Delicate crowning spire needles
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI - Math.PI;
      const len = 10 + rng() * 16;
      const sx = cx;
      const sy = topY + 12 + rng() * 18;
      ctx.strokeStyle = i % 2 === 0 ? '#1d7850' : '#2a9362';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + Math.cos(angle) * len * 0.72, sy + Math.sin(angle) * len * 0.55);
      ctx.stroke();
    }

    this.foliageCanvas = off;
    this.foliageBounds = {
      x: this.centerX - canvasW / 2,
      y: this.topY - padTop,
      w: canvasW,
      h: canvasH,
    };
  }

  triggerStarSurge() {
    this.starSurge = 1.0;
  }

  update(dt) {
    this.starSurge *= Math.exp(-dt * 1.6);

    for (const o of this.ornaments) {
      // Damped spring kick for interactive ornament swing
      const spring = -o.kickAngle * 28;
      o.kickVel += spring * dt;
      o.kickVel *= Math.exp(-dt * 3.1);
      o.kickAngle += o.kickVel * dt;
    }
  }

  getOrnamentAt(x, y) {
    let closest = null;
    let bestDist = Infinity;
    for (const o of this.ornaments) {
      const d = Math.hypot(x - o.sx, y - o.sy);
      const hitRadius = Math.max(15, o.sr * 1.45);
      if (d <= hitRadius && d < bestDist) {
        bestDist = d;
        closest = o;
      }
    }
    return closest;
  }

  kickOrnament(ornament) {
    if (!ornament) return;
    ornament.kickVel += (Math.random() > 0.5 ? 1 : -1) * (4.2 + Math.random() * 2.4);
  }

  getPresentAt(x, y) {
    // Check frontmost (later) presents first for natural z-order hit detection
    for (let i = this.presents.length - 1; i >= 0; i--) {
      const p = this.presents[i];
      const pad = 6;
      const halfW = p.sw * 0.58 + pad;
      const halfH = p.sh * 0.68 + pad;
      if (
        x >= p.sx - halfW &&
        x <= p.sx + halfW &&
        y >= p.sy - halfH &&
        y <= p.sy + halfH
      ) {
        return p;
      }
    }
    return null;
  }

  draw(ctx, time, lightsOn, audioEnergy) {
    const energy = audioEnergy ? audioEnergy.pulse : 0;
    const treble = audioEnergy ? audioEnergy.treble : 0;

    // 1. Warm interior ambient halo radiating from the tree core
    if (lightsOn) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const pulse = 0.88 + Math.sin(time * 1.9) * 0.08 + energy * 0.28 + this.starSurge * 0.35;
      const halo = ctx.createRadialGradient(
        this.centerX,
        this.topY + this.treeHeight * 0.54,
        this.treeWidth * 0.08,
        this.centerX,
        this.topY + this.treeHeight * 0.54,
        this.treeWidth * 0.92
      );
      halo.addColorStop(0, `rgba(255, 214, 128, ${0.22 * pulse})`);
      halo.addColorStop(0.5, `rgba(38, 126, 94, ${0.14 * pulse})`);
      halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(this.centerX, this.topY + this.treeHeight * 0.54, this.treeWidth * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Cached ultra-rich layered evergreen foliage & trunk
    if (this.foliageCanvas) {
      ctx.drawImage(
        this.foliageCanvas,
        this.foliageBounds.x,
        this.foliageBounds.y,
        this.foliageBounds.w,
        this.foliageBounds.h
      );
    }

    // 3. Subtle crimson velvet ribbons with gold trim
    this._drawRibbons(ctx);

    // 4. Braided golden garlands with animated travelling light pulses
    this._drawGarlands(ctx, time, lightsOn, energy);

    // 5. Glowing fairy lights wrapped along branches
    this._drawFairyLights(ctx, time, lightsOn, energy, treble);

    // 6. Glossy reflective ornaments (with pendulum sway & hover glow)
    this._drawOrnaments(ctx, time, lightsOn, treble);

    // 7. Luxury wrapped Christmas presents underneath
    this._drawPresents(ctx, time, lightsOn, energy);

    // 8. Radiant golden Christmas Star topper
    this._drawStarTopper(ctx, time, lightsOn, energy, treble);
  }

  _drawRibbons(ctx) {
    const cx = this.centerX;
    const hw = this.treeWidth * 0.49;

    ctx.save();
    for (const r of this.ribbons) {
      const x1 = cx - hw * r.halfW;
      const y1 = this.topY + r.yStart * this.treeHeight;
      const x2 = cx + hw * r.halfW;
      const y2 = this.topY + r.yEnd * this.treeHeight;
      const cpX = cx;
      const cpY = (y1 + y2) * 0.5 + r.sag * this.treeHeight;

      // Soft ribbon drop shadow
      ctx.strokeStyle = 'rgba(2, 12, 10, 0.45)';
      ctx.lineWidth = r.thickness + 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x1, y1 + 3);
      ctx.quadraticCurveTo(cpX, cpY + 3, x2, y2 + 3);
      ctx.stroke();

      // Satin crimson gradient
      const grad = ctx.createLinearGradient(x1, y1, x2, y2);
      grad.addColorStop(0, '#6a0f22');
      grad.addColorStop(0.28, '#be2039');
      grad.addColorStop(0.5, '#e03b54');
      grad.addColorStop(0.75, '#b01c34');
      grad.addColorStop(1, '#630e1e');

      ctx.strokeStyle = grad;
      ctx.lineWidth = r.thickness;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpX, cpY, x2, y2);
      ctx.stroke();

      // Delicate gold trim shimmer along top edge
      ctx.strokeStyle = 'rgba(248, 212, 124, 0.48)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(x1, y1 - r.thickness * 0.36);
      ctx.quadraticCurveTo(cpX, cpY - r.thickness * 0.36, x2, y2 - r.thickness * 0.36);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawGarlands(ctx, time, lightsOn, energy) {
    const cx = this.centerX;
    const hw = this.treeWidth * 0.5;
    const travelSpeed = 0.28 + energy * 0.25;

    ctx.save();
    for (const g of this.garlands) {
      const x1 = cx - hw * g.halfW;
      const y1 = this.topY + g.yStart * this.treeHeight;
      const x2 = cx + hw * g.halfW;
      const y2 = this.topY + g.yEnd * this.treeHeight;
      const cpX = cx;
      const cpY = (y1 + y2) * 0.5 + g.sag * this.treeHeight;

      // Golden cord base
      ctx.strokeStyle = lightsOn ? 'rgba(232, 188, 86, 0.58)' : 'rgba(148, 122, 66, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpX, cpY, x2, y2);
      ctx.stroke();

      // Individual golden metallic beads with travelling light pulse
      for (let i = 0; i <= g.beads; i++) {
        const t = i / g.beads;
        const inv = 1 - t;
        const bx = inv * inv * x1 + 2 * inv * t * cpX + t * t * x2;
        const by = inv * inv * y1 + 2 * inv * t * cpY + t * t * y2;

        // Travelling wave position along garland
        const wavePos = (time * travelSpeed + g.phase * 0.3) % 1;
        let dist = Math.abs(t - wavePos);
        if (dist > 0.5) dist = 1 - dist;
        const glint = lightsOn ? Math.max(0, 1 - dist * 5.8) : 0;

        const r = 1.65 + glint * 1.45;
        ctx.fillStyle = glint > 0.25 ? '#fff6cf' : lightsOn ? '#e8bd5d' : '#9c8347';
        ctx.beginPath();
        ctx.arc(bx, by, r, 0, Math.PI * 2);
        ctx.fill();

        if (glint > 0.35 && lightsOn) {
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = `rgba(255, 224, 130, ${glint * 0.55})`;
          ctx.beginPath();
          ctx.arc(bx, by, r * 3.1, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  _drawFairyLights(ctx, time, lightsOn, energy, treble) {
    const cx = this.centerX;
    const hw = this.treeWidth * 0.49;

    ctx.save();
    for (const l of this.lights) {
      const lx = cx + l.nx * hw;
      const ly = this.topY + l.ny * this.treeHeight;
      const baseR = Math.max(2.0, l.radiusNorm * this.treeWidth);

      if (!lightsOn) {
        // Subtle unlit glass bulb silhouette
        ctx.fillStyle = 'rgba(180, 198, 210, 0.22)';
        ctx.beginPath();
        ctx.arc(lx, ly, baseR * 0.72, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      const twinkle = 0.45 + 0.55 * Math.sin(time * l.speed + l.phase);
      const sharpSpark = Math.pow(Math.max(0, Math.sin(time * l.speed * 0.65 + l.phase * 1.7)), 6);
      const brightness = Math.min(1.25, 0.5 + twinkle * 0.55 + sharpSpark * 0.35 + energy * 0.22 + treble * 0.16);

      // Gentle colour cycling on select bulbs
      let cr = l.color.r;
      let cg = l.color.g;
      let cb = l.color.b;
      if (l.shiftsColor) {
        const mix = 0.5 + 0.5 * Math.sin(time * 0.65 + l.phase);
        cr = Math.round(cr + (l.altColor.r - cr) * mix);
        cg = Math.round(cg + (l.altColor.g - cg) * mix);
        cb = Math.round(cb + (l.altColor.b - cb) * mix);
      }

      // Outer volumetric glow halo
      ctx.globalCompositeOperation = 'screen';
      const glowR = baseR * (3.6 + brightness * 1.9);
      const halo = ctx.createRadialGradient(lx, ly, 0.5, lx, ly, glowR);
      halo.addColorStop(0, `rgba(${cr}, ${cg}, ${cb}, ${0.72 * Math.min(1, brightness)})`);
      halo.addColorStop(0.4, `rgba(${cr}, ${cg}, ${cb}, ${0.24 * Math.min(1, brightness)})`);
      halo.addColorStop(1, `rgba(${cr}, ${cg}, ${cb}, 0)`);
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lx, ly, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Bright incandescent bulb core
      ctx.fillStyle = `rgba(255, 252, 240, ${0.8 + Math.min(0.2, brightness * 0.2)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, baseR * (0.72 + sharpSpark * 0.32), 0, Math.PI * 2);
      ctx.fill();

      // Crisp cross sparkle on peak twinkle
      if (sharpSpark > 0.6) {
        const rayLen = baseR * (2.6 + sharpSpark * 2.2);
        ctx.strokeStyle = `rgba(255, 250, 232, ${sharpSpark * 0.65})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(lx - rayLen, ly);
        ctx.lineTo(lx + rayLen, ly);
        ctx.moveTo(lx, ly - rayLen);
        ctx.lineTo(lx, ly + rayLen);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  _drawOrnaments(ctx, time, lightsOn, treble) {
    const cx = this.centerX;
    const hw = this.treeWidth * 0.49;

    for (const o of this.ornaments) {
      const anchorX = cx + o.nx * hw;
      const anchorY = this.topY + o.ny * this.treeHeight;
      const r = Math.max(5.5, o.sizeNorm * this.treeWidth);
      const stringLen = r * 0.52;
      const isHovered = this.hoveredOrnament === o;

      // Gentle ambient pendulum sway + interactive click impulse
      const angle = Math.sin(time * o.swaySpeed + o.swayPhase) * o.swayAmp + o.kickAngle;

      ctx.save();
      ctx.translate(anchorX, anchorY);
      ctx.rotate(angle);

      const oy = stringLen + r;
      // Save screen position for accurate hit detection
      o.sx = anchorX - Math.sin(angle) * oy;
      o.sy = anchorY + Math.cos(angle) * oy;
      o.sr = r;

      // Thin metallic hanging cord
      ctx.strokeStyle = 'rgba(232, 204, 132, 0.72)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(0, -1);
      ctx.lineTo(0, stringLen);
      ctx.stroke();

      // Golden ornament cap
      ctx.fillStyle = '#e8c266';
      ctx.fillRect(-r * 0.24, stringLen - 1.5, r * 0.48, r * 0.28);

      // Hover aura cue
      if (isHovered) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = o.palette.sparkle;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.arc(0, oy, r * 1.58, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Soft drop shadow behind ornament
      ctx.fillStyle = 'rgba(1, 10, 8, 0.42)';
      ctx.beginPath();
      ctx.arc(1.5, oy + 2.2, r, 0, Math.PI * 2);
      ctx.fill();

      // Glossy radial metallic sphere gradient
      const sphereGrad = ctx.createRadialGradient(-r * 0.34, oy - r * 0.34, r * 0.12, 0, oy, r);
      sphereGrad.addColorStop(0, o.palette.light);
      sphereGrad.addColorStop(0.45, o.palette.mid);
      sphereGrad.addColorStop(1, o.palette.dark);

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(0, oy, r, 0, Math.PI * 2);
      ctx.fill();

      // Optional subtle decorative gold belt stripe
      if (o.hasStripe) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, oy, r, 0, Math.PI * 2);
        ctx.clip();
        ctx.strokeStyle = 'rgba(255, 228, 152, 0.42)';
        ctx.lineWidth = Math.max(1.2, r * 0.14);
        ctx.beginPath();
        ctx.ellipse(0, oy, r * 1.05, r * 0.24, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Specular highlight crescent (glass reflection)
      ctx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, oy - r * 0.36, r * 0.24, r * 0.13, -Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();

      // Subtle reflective ambient rim light from nearby tree bulbs
      if (lightsOn) {
        const rimAlpha = 0.2 + treble * 0.25 + 0.12 * Math.sin(time * 2.4 + o.glintPhase);
        ctx.strokeStyle = `rgba(255, 236, 182, ${rimAlpha})`;
        ctx.lineWidth = 1.05;
        ctx.beginPath();
        ctx.arc(0, oy, r - 0.5, 0.2, Math.PI * 0.9);
        ctx.stroke();
      }

      ctx.restore();
    }
  }

  _drawPresents(ctx, time, lightsOn, energy) {
    const cx = this.centerX;
    const hw = this.treeWidth * 0.52;
    const scale = this.treeWidth * 0.48;

    for (let i = 0; i < this.presents.length; i++) {
      const p = this.presents[i];
      const isHovered = this.hoveredPresent === p;
      const bob = Math.sin(time * 2.1 + p.phase) * 2.0;
      const hoverLift = isHovered ? -6 : 0;
      const hoverScale = isHovered ? 1.07 : 1;

      const bx = cx + p.nx * hw;
      const by = this.baseY + p.nyOffset * this.treeHeight + bob + hoverLift;
      const w = p.w * scale * hoverScale;
      const h = p.h * scale * hoverScale;
      const sideW = w * 0.28;
      const lidH = h * 0.24;

      // Save hit-box coordinates for pointer hover & clicking
      p.sx = bx + sideW * 0.25;
      p.sy = by - h * 0.08;
      p.sw = w + sideW * 0.6;
      p.sh = h;

      ctx.save();
      // Subtle grounded contact shadow (softens slightly as box floats)
      ctx.fillStyle = `rgba(2, 6, 12, ${isHovered ? 0.42 : 0.55})`;
      ctx.beginPath();
      ctx.ellipse(
        bx + 2,
        this.baseY + p.nyOffset * this.treeHeight + h * 0.54,
        w * (isHovered ? 0.72 : 0.66),
        h * 0.19,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Golden interactive aura when hovered or already opened
      if (isHovered || p.opened) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const auraR = Math.max(w, h) * (isHovered ? 0.95 : 0.72);
        const aura = ctx.createRadialGradient(bx + sideW * 0.2, by, 4, bx + sideW * 0.2, by, auraR);
        aura.addColorStop(0, isHovered ? 'rgba(255, 226, 138, 0.48)' : 'rgba(255, 214, 120, 0.16)');
        aura.addColorStop(1, 'rgba(255, 226, 138, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(bx + sideW * 0.2, by, auraR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Front face
      ctx.fillStyle = p.body;
      ctx.fillRect(bx - w * 0.5, by - h * 0.5, w, h);

      // Decorative wrapping pattern clipped to front face
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx - w * 0.5, by - h * 0.5, w, h);
      ctx.clip();
      ctx.strokeStyle = 'rgba(255, 240, 195, 0.22)';
      ctx.fillStyle = 'rgba(255, 240, 195, 0.22)';
      if (p.pattern === 'stripes') {
        ctx.lineWidth = Math.max(1.5, w * 0.055);
        for (let sx = -w; sx < w; sx += Math.max(8, w * 0.22)) {
          ctx.beginPath();
          ctx.moveTo(bx + sx, by - h * 0.55);
          ctx.lineTo(bx + sx + h * 0.65, by + h * 0.55);
          ctx.stroke();
        }
      } else if (p.pattern === 'diagonal') {
        ctx.lineWidth = 1.4;
        for (let sx = -w; sx < w * 1.2; sx += Math.max(8, w * 0.2)) {
          ctx.beginPath();
          ctx.moveTo(bx + sx, by + h * 0.55);
          ctx.lineTo(bx + sx + h * 0.55, by - h * 0.55);
          ctx.stroke();
        }
      } else if (p.pattern === 'dots') {
        const step = Math.max(8, w * 0.24);
        for (let dx = -w * 0.38; dx <= w * 0.38; dx += step) {
          for (let dy = -h * 0.25; dy <= h * 0.32; dy += step * 0.85) {
            ctx.beginPath();
            ctx.arc(bx + dx, by + dy, Math.max(1.3, w * 0.03), 0, Math.PI * 2);
            ctx.fill();
          }
        }
      } else if (p.pattern === 'stars') {
        const pts = [
          [-0.28, -0.05],
          [0.28, 0.14],
          [-0.22, 0.28],
          [0.26, -0.18],
        ];
        for (const [ox, oy] of pts) {
          const sx = bx + ox * w;
          const sy = by + oy * h;
          ctx.beginPath();
          ctx.moveTo(sx, sy - 3);
          ctx.lineTo(sx, sy + 3);
          ctx.moveTo(sx - 3, sy);
          ctx.lineTo(sx + 3, sy);
          ctx.stroke();
        }
      } else if (p.pattern === 'plaid') {
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(bx - w * 0.5, by + h * 0.12);
        ctx.lineTo(bx + w * 0.5, by + h * 0.12);
        ctx.moveTo(bx - w * 0.26, by - h * 0.5);
        ctx.lineTo(bx - w * 0.26, by + h * 0.5);
        ctx.moveTo(bx + w * 0.26, by - h * 0.5);
        ctx.lineTo(bx + w * 0.26, by + h * 0.5);
        ctx.stroke();
      } else if (p.pattern === 'foil') {
        const sheen = ctx.createLinearGradient(bx - w * 0.5, by - h * 0.5, bx + w * 0.5, by + h * 0.5);
        sheen.addColorStop(0, 'rgba(255,255,255,0)');
        sheen.addColorStop(0.5, 'rgba(255,255,255,0.28)');
        sheen.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(bx - w * 0.5, by - h * 0.5, w, h);
      }
      ctx.restore();

      // Subtle warm glow highlight on upper box when tree lights are on
      if (lightsOn) {
        const glow = ctx.createLinearGradient(bx, by - h * 0.5, bx, by + h * 0.5);
        glow.addColorStop(0, `rgba(255, 224, 150, ${0.18 + energy * 0.1})`);
        glow.addColorStop(1, 'rgba(255, 224, 150, 0)');
        ctx.fillStyle = glow;
        ctx.fillRect(bx - w * 0.5, by - h * 0.5, w, h);
      }

      // Shaded right side for subtle 3D depth
      ctx.fillStyle = p.side;
      ctx.beginPath();
      ctx.moveTo(bx + w * 0.5, by - h * 0.5);
      ctx.lineTo(bx + w * 0.5 + sideW, by - h * 0.5 - sideW * 0.36);
      ctx.lineTo(bx + w * 0.5 + sideW, by + h * 0.5 - sideW * 0.36);
      ctx.lineTo(bx + w * 0.5, by + h * 0.5);
      ctx.closePath();
      ctx.fill();

      // Top lid plane
      ctx.fillStyle = p.lid;
      ctx.beginPath();
      ctx.moveTo(bx - w * 0.5 - 2, by - h * 0.5);
      ctx.lineTo(bx + w * 0.5 + 2, by - h * 0.5);
      ctx.lineTo(bx + w * 0.5 + sideW + 2, by - h * 0.5 - sideW * 0.36);
      ctx.lineTo(bx - w * 0.5 + sideW - 2, by - h * 0.5 - sideW * 0.36);
      ctx.closePath();
      ctx.fill();

      // Front overhanging lid rim
      ctx.fillStyle = p.lid;
      ctx.fillRect(bx - w * 0.5 - 2, by - h * 0.5, w + 4, lidH);

      // Vertical satin ribbon
      const ribW = Math.max(4, w * 0.16);
      ctx.fillStyle = p.ribbon;
      ctx.fillRect(bx - ribW * 0.5, by - h * 0.5, ribW, h);

      // Horizontal lid ribbon continuation across top
      ctx.beginPath();
      ctx.moveTo(bx - ribW * 0.5, by - h * 0.5);
      ctx.lineTo(bx + ribW * 0.5, by - h * 0.5);
      ctx.lineTo(bx + ribW * 0.5 + sideW, by - h * 0.5 - sideW * 0.36);
      ctx.lineTo(bx - ribW * 0.5 + sideW, by - h * 0.5 - sideW * 0.36);
      ctx.closePath();
      ctx.fill();

      // Sculpted double-loop bow on top
      if (p.bow) {
        const bowX = bx + sideW * 0.45;
        const bowY = by - h * 0.5 - sideW * 0.18;
        const loopW = Math.max(6, w * 0.22);
        const loopH = Math.max(4, h * 0.24);
        ctx.strokeStyle = p.ribbon;
        ctx.lineWidth = Math.max(2.2, ribW * 0.42);
        ctx.lineCap = 'round';

        ctx.beginPath();
        ctx.ellipse(bowX - loopW * 0.55, bowY - loopH * 0.4, loopW * 0.58, loopH * 0.5, -0.45, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.ellipse(bowX + loopW * 0.55, bowY - loopH * 0.4, loopW * 0.58, loopH * 0.5, 0.45, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = p.ribbon;
        ctx.beginPath();
        ctx.arc(bowX, bowY - 1, Math.max(2.6, ribW * 0.38), 0, Math.PI * 2);
        ctx.fill();
      }

      // Magical shimmer sparkle on gift boxes (extra lively on hover)
      if (lightsOn || isHovered) {
        const tw = isHovered ? 0.92 : Math.pow(Math.max(0, Math.sin(time * 2.1 + i * 1.9)), 10);
        if (tw > 0.22) {
          const sx = bx - w * 0.18 + (i % 2) * w * 0.36;
          const sy = by - h * 0.36;
          const len = 5 + tw * 7;
          ctx.strokeStyle = `rgba(255, 248, 220, ${tw * 0.9})`;
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          ctx.moveTo(sx - len, sy);
          ctx.lineTo(sx + len, sy);
          ctx.moveTo(sx, sy - len);
          ctx.lineTo(sx, sy + len);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  _drawStarTopper(ctx, time, lightsOn, energy, treble) {
    const x = this.centerX;
    const y = this.starY;
    const outerR = Math.max(18, this.treeWidth * 0.095);
    const pulse = 1 + Math.sin(time * 2.6) * 0.06 + energy * 0.18 + this.starSurge * 0.35;

    ctx.save();
    ctx.translate(x, y);

    // 1. Radiant corona glow & atmospheric lens flare
    if (lightsOn || this.starSurge > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glowR = outerR * (3.8 + pulse * 0.95);
      const corona = ctx.createRadialGradient(0, 0, 2, 0, 0, glowR);
      corona.addColorStop(0, 'rgba(255, 250, 220, 0.92)');
      corona.addColorStop(0.24, 'rgba(255, 214, 108, 0.54)');
      corona.addColorStop(0.58, 'rgba(244, 174, 62, 0.14)');
      corona.addColorStop(1, 'rgba(244, 174, 62, 0)');
      ctx.fillStyle = corona;
      ctx.beginPath();
      ctx.arc(0, 0, glowR, 0, Math.PI * 2);
      ctx.fill();

      // Thin horizontal & vertical starlight diffraction beams
      const beamLen = outerR * (2.6 + treble * 1.1 + this.starSurge * 2.2);
      const beamGradH = ctx.createLinearGradient(-beamLen, 0, beamLen, 0);
      beamGradH.addColorStop(0, 'rgba(255, 240, 185, 0)');
      beamGradH.addColorStop(0.5, `rgba(255, 248, 220, ${0.55 + this.starSurge * 0.3})`);
      beamGradH.addColorStop(1, 'rgba(255, 240, 185, 0)');
      ctx.strokeStyle = beamGradH;
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(-beamLen, 0);
      ctx.lineTo(beamLen, 0);
      ctx.stroke();

      const beamGradV = ctx.createLinearGradient(0, -beamLen * 0.78, 0, beamLen * 0.78);
      beamGradV.addColorStop(0, 'rgba(255, 240, 185, 0)');
      beamGradV.addColorStop(0.5, `rgba(255, 248, 220, ${0.48 + this.starSurge * 0.25})`);
      beamGradV.addColorStop(1, 'rgba(255, 240, 185, 0)');
      ctx.strokeStyle = beamGradV;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(0, -beamLen * 0.78);
      ctx.lineTo(0, beamLen * 0.78);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Orbiting sparkling stardust particles around the star
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const sp of this.starSparkles) {
      const a = sp.angle + time * sp.speed;
      const dist = sp.distNorm * this.treeWidth * (0.95 + Math.sin(time * 1.4 + sp.phase) * 0.16);
      const sx = Math.cos(a) * dist;
      const sy = Math.sin(a) * dist * 0.85;
      const tw = 0.25 + 0.75 * Math.sin(time * 4.2 + sp.phase);

      ctx.globalAlpha = tw * (lightsOn ? 0.9 : 0.35);
      ctx.fillStyle = '#fff3be';
      ctx.beginPath();
      ctx.arc(sx, sy, sp.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 3. Subtle shimmering rotation for the faceted 8-point Bethlehem star
    ctx.rotate(Math.sin(time * 0.55) * 0.06);
    ctx.scale(pulse, pulse);

    // Secondary diagonal 4-point star
    this._drawFourPointStar(ctx, outerR * 0.62, outerR * 0.18, Math.PI / 4, '#f0be55', '#9d6b14');
    // Primary upright 4-point star
    this._drawFourPointStar(ctx, outerR * 1.08, outerR * 0.28, 0, '#fff4be', '#d89b2d');

    // Luminous central gem core
    const core = ctx.createRadialGradient(0, 0, 1, 0, 0, outerR * 0.34);
    core.addColorStop(0, '#ffffff');
    core.addColorStop(0.55, '#ffe794');
    core.addColorStop(1, 'rgba(235, 174, 58, 0)');
    ctx.fillStyle = core;
    ctx.beginPath();
    ctx.arc(0, 0, outerR * 0.34, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  _drawFourPointStar(ctx, outer, inner, angleOffset, colorLight, colorDark) {
    ctx.save();
    ctx.rotate(angleOffset);
    const grad = ctx.createLinearGradient(-outer, -outer, outer, outer);
    grad.addColorStop(0, colorLight);
    grad.addColorStop(0.55, '#f6d272');
    grad.addColorStop(1, colorDark);
    ctx.fillStyle = grad;

    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / 4 - Math.PI / 2;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}
