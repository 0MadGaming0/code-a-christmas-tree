/**
 * Winter Environment & Particle Systems
 * - Deep midnight-emerald sky with subtle shifting aurora veil
 * - Multi-tier twinkling starfield & occasional shooting stars
 * - Distant snowy mountains, frosted pine silhouettes, and snowdrift ground
 * - Gentle reflective glow pools beneath the tree
 * - Multi-depth parallax snowfall (260+ snowflakes)
 * - Sparkle / stardust burst engine for wishes and ornament interactions
 */

const SPARKLE_COLORS = ['#ffe8a3', '#fff6dc', '#ffd170', '#a9e6ff', '#ffb3ba', '#b8ffd6'];

export class WinterEnvironment {
  constructor() {
    this.width = 1280;
    this.height = 720;
    this.reducedMotion = false;

    this.stars = [];
    this.snowflakes = [];
    this.backTrees = [];
    this.villageHouses = [];
    this.streetLamps = [];
    this.chimneySmoke = [];
    this.ambientMotes = [];
    this.sparkles = [];
    this.shootingStars = [];
    this.wishWaves = [];

    this.nextShootingStar = 3.5;
    this.maxSparkles = 420;
  }

  resize(width, height, reducedMotion = false) {
    this.width = Math.max(320, width);
    this.height = Math.max(320, height);
    this.reducedMotion = reducedMotion;

    this._initStars();
    this._initSnowflakes();
    this._initBackTrees();
    this._initVillage();
    this._initAmbientMotes();
  }

