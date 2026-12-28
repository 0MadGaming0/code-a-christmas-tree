import { CarolAudioEngine } from './audio.js';
import { WinterEnvironment } from './environment.js';
import { ChristmasTree } from './tree.js';
import { FlyingSanta3D } from './santa3d.js';

const WISH_MESSAGES = [
  'May peace, warmth, and wonder fill your winter night.',
  'A wish takes flight across the starry sky tonight.',
  'May every twinkling light bring joy to those you love.',
  'May your days ahead shimmer with hope and magic.',
  'Wishing you quiet snowfall, bright laughter, and golden dreams.',
];

class MagicalChristmasApp {
  constructor() {
    this.canvas = document.getElementById('scene-canvas');
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.santaCanvas = document.getElementById('santa-canvas');
    this.santaSpeech = document.getElementById('santa-speech');
    this.presentTooltip = document.getElementById('present-tooltip');

    this.giftModal = document.getElementById('gift-modal');
    this.giftBackdrop = document.getElementById('gift-backdrop');
    this.giftCardLabel = document.getElementById('gift-card-label');
    this.giftCardMessage = document.getElementById('gift-card-message');
    this.giftCloseBtn = document.getElementById('gift-close-btn');

    this.experienceEl = document.getElementById('experience');
    this.controlDock = document.getElementById('control-dock');
    this.btnDockToggle = document.getElementById('btn-dock-toggle');
    this.musicGroupEl = document.querySelector('.music-group');
    this.btnPlay = document.getElementById('btn-play');
    this.btnMute = document.getElementById('btn-mute');
    this.volumeSlider = document.getElementById('volume-slider');
    this.trackStatus = document.getElementById('track-status');
    this.btnWish = document.getElementById('btn-wish');
    this.btnSnow = document.getElementById('btn-snow');
    this.btnLights = document.getElementById('btn-lights');
    this.btnSantaVoice = document.getElementById('btn-santa-voice');
    this.btnFullscreen = document.getElementById('btn-fullscreen');
    this.wishBanner = document.getElementById('wish-banner');
    this.interactionHint = document.getElementById('interaction-hint');

    this.audio = new CarolAudioEngine();
    this.audio.onSpeechLine = (line) => {
      if (line) {
        this.speechDrivenByVoice = true;
        this._updateSantaDialogue(
          line,
          this.santa.isVisible ? this.santa.screenX : this.width * 0.5,
          this.santa.isVisible ? this.santa.screenY : Math.max(120, this.height * 0.24)
        );
      } else {
        this.speechDrivenByVoice = false;
        this._updateSantaDialogue('', 0, 0);
      }
    };
    this.speechDrivenByVoice = false;
    this.environment = new WinterEnvironment();
    this.tree = new ChristmasTree();
    this.santa = new FlyingSanta3D(this.santaCanvas, {
      onDialogueChange: (text, sx, sy) => {
        if (!this.speechDrivenByVoice) {
          this._updateSantaDialogue(text, sx, sy);
        }
      },
      onTrailPoint: (tx, ty) => this.environment.spawnTrailSparkle(tx, ty),
      onHoHoHo: () => this.audio.playHoHoHo(),
    });
    this.santaDialogueText = '';

    this.giftBusy = false;
    this.activeGift = null;
    this.giftTimer = null;

    this.snowEnabled = true;
    this.lightsOn = true;
    this.wishIndex = 0;
    this.wishTimeout = null;
    this.hintDismissed = false;

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = 1;

    this.motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.reducedMotion = this.motionQuery.matches;

    this.rafId = null;
    this.lastTime = 0;
    this.elapsedTime = 0;

    this._onResize = this._handleResize.bind(this);
    this._onMotionChange = this._handleMotionChange.bind(this);
    this._onFrame = this._frame.bind(this);
    this._onFullscreenChange = this._syncFullscreenState.bind(this);
    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onPointerMove = this._handlePointerMove.bind(this);
    this._onPointerDown = this._handlePointerDown.bind(this);
    this._onDestroy = this.destroy.bind(this);

    this._bindEvents();
    this._handleResize();
    this.santa.init().catch(() => {});
    this._startLoop();
  }

  _bindEvents() {
    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('pagehide', this._onDestroy);
    window.addEventListener('keydown', this._onKeyDown);
    document.addEventListener('fullscreenchange', this._onFullscreenChange);

    if (typeof this.motionQuery.addEventListener === 'function') {
      this.motionQuery.addEventListener('change', this._onMotionChange);
    }

    this.canvas.addEventListener('pointermove', this._onPointerMove, { passive: true });
    this.canvas.addEventListener('pointerleave', () => {
      this.tree.hoveredPresent = null;
      this.tree.hoveredOrnament = null;
      this.presentTooltip.classList.remove('is-visible');
      this.canvas.style.cursor = 'default';
    });
    this.canvas.addEventListener('pointerdown', this._onPointerDown);

    this.btnPlay.addEventListener('click', () => this._toggleMusic());
    this.btnMute.addEventListener('click', () => this._toggleMute());
    this.volumeSlider.addEventListener('input', (e) => {
      const value = Number(e.target.value);
      this.audio.setVolume(value);
      if (value > 0 && this.audio.isMuted) {
        this.audio.setMuted(false);
        this.btnMute.setAttribute('aria-pressed', 'false');
        this.btnMute.setAttribute('aria-label', 'Mute audio');
      } else if (value === 0) {
        this.btnMute.setAttribute('aria-pressed', 'true');
        this.btnMute.setAttribute('aria-label', 'Unmute audio');
      }
    });

    this.btnWish.addEventListener('click', () => this._makeWish());
    this.btnSnow.addEventListener('click', () => this._toggleSnow());
    this.btnLights.addEventListener('click', () => this._toggleLights());
    this.btnSantaVoice.addEventListener('click', () => {
      this.audio.unlockSpeech();
      this.audio.speakSantaGreeting(true);
    });
    this.btnFullscreen.addEventListener('click', () => this._toggleFullscreen());

    // Mobile collapsible control dock toggle
    this.btnDockToggle?.addEventListener('click', () => this._toggleDock());

    // Interactive gift modal controls
    this.giftCloseBtn.addEventListener('click', () => this._closeGift());
    this.giftBackdrop.addEventListener('click', () => this._closeGift());
  }

  _toggleDock(forceState) {
    if (!this.controlDock || !this.btnDockToggle) return;
    const next =
      typeof forceState === 'boolean'
        ? forceState
        : !this.controlDock.classList.contains('is-expanded');
    this.controlDock.classList.toggle('is-expanded', next);
    this.btnDockToggle.setAttribute('aria-expanded', String(next));
    this.btnDockToggle.setAttribute(
      'aria-label',
      next ? 'Close controls panel' : 'Open controls panel'
    );
  }

  _handleResize() {
    const rect = this.experienceEl.getBoundingClientRect();
    this.width = Math.max(320, Math.round(rect.width || window.innerWidth));
    this.height = Math.max(320, Math.round(rect.height || window.innerHeight));
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);

    if (this.width > 780 && this.controlDock?.classList.contains('is-expanded')) {
      this._toggleDock(false);
    }