  _initStars() {
    const count = Math.min(200, Math.max(95, Math.floor((this.width * this.height) / 6800)));
    this.stars = [];
    for (let i = 0; i < count; i++) {
      const bright = Math.random() > 0.88;
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height * 0.66),
        r: bright ? 1.4 + Math.random() * 1.4 : 0.45 + Math.random() * 1.05,
        phase: Math.random() * Math.PI * 2,
        speed: 0.9 + Math.random() * 2.1,
        baseAlpha: bright ? 0.85 : 0.3 + Math.random() * 0.5,
        tint: Math.random() > 0.72 ? '#ffecc0' : Math.random() > 0.5 ? '#d8eeff' : '#ffffff',
        flare: bright,
      });
    }
  }

  _initSnowflakes() {
    const areaFactor = Math.min(1.45, Math.max(0.75, (this.width * this.height) / (1280 * 720)));
    const count = Math.round(250 * areaFactor);
    this.snowflakes = [];

    for (let i = 0; i < count; i++) {
      const depth = Math.random(); // 0 = far, 1 = close foreground
      const radius =
        depth < 0.55
          ? 0.7 + Math.random() * 1.15
          : depth < 0.88
            ? 1.5 + Math.random() * 1.65
            : 2.8 + Math.random() * 2.4;

      this.snowflakes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: radius,
        depth,
        vy: 16 + depth * 56 + Math.random() * 18,
        driftAmp: 10 + depth * 28,
        driftFreq: 0.4 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        alpha: depth < 0.88 ? 0.3 + depth * 0.55 : 0.24 + Math.random() * 0.22,
        isCrystal: depth > 0.65 && Math.random() > 0.68,
      });
    }
  }

  _initBackTrees() {
    this.backTrees = [];
    const horizonY = this.height * 0.77;
    const count = Math.max(18, Math.floor(this.width / 54));
    for (let i = 0; i < count; i++) {
      const nx = (i + Math.random() * 0.8) / count;
      const distFromCenter = Math.abs(nx - 0.5);
      // Leave generous open space behind the centerpiece Christmas tree
      const heightScale = distFromCenter < 0.16 ? 0.45 : 0.65 + distFromCenter * 0.9;
      this.backTrees.push({
        x: nx * this.width,
        y: horizonY + (Math.random() - 0.3) * 14,
        h: (36 + Math.random() * 44) * heightScale * (Math.min(this.height, 900) / 760),
        w: 16 + Math.random() * 14,
        alpha: 0.34 + Math.random() * 0.26,
      });
    }
  }

  _initVillage() {
    const w = this.width;
    const h = this.height;
    const horizonY = h * 0.785;
    const s = Math.min(1.18, Math.max(0.56, w / 1280));
    const isNarrow = w < 680;

    // Distinct European cottages framed around the central hero Christmas tree
    const specs = isNarrow
      ? [
          { nx: 0.11, yOff: 8, w: 68, h: 48, roof: 34, wall: '#5e232c', trim: '#f2e4c8', roofCol: '#243447', depth: 0.9, fence: false },
          { nx: 0.89, yOff: 10, w: 66, h: 46, roof: 32, wall: '#28454d', trim: '#e8e0cf', roofCol: '#2c2530', depth: 0.9, fence: false },
        ]
      : [
          // Distant subtle cottages adding atmospheric depth
          { nx: 0.25, yOff: -12, w: 50, h: 36, roof: 26, wall: '#4f3a34', trim: '#e2d5be', roofCol: '#223140', depth: 0.65, fence: false },
          { nx: 0.75, yOff: -10, w: 52, h: 38, roof: 28, wall: '#2c424c', trim: '#e4ddd0', roofCol: '#282633', depth: 0.65, fence: false },
          // Midground cozy cottages flanking the tree plaza
          { nx: 0.155, yOff: 12, w: 86, h: 56, roof: 42, wall: '#d8c7a6', trim: '#593c28', roofCol: '#59202a', depth: 0.95, fence: true },
          { nx: 0.845, yOff: 14, w: 90, h: 58, roof: 44, wall: '#2f524c', trim: '#ebe1cc', roofCol: '#283647', depth: 0.95, fence: true },
          // Outer foreground anchor cottages
          { nx: 0.055, yOff: 28, w: 96, h: 66, roof: 46, wall: '#6e2330', trim: '#f0e2c8', roofCol: '#1f2e3f', depth: 1.0, fence: false },
          { nx: 0.945, yOff: 26, w: 92, h: 62, roof: 44, wall: '#2b4062', trim: '#e7dfd0', roofCol: '#3d2428', depth: 1.0, fence: false },
        ];

    this.villageHouses = specs.map((sp, idx) => ({
      x: sp.nx * w,
      y: horizonY + sp.yOff * s,
      w: sp.w * s,
      h: sp.h * s,
      roofH: sp.roof * s,
      wall: sp.wall,
      trim: sp.trim,
      roofCol: sp.roofCol,
      depth: sp.depth,
      fence: sp.fence,
      chimneySide: idx % 2 === 0 ? 0.28 : -0.28,
      lightPhase: idx * 1.15,
    }));

    // Vintage wrought-iron street lamps illuminating the snowy village paths
    this.streetLamps = isNarrow
      ? [
          { x: w * 0.22, y: horizonY + 28 * s, h: 46 * s },
          { x: w * 0.78, y: horizonY + 28 * s, h: 46 * s },
        ]
      : [
          { x: w * 0.215, y: horizonY + 26 * s, h: 52 * s },
          { x: w * 0.305, y: horizonY + 42 * s, h: 44 * s },
          { x: w * 0.695, y: horizonY + 42 * s, h: 44 * s },
          { x: w * 0.785, y: horizonY + 26 * s, h: 52 * s },
        ];

    // Seed gentle chimney smoke particles
    this.chimneySmoke = [];
    for (const house of this.villageHouses) {
      const cx = house.x + house.w * house.chimneySide;
      const cy = house.y - house.h - house.roofH * 0.88;
      for (let i = 0; i < 4; i++) {
        this.chimneySmoke.push({
          originX: cx,
          originY: cy,
          progress: i / 4 + Math.random() * 0.2,
          speed: 0.14 + Math.random() * 0.06,
          size: (4 + Math.random() * 3) * s * house.depth,
          drift: 16 + Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
        });
      }
    }
  }

  _initAmbientMotes() {
    this.ambientMotes = [];
    const count = 42;
    for (let i = 0; i < count; i++) {
      this.ambientMotes.push({
        nx: 0.22 + Math.random() * 0.56,
        ny: 0.14 + Math.random() * 0.72,
        r: 1 + Math.random() * 2.1,
        vy: 0.008 + Math.random() * 0.015,
        phase: Math.random() * Math.PI * 2,
        color: Math.random() > 0.35 ? '#ffe7a0' : '#d2f4ff',
      });
    }
  }

  spawnBurst(x, y, count = 28, palette = SPARKLE_COLORS, power = 1.0) {
    for (let i = 0; i < count; i++) {
      if (this.sparkles.length >= this.maxSparkles) {
        this.sparkles.shift();
      }
      const angle = Math.random() * Math.PI * 2;
      const speed = (38 + Math.random() * 175) * power;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35 * power,
        life: 0,
        maxLife: 0.65 + Math.random() * 0.95,
        r: 1.4 + Math.random() * 3.1,
        color: palette[Math.floor(Math.random() * palette.length)],
        gravity: 48 + Math.random() * 36,
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }
  }

  spawnWishEffect(treeCenterX, starY, treeBaseY) {
    // Expanding golden aura ring from the star
    this.wishWaves.push({
      x: treeCenterX,
      y: starY,
      r: 18,
      maxR: Math.max(this.width, this.height) * 0.52,
      alpha: 0.85,
    });

    // Radiant star explosion
    this.spawnBurst(
      treeCenterX,
      starY,
      68,
      ['#fffbe6', '#ffe48f', '#ffc64f', '#ffd6e0', '#b8ecff'],
      1.45
    );

    // Rising curtain of magical golden sparks from base to crown
    for (let i = 0; i < 42; i++) {
      if (this.sparkles.length >= this.maxSparkles) {
        this.sparkles.shift();
      }
      const spread = (Math.random() - 0.5) * Math.min(this.width * 0.48, 340);
      this.sparkles.push({
        x: treeCenterX + spread,
        y: treeBaseY - Math.random() * 45,
        vx: (Math.random() - 0.5) * 44,
        vy: -(115 + Math.random() * 195),
        life: 0,
        maxLife: 1.4 + Math.random() * 1.15,
        r: 1.6 + Math.random() * 2.8,
        color: Math.random() > 0.25 ? '#ffe79e' : '#ffffff',
        gravity: -18, // softly floats upward
        twinklePhase: Math.random() * Math.PI * 2,
      });
    }

    // Trigger a graceful shooting star right across the sky
    this._spawnShootingStar();
  }

  _spawnShootingStar() {
    const startX = this.width * (0.1 + Math.random() * 0.55);
    const startY = this.height * (0.04 + Math.random() * 0.22);
    const speed = 440 + Math.random() * 240;
    const angle = 0.28 + Math.random() * 0.24;
    this.shootingStars.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      maxLife: 0.78 + Math.random() * 0.36,
      length: 95 + Math.random() * 70,
    });
  }

  update(dt, time, snowEnabled) {
    const motionScale = this.reducedMotion ? 0.18 : 1;

    // Snowflakes
    if (snowEnabled) {
      const wind = Math.sin(time * 0.28) * 18;
      for (const f of this.snowflakes) {
        f.y += f.vy * dt * motionScale;
        f.x += (wind * (0.35 + f.depth * 0.75) + Math.sin(time * f.driftFreq + f.phase) * f.driftAmp) * dt * motionScale;

        if (f.y > this.height + 12) {
          f.y = -12;
          f.x = Math.random() * this.width;
        }
        if (f.x > this.width + 16) f.x = -16;
        if (f.x < -16) f.x = this.width + 16;
      }
    }

    // Ambient floating stardust motes
    for (const m of this.ambientMotes) {
      m.ny -= m.vy * dt * motionScale;
      if (m.ny < 0.08) {
        m.ny = 0.84;
        m.nx = 0.2 + Math.random() * 0.6;
      }
    }

    // Gently curling village chimney smoke
    for (const puff of this.chimneySmoke) {
      puff.progress += puff.speed * dt * (this.reducedMotion ? 0.25 : 1);
      if (puff.progress >= 1) {
        puff.progress -= 1;
      }
    }

    // Shooting stars timer
    if (!this.reducedMotion) {
      this.nextShootingStar -= dt;
      if (this.nextShootingStar <= 0) {
        this._spawnShootingStar();
        this.nextShootingStar = 5.5 + Math.random() * 7.5;
      }
    }

    for (let i = this.shootingStars.length - 1; i >= 0; i--) {
      const s = this.shootingStars[i];
      s.life += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.life >= s.maxLife) {
        this.shootingStars.splice(i, 1);
      }
    }

    // Wish aura rings
    for (let i = this.wishWaves.length - 1; i >= 0; i--) {
      const w = this.wishWaves[i];
      w.r += (w.maxR - w.r) * Math.min(1, dt * 2.8) + 95 * dt;
      w.alpha = Math.max(0, 1 - w.r / w.maxR) * 0.72;
      if (w.alpha <= 0.01) {
        this.wishWaves.splice(i, 1);
      }
    }

    // Burst sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.life += dt;
      p.vx *= Math.exp(-dt * 1.45);
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }
  }

  drawBackdrop(ctx, time, lightsOn, audioEnergy) {
    const w = this.width;
    const h = this.height;
    const energy = audioEnergy ? audioEnergy.pulse : 0;

    // 1. Deep midnight-blue to arctic-emerald winter night sky
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#020712');
    sky.addColorStop(0.36, '#051427');
    sky.addColorStop(0.68, '#08232d');
    sky.addColorStop(1, '#041219');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft aurora borealis veil drifting across upper sky
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const auroraShift = Math.sin(time * 0.16) * (w * 0.08);
    const auroraAlpha = 0.09 + energy * 0.06;

    const a1 = ctx.createRadialGradient(
      w * 0.34 + auroraShift,
      h * 0.28,
      20,
      w * 0.34 + auroraShift,
      h * 0.28,
      w * 0.42
    );
    a1.addColorStop(0, `rgba(26, 165, 138, ${auroraAlpha})`);
    a1.addColorStop(0.55, `rgba(24, 92, 132, ${auroraAlpha * 0.5})`);
    a1.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = a1;
    ctx.fillRect(0, 0, w, h * 0.72);

    const a2 = ctx.createRadialGradient(
      w * 0.72 - auroraShift * 0.7,
      h * 0.24,
      15,
      w * 0.72 - auroraShift * 0.7,
      h * 0.24,
      w * 0.36
    );
    a2.addColorStop(0, `rgba(62, 140, 175, ${auroraAlpha * 0.9})`);
    a2.addColorStop(0.5, `rgba(20, 118, 98, ${auroraAlpha * 0.45})`);
    a2.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = a2;
    ctx.fillRect(0, 0, w, h * 0.68);
    ctx.restore();

    // 3. Soft ambient moonlight haze behind the tree crown
    const moonGlow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.46,
      w * 0.02,
      w * 0.5,
      h * 0.46,
      Math.max(w, h) * 0.38
    );
    const glowBoost = lightsOn ? 0.14 + energy * 0.08 : 0.05;
    moonGlow.addColorStop(0, `rgba(244, 210, 140, ${glowBoost})`);
    moonGlow.addColorStop(0.42, `rgba(38, 108, 104, ${lightsOn ? 0.1 : 0.04})`);
    moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(0, 0, w, h);

    // 3b. Glowing Full Moon in the upper winter sky
    this._drawMoon(ctx, w, h, time, energy);

    // 4. Twinkling starfield
    for (const s of this.stars) {
      const tw = 0.55 + 0.45 * Math.sin(time * s.speed + s.phase);
      const alpha = s.baseAlpha * (0.45 + 0.55 * tw);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.tint;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.flare && tw > 0.62) {
        const len = s.r * (3.2 + tw * 2.2);
        ctx.strokeStyle = s.tint;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(s.x - len, s.y);
        ctx.lineTo(s.x + len, s.y);
        ctx.moveTo(s.x, s.y - len);
        ctx.lineTo(s.x, s.y + len);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Shooting stars
    for (const s of this.shootingStars) {
      const p = s.life / s.maxLife;
      const alpha = Math.sin(p * Math.PI);
      const norm = Math.hypot(s.vx, s.vy) || 1;
      const tx = s.x - (s.vx / norm) * s.length;
      const ty = s.y - (s.vy / norm) * s.length;

      const grad = ctx.createLinearGradient(tx, ty, s.x, s.y);
      grad.addColorStop(0, 'rgba(255, 248, 214, 0)');
      grad.addColorStop(0.75, `rgba(255, 242, 194, ${alpha * 0.65})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${alpha})`);

      ctx.save();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(s.x, s.y);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 2.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Distant snowy mountain ridges
    this._drawMountainRidge(ctx, h * 0.72, h * 0.085, 0.0022, 0.4, '#091f2e');
    this._drawMountainRidge(ctx, h * 0.76, h * 0.06, 0.0031, 2.1, '#0d2936');

    // 7. Soft distant frosted pines silhouette
    for (const bt of this.backTrees) {
      ctx.save();
      ctx.globalAlpha = bt.alpha;
      ctx.fillStyle = '#071b24';
      ctx.beginPath();
      ctx.moveTo(bt.x, bt.y - bt.h);
      ctx.lineTo(bt.x - bt.w * 0.5, bt.y);
      ctx.lineTo(bt.x + bt.w * 0.5, bt.y);
      ctx.closePath();
      ctx.fill();

      // Delicate snow highlight on upper right edge
      ctx.fillStyle = 'rgba(195, 224, 242, 0.12)';
      ctx.beginPath();
      ctx.moveTo(bt.x, bt.y - bt.h);
      ctx.lineTo(bt.x + bt.w * 0.28, bt.y - bt.h * 0.3);
      ctx.lineTo(bt.x, bt.y - bt.h * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 8. Soft foreground snowdrift hills
    const groundY = h * 0.805;
    const snowGrad = ctx.createLinearGradient(0, groundY - 26, 0, h);
    snowGrad.addColorStop(0, '#183446');
    snowGrad.addColorStop(0.26, '#122938');
    snowGrad.addColorStop(0.68, '#0b1c28');
    snowGrad.addColorStop(1, '#050d15');

    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, groundY + 12);
    ctx.bezierCurveTo(w * 0.25, groundY - 28, w * 0.52, groundY + 8, w * 0.76, groundY - 18);
    ctx.bezierCurveTo(w * 0.88, groundY - 30, w * 0.96, groundY - 10, w, groundY + 4);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();

    // Subtle moonlit ridge crest along snowdrift
    ctx.save();
    ctx.strokeStyle = 'rgba(205, 232, 248, 0.24)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, groundY + 12);
    ctx.bezierCurveTo(w * 0.25, groundY - 28, w * 0.52, groundY + 8, w * 0.76, groundY - 18);
    ctx.bezierCurveTo(w * 0.88, groundY - 30, w * 0.96, groundY - 10, w, groundY + 4);
    ctx.stroke();
    ctx.restore();

    // 9. Magical European Christmas village framing the hero tree
    this._drawVillage(ctx, time, lightsOn);
  }

  _drawVillage(ctx, time, lightsOn) {
    const w = this.width;
    const h = this.height;
    const groundY = h * 0.815;

    // Winding snow-covered cobblestone pathways leading toward the central tree plaza
    ctx.save();
    ctx.strokeStyle = 'rgba(22, 46, 62, 0.72)';
    ctx.lineWidth = Math.max(12, Math.min(26, w * 0.02));
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, groundY + 34);
    ctx.bezierCurveTo(w * 0.18, groundY + 18, w * 0.34, groundY + 42, w * 0.5, groundY + 26);
    ctx.bezierCurveTo(w * 0.66, groundY + 10, w * 0.82, groundY + 38, w, groundY + 22);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(205, 224, 238, 0.16)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Draw chimney smoke softly behind roof crests
    ctx.save();
    for (const p of this.chimneySmoke) {
      const t = p.progress;
      const sx = p.originX + Math.sin(time * 0.9 + p.phase) * 5 + t * p.drift;
      const sy = p.originY - t * 52;
      const r = p.size * (0.7 + t * 2.1);
      const alpha = Math.sin(t * Math.PI) * 0.2;
      if (alpha <= 0.01) continue;
      ctx.fillStyle = `rgba(214, 228, 240, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Draw cottages (distant first for natural depth)
    for (const c of this.villageHouses) {
      this._drawCottage(ctx, c, time, lightsOn);
    }

    // Draw vintage warm street lamps
    for (const lamp of this.streetLamps) {
      ctx.save();
      // Ground pool of golden lamplight
      if (lightsOn) {
        ctx.globalCompositeOperation = 'screen';
        const pool = ctx.createRadialGradient(lamp.x, lamp.y + 4, 2, lamp.x, lamp.y + 4, 38);
        pool.addColorStop(0, 'rgba(255, 212, 120, 0.32)');
        pool.addColorStop(1, 'rgba(255, 212, 120, 0)');
        ctx.fillStyle = pool;
        ctx.beginPath();
        ctx.ellipse(lamp.x, lamp.y + 4, 38, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }

      // Wrought-iron post
      ctx.strokeStyle = '#18242e';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(lamp.x, lamp.y + 2);
      ctx.lineTo(lamp.x, lamp.y - lamp.h);
      ctx.stroke();

      // Crossbar
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lamp.x - 5, lamp.y - lamp.h + 7);
      ctx.lineTo(lamp.x + 5, lamp.y - lamp.h + 7);
      ctx.stroke();

      // Glowing lantern globe
      const ly = lamp.y - lamp.h - 2;
      const halo = ctx.createRadialGradient(lamp.x, ly, 1, lamp.x, ly, 18);
      halo.addColorStop(0, 'rgba(255, 248, 214, 0.95)');
      halo.addColorStop(0.35, 'rgba(255, 204, 102, 0.45)');
      halo.addColorStop(1, 'rgba(255, 190, 80, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(lamp.x, ly, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#fff5cf';
      ctx.beginPath();
      ctx.arc(lamp.x, ly, 3.6, 0, Math.PI * 2);
      ctx.fill();

      // Tiny lantern cap
      ctx.fillStyle = '#18242e';
      ctx.beginPath();
      ctx.moveTo(lamp.x - 5.5, ly - 2.5);
      ctx.lineTo(lamp.x, ly - 8);
      ctx.lineTo(lamp.x + 5.5, ly - 2.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  _drawCottage(ctx, c, time, lightsOn) {
    const left = c.x - c.w * 0.5;
    const right = c.x + c.w * 0.5;
    const top = c.y - c.h;
    const peakY = top - c.roofH;

    ctx.save();
    ctx.globalAlpha = c.depth < 0.8 ? 0.78 : 1;

    // Warm light spilling onto the snow in front of the cottage
    if (lightsOn) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const spill = ctx.createRadialGradient(c.x, c.y + 4, 4, c.x, c.y + 8, c.w * 0.88);
      spill.addColorStop(0, 'rgba(255, 208, 118, 0.24)');
      spill.addColorStop(1, 'rgba(255, 208, 118, 0)');
      ctx.fillStyle = spill;
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 8, c.w * 0.88, c.h * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Chimney
    const chW = Math.max(6, c.w * 0.14);
    const chH = c.roofH * 0.56;
    const chX = c.x + c.w * c.chimneySide - chW * 0.5;
    const chY = peakY + c.roofH * 0.14;
    ctx.fillStyle = '#4e3934';
    ctx.fillRect(chX, chY, chW, chH);
    ctx.fillStyle = '#dde9f4';
    ctx.fillRect(chX - 1.5, chY - 3, chW + 3, 4);

    // Cottage walls
    ctx.fillStyle = c.wall;
    ctx.fillRect(left, top, c.w, c.h);

    // Stone foundation strip
    ctx.fillStyle = 'rgba(30, 38, 46, 0.55)';
    ctx.fillRect(left, c.y - Math.max(5, c.h * 0.14), c.w, Math.max(5, c.h * 0.14));

    // Half-timber architectural trim
    ctx.strokeStyle = c.trim;
    ctx.lineWidth = Math.max(1.2, c.w * 0.022);
    ctx.globalAlpha *= 0.65;
    ctx.strokeRect(left + 1, top + 1, c.w - 2, c.h - 2);
    ctx.globalAlpha = c.depth < 0.8 ? 0.78 : 1;

    // Warm glowing multi-pane windows
    const winW = Math.max(8, c.w * 0.21);
    const winH = Math.max(9, c.h * 0.27);
    const winY = top + c.h * 0.28;
    const flicker = 0.88 + 0.12 * Math.sin(time * 1.9 + c.lightPhase);

    for (const side of [-1, 1]) {
      const wx = c.x + side * (c.w * 0.28) - winW * 0.5;
      if (lightsOn) {
        ctx.fillStyle = `rgba(255, 214, 118, ${0.9 * flicker})`;
        ctx.shadowColor = 'rgba(255, 194, 88, 0.65)';
        ctx.shadowBlur = 10;
      } else {
        ctx.fillStyle = 'rgba(42, 62, 78, 0.85)';
        ctx.shadowBlur = 0;
      }
      ctx.fillRect(wx, winY, winW, winH);
      ctx.shadowBlur = 0;

      // Window mullions
      ctx.strokeStyle = 'rgba(72, 46, 30, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx, winY, winW, winH);
      ctx.beginPath();
      ctx.moveTo(wx + winW * 0.5, winY);
      ctx.lineTo(wx + winW * 0.5, winY + winH);
      ctx.moveTo(wx, winY + winH * 0.5);
      ctx.lineTo(wx + winW, winY + winH * 0.5);
      ctx.stroke();

      // Tiny snow-covered windowsill
      ctx.fillStyle = '#dceaf5';
      ctx.fillRect(wx - 1.5, winY + winH, winW + 3, 2.5);
    }

    // Wooden front door with tiny illuminated Christmas wreath
    const doorW = Math.max(8, c.w * 0.2);
    const doorH = Math.max(14, c.h * 0.42);
    const doorX = c.x - doorW * 0.5;
    const doorY = c.y - doorH;
    ctx.fillStyle = '#4a2618';
    ctx.beginPath();
    ctx.roundRect(doorX, doorY, doorW, doorH, [doorW * 0.35, doorW * 0.35, 0, 0]);
    ctx.fill();

    // Wreath + red bow on door
    const wreathR = Math.max(2.5, doorW * 0.24);
    ctx.strokeStyle = '#1b6d4a';
    ctx.lineWidth = Math.max(1.5, wreathR * 0.55);
    ctx.beginPath();
    ctx.arc(c.x, doorY + doorH * 0.36, wreathR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d42038';
    ctx.beginPath();
    ctx.arc(c.x, doorY + doorH * 0.36 - wreathR, Math.max(1.2, wreathR * 0.32), 0, Math.PI * 2);
    ctx.fill();

    // Sloping roof
    const overhang = Math.max(5, c.w * 0.12);
    ctx.fillStyle = c.roofCol;
    ctx.beginPath();
    ctx.moveTo(left - overhang, top + 3);
    ctx.lineTo(c.x, peakY);
    ctx.lineTo(right + overhang, top + 3);
    ctx.closePath();
    ctx.fill();

    // Thick snow blanket draping over the roof
    ctx.fillStyle = '#dfecf7';
    ctx.beginPath();
    ctx.moveTo(left - overhang - 1, top + 3);
    ctx.lineTo(c.x, peakY - 1);
    ctx.lineTo(right + overhang + 1, top + 3);
    ctx.lineTo(right + overhang - 3, top + 8);
    ctx.quadraticCurveTo(c.x + c.w * 0.24, top - c.roofH * 0.42, c.x, peakY + 9);
    ctx.quadraticCurveTo(c.x - c.w * 0.24, top - c.roofH * 0.42, left - overhang + 3, top + 8);
    ctx.closePath();
    ctx.fill();

    // Colourful twinkling Christmas lights strung along roof eaves
    if (lightsOn) {
      const bulbColors = ['#ffd978', '#ff6470', '#6ed4ff', '#74efb6'];
      const bulbCount = Math.max(5, Math.floor(c.w / 14));
      for (let i = 0; i <= bulbCount; i++) {
        const u = i / bulbCount;
        const bx = left - overhang + 4 + u * (c.w + overhang * 2 - 8);
        const by = top + 5 + Math.sin(u * Math.PI) * 2.5;
        const tw = 0.55 + 0.45 * Math.sin(time * 3.4 + i * 1.1 + c.lightPhase);
        ctx.fillStyle = bulbColors[i % bulbColors.length];
        ctx.globalAlpha = (c.depth < 0.8 ? 0.65 : 0.92) * tw;
        ctx.beginPath();
        ctx.arc(bx, by, 1.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = c.depth < 0.8 ? 0.78 : 1;
    }

    // Optional snow-capped wooden garden fence beside foreground cottages
    if (c.fence) {
      const fDir = c.x < this.width * 0.5 ? 1 : -1;
      const fx0 = c.x + fDir * (c.w * 0.54);
      const fh = Math.max(10, c.h * 0.26);
      ctx.strokeStyle = 'rgba(130, 102, 76, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx0, c.y - fh * 0.5);
      ctx.lineTo(fx0 + fDir * 28, c.y - fh * 0.5);
      ctx.stroke();

      for (let p = 0; p < 4; p++) {
        const px = fx0 + fDir * (p * 9);
        ctx.beginPath();
        ctx.moveTo(px, c.y + 1);
        ctx.lineTo(px, c.y - fh);
        ctx.stroke();
        ctx.fillStyle = '#dceaf5';
        ctx.beginPath();
        ctx.arc(px, c.y - fh, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  _drawMoon(ctx, w, h, time, energy) {
    const mx = w * 0.82;
    const my = Math.max(76, h * 0.17);
    const mr = Math.max(26, Math.min(54, Math.min(w, h) * 0.068));
    const pulse = 1 + Math.sin(time * 0.9) * 0.04 + energy * 0.06;

    ctx.save();
    // Outer atmospheric moonlight halo
    ctx.globalCompositeOperation = 'screen';
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 5.2 * pulse);
    halo.addColorStop(0, 'rgba(255, 249, 224, 0.42)');
    halo.addColorStop(0.22, 'rgba(220, 232, 255, 0.2)');
    halo.addColorStop(0.55, 'rgba(92, 148, 198, 0.06)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 5.2 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Moon disc with soft pearlescent shading
    ctx.save();
    const discGrad = ctx.createRadialGradient(
      mx - mr * 0.24,
      my - mr * 0.24,
      mr * 0.1,
      mx,
      my,
      mr
    );
    discGrad.addColorStop(0, '#fffdf4');
    discGrad.addColorStop(0.68, '#f0e7d1');
    discGrad.addColorStop(1, '#c8c4b4');
    ctx.fillStyle = discGrad;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();

    // Subtle clipped lunar maria craters for painterly realism
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.clip();

    const craters = [
      { ox: -0.26, oy: -0.14, r: 0.24, a: 0.09 },
      { ox: 0.22, oy: -0.28, r: 0.18, a: 0.075 },
      { ox: 0.12, oy: 0.2, r: 0.28, a: 0.085 },
      { ox: -0.18, oy: 0.34, r: 0.16, a: 0.065 },
      { ox: 0.36, oy: 0.08, r: 0.13, a: 0.06 },
    ];
    for (const c of craters) {
      ctx.fillStyle = `rgba(116, 124, 140, ${c.a})`;
      ctx.beginPath();
      ctx.arc(mx + c.ox * mr, my + c.oy * mr, c.r * mr, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  spawnTrailSparkle(x, y) {
    if (this.sparkles.length >= this.maxSparkles) {
      this.sparkles.shift();
    }
    this.sparkles.push({
      x: x + (Math.random() - 0.5) * 14,
      y: y + (Math.random() - 0.5) * 10,
      vx: -35 - Math.random() * 45,
      vy: 14 + (Math.random() - 0.5) * 28,
      life: 0,
      maxLife: 0.65 + Math.random() * 0.75,
      r: 1.2 + Math.random() * 2.4,
      color: Math.random() > 0.3 ? '#ffe8a3' : Math.random() > 0.5 ? '#ffffff' : '#b8e8ff',
      gravity: 16,
      twinklePhase: Math.random() * Math.PI * 2,
    });
  }

  _drawMountainRidge(ctx, baseY, amp, freq, phase, color) {
    const w = this.width;
    const h = this.height;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    const step = Math.max(18, Math.floor(w / 60));
    for (let x = 0; x <= w + step; x += step) {
      const y =
        baseY -
        Math.sin(x * freq + phase) * amp -
        Math.sin(x * freq * 2.3 + phase * 1.7) * (amp * 0.35);
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  drawGroundReflection(ctx, centerX, baseY, treeWidth, lightsOn, audioEnergy, time) {
    const energy = audioEnergy ? audioEnergy.pulse : 0;
    const rx = treeWidth * 0.92;
    const ry = Math.max(24, treeWidth * 0.16);

    ctx.save();
    // Soft grounded shadow right under tree & presents
    const shadow = ctx.createRadialGradient(centerX, baseY + 6, 8, centerX, baseY + 8, rx * 0.85);
    shadow.addColorStop(0, 'rgba(2, 6, 12, 0.72)');
    shadow.addColorStop(0.55, 'rgba(3, 10, 18, 0.38)');
    shadow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = shadow;
    ctx.beginPath();
    ctx.ellipse(centerX, baseY + 8, rx * 0.85, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();

    if (lightsOn) {
      ctx.globalCompositeOperation = 'screen';
      const flicker = 0.9 + Math.sin(time * 2.1) * 0.08 + energy * 0.25;

      // Warm golden light pool reflected on the snow
      const warmPool = ctx.createRadialGradient(centerX, baseY + 12, 6, centerX, baseY + 18, rx * 1.15);
      warmPool.addColorStop(0, `rgba(255, 208, 118, ${0.28 * flicker})`);
      warmPool.addColorStop(0.45, `rgba(210, 124, 62, ${0.12 * flicker})`);
      warmPool.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = warmPool;
      ctx.beginPath();
      ctx.ellipse(centerX, baseY + 18, rx * 1.15, ry * 1.45, 0, 0, Math.PI * 2);
      ctx.fill();

      // Subtle emerald & ruby side reflections
      const leftRuby = ctx.createRadialGradient(
        centerX - treeWidth * 0.32,
        baseY + 22,
        4,
        centerX - treeWidth * 0.32,
        baseY + 22,
        rx * 0.45
      );
      leftRuby.addColorStop(0, `rgba(225, 62, 78, ${0.16 * flicker})`);
      leftRuby.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = leftRuby;
      ctx.beginPath();
      ctx.ellipse(centerX - treeWidth * 0.32, baseY + 22, rx * 0.45, ry * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();

      const rightBlue = ctx.createRadialGradient(
        centerX + treeWidth * 0.34,
        baseY + 22,
        4,
        centerX + treeWidth * 0.34,
        baseY + 22,
        rx * 0.45
      );
      rightBlue.addColorStop(0, `rgba(74, 178, 255, ${0.14 * flicker})`);
      rightBlue.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = rightBlue;
      ctx.beginPath();
      ctx.ellipse(centerX + treeWidth * 0.34, baseY + 22, rx * 0.45, ry * 0.9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBackSnow(ctx, snowEnabled) {
    if (!snowEnabled) return;
    this._drawSnowLayer(ctx, 0, 0.62);
  }

  drawFrontSnow(ctx, snowEnabled) {
    if (!snowEnabled) return;
    this._drawSnowLayer(ctx, 0.62, 1.01);
  }

  _drawSnowLayer(ctx, minDepth, maxDepth) {
    ctx.save();
    for (const f of this.snowflakes) {
      if (f.depth < minDepth || f.depth >= maxDepth) continue;
      ctx.globalAlpha = f.alpha;

      if (f.isCrystal) {
        ctx.strokeStyle = 'rgba(240, 248, 255, 0.9)';
        ctx.lineWidth = 0.9;
        const r = f.r * 1.35;
        ctx.beginPath();
        for (let k = 0; k < 3; k++) {
          const a = (k * Math.PI) / 3 + f.phase;
          ctx.moveTo(f.x - Math.cos(a) * r, f.y - Math.sin(a) * r);
          ctx.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r);
        }
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f2f7ff';
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawAmbientMotes(ctx, time, lightsOn) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const baseOpacity = lightsOn ? 0.52 : 0.22;
    for (const m of this.ambientMotes) {
      const tw = 0.35 + 0.65 * Math.sin(time * 2.2 + m.phase);
      const x = m.nx * this.width + Math.sin(time * 0.7 + m.phase) * 14;
      const y = m.ny * this.height;

      ctx.globalAlpha = tw * baseOpacity;
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(x, y, m.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawEffects(ctx, time) {
    // Wish expanding light rings
    for (const w of this.wishWaves) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = `rgba(255, 228, 140, ${w.alpha * 0.7})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(w.x, w.y, w.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Burst sparkles
    if (this.sparkles.length === 0) return;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (const p of this.sparkles) {
      const progress = p.life / p.maxLife;
      const alpha = Math.pow(1 - progress, 1.4) * (0.65 + 0.35 * Math.sin(time * 18 + p.twinklePhase));
      const r = p.r * (1 - progress * 0.45);
      if (alpha <= 0.02 || r <= 0.2) continue;

      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
      ctx.fill();

      // Tiny cross sparkle on larger particles
      if (r > 1.7) {
        const len = r * 2.9;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.75;
        ctx.beginPath();
        ctx.moveTo(p.x - len, p.y);
        ctx.lineTo(p.x + len, p.y);
        ctx.moveTo(p.x, p.y - len);
        ctx.lineTo(p.x, p.y + len);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}