    this.environment.resize(this.width, this.height, this.reducedMotion);
    this.tree.resize(this.width, this.height, this.dpr);
    this.santa.resize(this.width, this.height, this.reducedMotion);
  }

  _handleMotionChange(event) {
    this.reducedMotion = event.matches;
    this.environment.reducedMotion = this.reducedMotion;
    this.santa.reducedMotion = this.reducedMotion;
  }

  _handleKeyDown(event) {
    if (event.code === 'Escape' && this.activeGift) {
      event.preventDefault();
      this._closeGift();
      return;
    }
    if (event.code === 'Escape' && this.controlDock?.classList.contains('is-expanded')) {
      event.preventDefault();
      this._toggleDock(false);
      return;
    }
    if (event.code !== 'Space') return;
    const tag = document.activeElement?.tagName;
    if (tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    event.preventDefault();
    this._toggleMusic();
  }

  _getCanvasCoords(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  _handlePointerMove(event) {
    const { x, y } = this._getCanvasCoords(event);
    const present = this.tree.getPresentAt(x, y);
    const ornament = present ? null : this.tree.getOrnamentAt(x, y);

    this.tree.hoveredPresent = present;
    this.tree.hoveredOrnament = ornament;
    this.canvas.style.cursor = present || ornament ? 'pointer' : 'default';

    if (present) {
      this.presentTooltip.style.left = `${present.sx}px`;
      this.presentTooltip.style.top = `${present.sy - present.sh * 0.58}px`;
      this.presentTooltip.classList.add('is-visible');
    } else {
      this.presentTooltip.classList.remove('is-visible');
    }
  }

  _handlePointerDown(event) {
    const { x, y } = this._getCanvasCoords(event);
    // Collapse mobile control drawer when interacting directly with the scene
    if (this.width <= 780 && this.controlDock?.classList.contains('is-expanded')) {
      this._toggleDock(false);
    }
    const present = this.tree.getPresentAt(x, y);

    this._dismissHint();

    if (present) {
      this._openGift(present);
      return;
    }

    const ornament = this.tree.getOrnamentAt(x, y);
    if (ornament) {
      this.tree.kickOrnament(ornament);
      this.environment.spawnBurst(
        ornament.sx,
        ornament.sy,
        30,
        [ornament.palette.sparkle, '#fff8e0', '#ffe494', '#ffffff'],
        0.92
      );
    } else {
      // Gentle ambient stardust tap anywhere in the winter sky
      this.environment.spawnBurst(x, y, 16, ['#fff6da', '#ffe59c', '#cdeaff'], 0.65);
    }
  }

  _openGift(present) {
    if (this.giftBusy) return;
    this.giftBusy = true;
    this.activeGift = present;
    present.opened = true;

    this.presentTooltip.classList.remove('is-visible');
    this.audio.playGiftChime();
    this.environment.spawnBurst(
      present.sx,
      present.sy,
      44,
      ['#fffbe0', '#ffe48f', present.ribbon, '#ffd4e0', '#b8ecff'],
      1.12
    );

    // Style the focused 3D modal box identically to the clicked present
    this.giftModal.style.setProperty('--gift-body', present.body);
    this.giftModal.style.setProperty('--gift-lid', present.lid);
    this.giftModal.style.setProperty('--gift-ribbon', present.ribbon);
    this.giftCardLabel.textContent = `Gift #${present.id} • ${present.label}`;
    this.giftCardMessage.textContent = present.message;

    this.giftModal.hidden = false;
    this.giftModal.classList.remove('is-closing', 'is-open');
    this.giftModal.classList.add('is-opening');

    // Trigger CSS transition to detach bow, open lid, bloom golden beam & emerge card
    if (this.giftTimer !== null) window.clearTimeout(this.giftTimer);
    this.giftTimer = window.setTimeout(() => {
      this.giftModal.classList.remove('is-opening');
      this.giftModal.classList.add('is-open');
      this.giftCloseBtn.focus({ preventScroll: true });
      this.giftTimer = window.setTimeout(() => {
        this.giftBusy = false;
      }, 420);
    }, 60);
  }

  _closeGift() {
    if (!this.activeGift || this.giftBusy) return;
    this.giftBusy = true;

    this.giftModal.classList.remove('is-open', 'is-opening');
    this.giftModal.classList.add('is-closing');

    if (this.giftTimer !== null) window.clearTimeout(this.giftTimer);
    this.giftTimer = window.setTimeout(() => {
      this.giftModal.hidden = true;
      this.giftModal.classList.remove('is-closing');
      this.activeGift = null;
      this.giftBusy = false;
    }, 460);
  }

  _updateSantaDialogue(text, sx, sy) {
    this.santaDialogueText = text;
    if (!text) {
      this.santaSpeech.classList.remove('is-visible');
      return;
    }
    this.santaSpeech.textContent = text;
    const clampedX = Math.max(96, Math.min(this.width - 96, sx));
    const clampedY = Math.max(76, Math.min(this.height * 0.48, sy - 16));
    this.santaSpeech.style.left = `${clampedX}px`;
    this.santaSpeech.style.top = `${clampedY}px`;
    this.santaSpeech.classList.add('is-visible');
  }

  _dismissHint() {
    if (this.hintDismissed) return;
    this.hintDismissed = true;
    this.interactionHint.classList.add('is-hidden');
  }

  async _toggleMusic() {
    try {
      this.audio.unlockSpeech();
      const playing = await this.audio.toggle();
      this.btnPlay.setAttribute('aria-pressed', String(playing));
      this.btnPlay.setAttribute(
        'aria-label',
        playing ? 'Pause Carol of the Bells' : 'Play Carol of the Bells'
      );
      this.musicGroupEl.classList.toggle('is-playing', playing);
      this.trackStatus.textContent = playing ? 'Now playing • Bells' : 'Paused';
    } catch {
      this.trackStatus.textContent = 'Audio unavailable';
    }
  }

  _toggleMute() {
    const nextMuted = !this.audio.isMuted;
    this.audio.setMuted(nextMuted);
    this.btnMute.setAttribute('aria-pressed', String(nextMuted));
    this.btnMute.setAttribute('aria-label', nextMuted ? 'Unmute audio' : 'Mute audio');
  }

  _toggleSnow() {
    this.snowEnabled = !this.snowEnabled;
    this.btnSnow.classList.toggle('is-active', this.snowEnabled);
    this.btnSnow.setAttribute('aria-pressed', String(this.snowEnabled));
  }

  _toggleLights() {
    this.lightsOn = !this.lightsOn;
    this.btnLights.classList.toggle('is-active', this.lightsOn);
    this.btnLights.setAttribute('aria-pressed', String(this.lightsOn));

    if (this.lightsOn) {
      this.tree.triggerStarSurge();
      this.environment.spawnBurst(
        this.tree.centerX,
        this.tree.starY,
        28,
        ['#fff8d6', '#ffe48f', '#ffd270'],
        0.95
      );
    }
  }

  _makeWish() {
    this._dismissHint();
    this.tree.triggerStarSurge();
    this.environment.spawnWishEffect(this.tree.centerX, this.tree.starY, this.tree.baseY);

    const msg = WISH_MESSAGES[this.wishIndex % WISH_MESSAGES.length];
    this.wishIndex += 1;

    this.wishBanner.textContent = msg;
    this.wishBanner.classList.add('is-visible');

    if (this.wishTimeout !== null) {
      window.clearTimeout(this.wishTimeout);
    }
    this.wishTimeout = window.setTimeout(() => {
      this.wishBanner.classList.remove('is-visible');
      this.wishTimeout = null;
    }, 4200);
  }

  async _toggleFullscreen() {
    try {
      if (!document.fullscreenElement) {
        await this.experienceEl.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore if fullscreen is blocked by browser policy
    }
  }

  _syncFullscreenState() {
    const isFs = Boolean(document.fullscreenElement);
    this.btnFullscreen.setAttribute('aria-pressed', String(isFs));
    this.btnFullscreen.setAttribute('aria-label', isFs ? 'Exit fullscreen' : 'Enter fullscreen');
  }

  _startLoop() {
    this.lastTime = performance.now();
    this.rafId = window.requestAnimationFrame(this._onFrame);
  }

  _frame(now) {
    const rawDt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    this.elapsedTime += dt;

    const audioEnergy = this.audio.getVisualEnergy(dt);
    this.environment.update(dt, this.elapsedTime, this.snowEnabled);
    this.tree.update(dt);
    this.santa.update(dt, this.elapsedTime);

    // Keep speech bubble smoothly anchored to Santa as he flies across the sky
    if (this.santaDialogueText) {
      const bx = this.santa.isVisible ? this.santa.screenX : this.width * 0.5;
      const by = this.santa.isVisible ? this.santa.screenY : Math.max(120, this.height * 0.24);
      const clampedX = Math.max(96, Math.min(this.width - 96, bx));
      const clampedY = Math.max(76, Math.min(this.height * 0.48, by - 16));
      this.santaSpeech.style.left = `${clampedX}px`;
      this.santaSpeech.style.top = `${clampedY}px`;
    }

    const ctx = this.ctx;
    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    // Layer 1: Midnight sky, aurora, full moon, stars, shooting stars, mountains, distant pines, snowdrifts
    this.environment.drawBackdrop(ctx, this.elapsedTime, this.lightsOn, audioEnergy);

    // Optional graceful 2D Santa fallback if WebGL/Three.js CDN is unavailable
    this.santa.drawFallback(ctx, this.elapsedTime);

    // Layer 2: Distant snowfall behind the tree
    this.environment.drawBackSnow(ctx, this.snowEnabled);

    // Layer 3: Gentle reflections & tree shadow on the snow
    this.environment.drawGroundReflection(
      ctx,
      this.tree.centerX,
      this.tree.baseY,
      this.tree.treeWidth,
      this.lightsOn,
      audioEnergy,
      this.elapsedTime
    );

    // Layer 4: Ambient floating stardust motes
    this.environment.drawAmbientMotes(ctx, this.elapsedTime, this.lightsOn);

    // Layer 5: Hero layered Christmas tree, lights, garlands, ribbons, ornaments, presents & star
    this.tree.draw(ctx, this.elapsedTime, this.lightsOn, audioEnergy);

    // Layer 6: Wish aura waves & interactive sparkle bursts
    this.environment.drawEffects(ctx, this.elapsedTime);

    // Layer 7: Foreground depth snowfall drifting gently across the scene
    this.environment.drawFrontSnow(ctx, this.snowEnabled);

    ctx.restore();
    this.rafId = window.requestAnimationFrame(this._onFrame);
  }

  destroy() {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.wishTimeout !== null) {
      window.clearTimeout(this.wishTimeout);
      this.wishTimeout = null;
    }
    if (this.giftTimer !== null) {
      window.clearTimeout(this.giftTimer);
      this.giftTimer = null;
    }
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('pagehide', this._onDestroy);
    window.removeEventListener('keydown', this._onKeyDown);
    document.removeEventListener('fullscreenchange', this._onFullscreenChange);
    if (typeof this.motionQuery.removeEventListener === 'function') {
      this.motionQuery.removeEventListener('change', this._onMotionChange);
    }
    this.santa.dispose();
    this.audio.destroy();
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new MagicalChristmasApp();
});
