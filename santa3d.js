/**
 * Cinematic 3D Flying Santa Claus, Red & Gold Sleigh, and Animated Reindeer Team
 *
 * Uses Three.js (lazy-loaded ES module) on a transparent WebGL overlay positioned
 * across the upper moonlit night sky so Santa never obstructs the Christmas tree
 * or the interactive presents underneath.
 *
 * Includes a graceful 2D fallback state if WebGL or the CDN module is unavailable,
 * full resource disposal, reduced-motion awareness, speech bubble anchor projection,
 * and sleigh-runner trail coordinate export.
 */

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const DIALOGUE_STEPS = [
  { start: 0.14, end: 0.34, text: 'HO! HO! HO!', triggerHoHoHo: true },
  { start: 0.39, end: 0.58, text: 'MERRY CHRISTMAS!', triggerHoHoHo: false },
  { start: 0.63, end: 0.86, text: 'WISHING YOU A WONDERFUL NEW YEAR!', triggerHoHoHo: false },
];

export class FlyingSanta3D {
  constructor(canvas, callbacks = {}) {
    this.canvas = canvas;
    this.onDialogueChange = callbacks.onDialogueChange || (() => {});
    this.onTrailPoint = callbacks.onTrailPoint || (() => {});
    this.onHoHoHo = callbacks.onHoHoHo || (() => {});

    this.THREE = null;
    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.formation = null;
    this.santaRightArm = null;
    this.hatPom = null;
    this.reindeerLegs = [];
    this.rudolphNoseMat = null;
    this.disposables = [];

    this.ready = false;
    this.useFallback = false;
    this.reducedMotion = false;
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    // Flight loop state (0..1 active crossing, then brief quiet pause before returning)
    this.cycleDuration = 18.0;
    this.pauseDuration = 4.2;
    this.flightTimer = 2.6; // Start shortly after page load so visitor quickly sees Santa!
    this.activeDialogueIndex = -1;
    this.hoHoHoFiredForPass = false;
    this.trailAccum = 0;

    // Current projected 2D anchor for speech bubble & trail (plus fallback rendering)
    this.screenX = -200;
    this.screenY = 120;
    this.isVisible = false;
  }

  async init() {
    if (!this._hasWebGL()) {
      this.useFallback = true;
      this.ready = true;
      return false;
    }

    try {
      const THREE = await import(THREE_CDN);
      this.THREE = THREE;
      this._setupScene();
      this._buildFormation();
      this.resize(this.width, this.height, this.reducedMotion);
      this.ready = true;
      return true;
    } catch {
      // Gracefully fall back if offline or blocked from CDN
      this.useFallback = true;
      this.ready = true;
      return false;
    }
  }

  _hasWebGL() {
    try {
      const test = document.createElement('canvas');
      return Boolean(
        window.WebGLRenderingContext &&
          (test.getContext('webgl2') || test.getContext('webgl'))
      );
    } catch {
      return false;
    }
  }

  _track(resource) {
    if (resource) this.disposables.push(resource);
    return resource;
  }

  _setupScene() {
    const THREE = this.THREE;
    this.scene = new THREE.Scene();

    const aspect = this.width / Math.max(1, this.height);
    this.camera = new THREE.PerspectiveCamera(34, aspect, 0.1, 100);
    this.camera.position.set(0, 0.8, 17.5);
    this.camera.lookAt(0, 0.8, 0);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(this.width, this.height, false);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.18;

    // Cinematic moonlit lighting
    const hemi = new THREE.HemisphereLight(0xd9ecff, 0x0e2a2c, 1.05);
    this.scene.add(hemi);

    // Strong cool-silver moonlight key light from upper-right (matches the full moon)
    const moonKey = new THREE.DirectionalLight(0xfff4d8, 2.1);
    moonKey.position.set(8, 10, 7);
    this.scene.add(moonKey);

    // Soft blue rim light to sculpt Santa's silhouette & fur edges
    const rimLight = new THREE.DirectionalLight(0x7ac4ff, 1.05);
    rimLight.position.set(-7, 4, -5);
    this.scene.add(rimLight);

    // Gentle warm golden front bounce so Santa's face & red coat glow warmly
    const warmFill = new THREE.DirectionalLight(0xffcb82, 0.72);
    warmFill.position.set(2, -1, 8);
    this.scene.add(warmFill);
  }

  _buildFormation() {
    const THREE = this.THREE;
    this.formation = new THREE.Group();

    const sleigh = this._buildSleigh();
    sleigh.position.set(-2.35, 0, 0);
    this.formation.add(sleigh);

    const santa = this._buildSanta();
    santa.position.set(-2.55, 0.48, 0.02);
    santa.rotation.y = Math.PI * 0.46; // Face slightly forward & toward viewer
    this.formation.add(santa);

    // Team of 3 animated flying reindeer leading the sleigh
    const deerOffsets = [
      { x: 0.75, y: -0.05, z: 0.48, isLead: false, phase: 0.0 },
      { x: 0.85, y: -0.02, z: -0.48, isLead: false, phase: 1.5 },
      { x: 2.85, y: 0.14, z: 0.0, isLead: true, phase: 0.8 }, // Rudolph in lead!
    ];

    this.reindeerLegs = [];
    for (const cfg of deerOffsets) {
      const deer = this._buildReindeer(cfg.isLead, cfg.phase);
      deer.position.set(cfg.x, cfg.y, cfg.z);
      this.formation.add(deer);
    }

    // Golden reins & harness lines connecting sleigh bow to every reindeer
    this._buildReins();

    this.scene.add(this.formation);
  }

  _buildSleigh() {
    const THREE = this.THREE;
    const g = new THREE.Group();

    const redVelvet = this._track(
      new THREE.MeshStandardMaterial({
        color: 0xa6152b,
        roughness: 0.34,
        metalness: 0.25,
      })
    );
    const goldMetal = this._track(
      new THREE.MeshStandardMaterial({
        color: 0xf0c259,
        roughness: 0.22,
        metalness: 0.86,
        emissive: 0x3b2605,
        emissiveIntensity: 0.28,
      })
    );
    const seatCrimson = this._track(
      new THREE.MeshStandardMaterial({
        color: 0x6e0e1e,
        roughness: 0.72,
      })
    );
    const sackBrown = this._track(
      new THREE.MeshStandardMaterial({
        color: 0x6c4223,
        roughness: 0.82,
      })
    );

    // Main sculpted sleigh body
    const bodyBase = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(2.15, 0.56, 1.18)),
      redVelvet
    );
    bodyBase.position.set(0, 0.12, 0);
    g.add(bodyBase);

    // Curved high backrest behind Santa
    const backrest = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(0.28, 1.02, 1.16)),
      redVelvet
    );
    backrest.position.set(-0.98, 0.62, 0);
    backrest.rotation.z = 0.22;
    g.add(backrest);

    // Golden trim rail along backrest top
    const backRail = new THREE.Mesh(
      this._track(new THREE.CylinderGeometry(0.06, 0.06, 1.24, 12)),
      goldMetal
    );
    backRail.rotation.x = Math.PI / 2;
    backRail.position.set(-1.08, 1.1, 0);
    g.add(backRail);

    // Side golden scrollwork edges
    for (const side of [-1, 1]) {
      const topRail = new THREE.Mesh(
        this._track(new THREE.BoxGeometry(2.24, 0.09, 0.09)),
        goldMetal
      );
      topRail.position.set(0.02, 0.43, side * 0.6);
      g.add(topRail);

      // Curved front cowl
      const frontCowl = new THREE.Mesh(
        this._track(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 16, 1, false, 0, Math.PI)),
        goldMetal
      );
      frontCowl.rotation.z = Math.PI / 2;
      frontCowl.rotation.y = Math.PI / 2;
      frontCowl.position.set(1.06, 0.35, side * 0.57);
      g.add(frontCowl);

      // Sculpted sweeping golden runner using TubeGeometry
      const runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.35, -0.58, side * 0.52),
        new THREE.Vector3(-0.6, -0.62, side * 0.52),
        new THREE.Vector3(0.75, -0.62, side * 0.52),
        new THREE.Vector3(1.38, -0.44, side * 0.52),
        new THREE.Vector3(1.62, -0.05, side * 0.52),
        new THREE.Vector3(1.42, 0.22, side * 0.52),
      ]);
      const runner = new THREE.Mesh(
        this._track(new THREE.TubeGeometry(runnerCurve, 26, 0.058, 10, false)),
        goldMetal
      );
      g.add(runner);

      // Vertical runner struts
      for (const sx of [-0.72, 0.58]) {
        const strut = new THREE.Mesh(
          this._track(new THREE.CylinderGeometry(0.04, 0.04, 0.52, 8)),
          goldMetal
        );
        strut.position.set(sx, -0.34, side * 0.52);
        g.add(strut);
      }
    }

    // Swooping red dashboard front panel
    const dash = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(0.24, 0.72, 1.16)),
      redVelvet
    );
    dash.position.set(1.04, 0.32, 0);
    dash.rotation.z = -0.28;
    g.add(dash);

    // Cushioned crimson seat
    const seat = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(0.92, 0.22, 1.02)),
      seatCrimson
    );
    seat.position.set(-0.22, 0.42, 0);
    g.add(seat);

    // Toy sack overflowing behind Santa
    const sack = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.56, 16, 14)),
      sackBrown
    );
    sack.scale.set(0.85, 1.05, 0.92);
    sack.position.set(-0.74, 0.78, 0.05);
    g.add(sack);

    // Miniature wrapped gifts tucked in the sleigh
    const giftSpecs = [
      { x: -0.62, y: 1.18, z: -0.28, s: 0.32, color: 0x16805e, rib: 0xf4cf72 },
      { x: -0.78, y: 1.24, z: 0.22, s: 0.28, color: 0x2462b8, rib: 0xf4f8fc },
      { x: -0.48, y: 0.94, z: -0.36, s: 0.24, color: 0xe6b94c, rib: 0xa61c34 },
    ];
    for (const gp of giftSpecs) {
      const box = new THREE.Mesh(
        this._track(new THREE.BoxGeometry(gp.s, gp.s, gp.s)),
        this._track(new THREE.MeshStandardMaterial({ color: gp.color, roughness: 0.42 }))
      );
      box.position.set(gp.x, gp.y, gp.z);
      box.rotation.set(0.15, 0.4, -0.12);
      const rib = new THREE.Mesh(
        this._track(new THREE.BoxGeometry(gp.s * 1.06, gp.s * 1.06, gp.s * 0.22)),
        this._track(new THREE.MeshStandardMaterial({ color: gp.rib, roughness: 0.28, metalness: 0.5 }))
      );
      box.add(rib);
      g.add(box);
    }

    // Glowing golden sleigh lantern at the bow
    const lanternGlass = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.14, 12, 10)),
      this._track(
        new THREE.MeshStandardMaterial({
          color: 0xfff3c4,
          emissive: 0xffc850,
          emissiveIntensity: 2.2,
          roughness: 0.15,
        })
      )
    );
    lanternGlass.position.set(1.24, 0.62, 0.42);
    g.add(lanternGlass);

    const lanternLight = new THREE.PointLight(0xffcf70, 2.2, 5.5);
    lanternLight.position.set(1.28, 0.66, 0.42);
    g.add(lanternLight);

    return g;
  }

  _buildSanta() {
    const THREE = this.THREE;
    const g = new THREE.Group();

    const suitRed = this._track(
      new THREE.MeshStandardMaterial({ color: 0xc21830, roughness: 0.56 })
    );
    const furWhite = this._track(
      new THREE.MeshStandardMaterial({ color: 0xf7f5f0, roughness: 0.92 })
    );
    const skinWarm = this._track(
      new THREE.MeshStandardMaterial({ color: 0xffcfa8, roughness: 0.58 })
    );
    const cheekRosy = this._track(
      new THREE.MeshStandardMaterial({ color: 0xf1968b, roughness: 0.65 })
    );
    const leatherDark = this._track(
      new THREE.MeshStandardMaterial({ color: 0x2a1c14, roughness: 0.42 })
    );
    const beltGold = this._track(
      new THREE.MeshStandardMaterial({ color: 0xf2c65a, roughness: 0.2, metalness: 0.88 })
    );
    const eyeMat = this._track(
      new THREE.MeshStandardMaterial({ color: 0x1a1a22, roughness: 0.15 })
    );

    // Torso (jolly rounded coat body)
    const torso = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.42, 18, 16)),
      suitRed
    );
    torso.scale.set(1.06, 1.18, 0.96);
    torso.position.set(0, 0.44, 0);
    g.add(torso);

    // White fur coat trim hem & center front placket
    const coatHem = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.41, 0.085, 10, 22)),
      furWhite
    );
    coatHem.rotation.x = Math.PI / 2;
    coatHem.position.set(0, 0.14, 0);
    g.add(coatHem);

    const collarFur = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.28, 0.09, 10, 20)),
      furWhite
    );
    collarFur.rotation.x = Math.PI / 2;
    collarFur.position.set(0, 0.84, 0);
    g.add(collarFur);

    // Brown leather belt + golden buckle
    const belt = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.425, 0.068, 10, 24)),
      leatherDark
    );
    belt.rotation.x = Math.PI / 2;
    belt.position.set(0, 0.38, 0);
    g.add(belt);

    const buckle = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(0.24, 0.19, 0.08)),
      beltGold
    );
    buckle.position.set(0, 0.38, 0.44);
    g.add(buckle);

    const buckleInner = new THREE.Mesh(
      this._track(new THREE.BoxGeometry(0.12, 0.1, 0.09)),
      leatherDark
    );
    buckleInner.position.set(0, 0.38, 0.445);
    g.add(buckleInner);

    // Head
    const head = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.28, 20, 18)),
      skinWarm
    );
    head.position.set(0, 1.09, 0.02);
    g.add(head);

    // Rosy smiling cheeks & warm button nose
    for (const side of [-1, 1]) {
      const cheek = new THREE.Mesh(
        this._track(new THREE.SphereGeometry(0.068, 10, 10)),
        cheekRosy
      );
      cheek.position.set(side * 0.14, 1.06, 0.23);
      g.add(cheek);

      const eye = new THREE.Mesh(
        this._track(new THREE.SphereGeometry(0.032, 8, 8)),
        eyeMat
      );
      eye.position.set(side * 0.09, 1.15, 0.255);
      g.add(eye);

      // Tiny gold spectacles ring
      const rim = new THREE.Mesh(
        this._track(new THREE.TorusGeometry(0.056, 0.008, 6, 16)),
        beltGold
      );
      rim.position.set(side * 0.09, 1.15, 0.268);
      g.add(rim);

      // Fluffy white eyebrow
      const brow = new THREE.Mesh(
        this._track(new THREE.CapsuleGeometry(0.022, 0.055, 4, 8)),
        furWhite
      );
      brow.rotation.z = Math.PI / 2 - side * 0.15;
      brow.position.set(side * 0.095, 1.225, 0.245);
      g.add(brow);
    }

    const nose = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.058, 12, 10)),
      cheekRosy
    );
    nose.position.set(0, 1.08, 0.29);
    g.add(nose);

    // Large fluffy white layered beard & curled moustache
    const beardClusters = [
      { x: 0, y: 0.91, z: 0.24, r: 0.2 },
      { x: -0.14, y: 0.94, z: 0.21, r: 0.14 },
      { x: 0.14, y: 0.94, z: 0.21, r: 0.14 },
      { x: 0, y: 0.77, z: 0.22, r: 0.15 },
      { x: -0.09, y: 0.82, z: 0.21, r: 0.12 },
      { x: 0.09, y: 0.82, z: 0.21, r: 0.12 },
    ];
    for (const bc of beardClusters) {
      const puff = new THREE.Mesh(
        this._track(new THREE.SphereGeometry(bc.r, 12, 10)),
        furWhite
      );
      puff.position.set(bc.x, bc.y, bc.z);
      g.add(puff);
    }

    // Traditional drooping red Santa hat with white fur brim & pom-pom
    const hatBrim = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.275, 0.075, 10, 22)),
      furWhite
    );
    hatBrim.rotation.x = Math.PI / 2;
    hatBrim.position.set(0, 1.26, 0);
    g.add(hatBrim);

    const hatCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.26, 0),
      new THREE.Vector3(0.02, 1.56, -0.05),
      new THREE.Vector3(-0.18, 1.66, -0.22),
      new THREE.Vector3(-0.34, 1.46, -0.34),
    ]);
    const hatCone = new THREE.Mesh(
      this._track(new THREE.TubeGeometry(hatCurve, 18, 0.16, 12, false)),
      suitRed
    );
    g.add(hatCone);

    this.hatPom = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.095, 12, 10)),
      furWhite
    );
    this.hatPom.position.set(-0.36, 1.42, -0.36);
    g.add(this.hatPom);

    // Left arm (holding reins forward)
    const leftArm = this._buildSantaArm(suitRed, furWhite, leatherDark);
    leftArm.position.set(-0.38, 0.72, 0.06);
    leftArm.rotation.x = -0.95;
    leftArm.rotation.z = -0.22;
    g.add(leftArm);

    // Right arm (articulated for joyful waving!)
    const rightArmPivot = new THREE.Group();
    rightArmPivot.position.set(0.38, 0.74, 0.04);
    const rightArm = this._buildSantaArm(suitRed, furWhite, leatherDark);
    rightArmPivot.add(rightArm);
    rightArmPivot.rotation.z = 2.15;
    g.add(rightArmPivot);
    this.santaRightArm = rightArmPivot;

    // Seated legs & black boots
    for (const side of [-1, 1]) {
      const boot = new THREE.Mesh(
        this._track(new THREE.BoxGeometry(0.18, 0.18, 0.34)),
        leatherDark
      );
      boot.position.set(side * 0.16, 0.1, 0.42);
      g.add(boot);
    }

    return g;
  }

  _buildSantaArm(suitRed, furWhite, leatherDark) {
    const THREE = this.THREE;
    const arm = new THREE.Group();

    const sleeve = new THREE.Mesh(
      this._track(new THREE.CylinderGeometry(0.115, 0.105, 0.46, 12)),
      suitRed
    );
    sleeve.position.y = -0.2;
    arm.add(sleeve);

    const cuff = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.11, 0.045, 8, 16)),
      furWhite
    );
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.43;
    arm.add(cuff);

    const glove = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.1, 10, 10)),
      leatherDark
    );
    glove.position.y = -0.53;
    arm.add(glove);

    return arm;
  }

  _buildReindeer(isLead, phase) {
    const THREE = this.THREE;
    const g = new THREE.Group();

    const coatBrown = this._track(
      new THREE.MeshStandardMaterial({ color: 0x7c4f2c, roughness: 0.72 })
    );
    const bellyLight = this._track(
      new THREE.MeshStandardMaterial({ color: 0xb7906c, roughness: 0.78 })
    );
    const hoofDark = this._track(
      new THREE.MeshStandardMaterial({ color: 0x221811, roughness: 0.5 })
    );
    const antlerMat = this._track(
      new THREE.MeshStandardMaterial({ color: 0xd4b68c, roughness: 0.65 })
    );
    const harnessRed = this._track(
      new THREE.MeshStandardMaterial({ color: 0xc21e36, roughness: 0.45 })
    );
    const bellGold = this._track(
      new THREE.MeshStandardMaterial({ color: 0xf4c85a, roughness: 0.22, metalness: 0.85 })
    );

    // Sculpted torso
    const torso = new THREE.Mesh(
      this._track(new THREE.CapsuleGeometry(0.24, 0.72, 8, 14)),
      coatBrown
    );
    torso.rotation.z = Math.PI / 2;
    g.add(torso);

    // Soft lighter underbelly
    const belly = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.21, 10, 10)),
      bellyLight
    );
    belly.scale.set(1.6, 0.55, 0.75);
    belly.position.set(0, -0.14, 0);
    g.add(belly);

    // Neck & proud head
    const neck = new THREE.Mesh(
      this._track(new THREE.CylinderGeometry(0.11, 0.17, 0.56, 10)),
      coatBrown
    );
    neck.position.set(0.52, 0.26, 0);
    neck.rotation.z = -0.45;
    g.add(neck);

    const head = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.175, 12, 10)),
      coatBrown
    );
    head.scale.set(1.25, 0.92, 0.82);
    head.position.set(0.72, 0.52, 0);
    g.add(head);

    // Muzzle / snout
    const snout = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.1, 10, 8)),
      bellyLight
    );
    snout.scale.set(1.3, 0.8, 0.8);
    snout.position.set(0.92, 0.47, 0);
    g.add(snout);

    // Nose (Rudolph gets a glowing ruby nose!)
    const noseMat = isLead
      ? this._track(
          new THREE.MeshStandardMaterial({
            color: 0xff2b40,
            emissive: 0xff1e38,
            emissiveIntensity: 2.8,
            roughness: 0.2,
          })
        )
      : hoofDark;
    if (isLead) this.rudolphNoseMat = noseMat;

    const nose = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(isLead ? 0.068 : 0.048, 10, 10)),
      noseMat
    );
    nose.position.set(1.04, 0.48, 0);
    g.add(nose);

    if (isLead) {
      const noseLight = new THREE.PointLight(0xff3348, 1.8, 3.2);
      noseLight.position.set(1.12, 0.48, 0);
      g.add(noseLight);
    }

    // Ears & branching antlers
    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(
        this._track(new THREE.ConeGeometry(0.055, 0.16, 8)),
        coatBrown
      );
      ear.position.set(0.62, 0.65, side * 0.13);
      ear.rotation.set(side * 0.4, 0, 0.55);
      g.add(ear);

      const antlerMain = new THREE.Mesh(
        this._track(new THREE.CylinderGeometry(0.018, 0.028, 0.48, 7)),
        antlerMat
      );
      antlerMain.position.set(0.63, 0.86, side * 0.12);
      antlerMain.rotation.set(side * 0.36, 0, 0.35);
      g.add(antlerMain);

      const tine = new THREE.Mesh(
        this._track(new THREE.CylinderGeometry(0.012, 0.018, 0.22, 6)),
        antlerMat
      );
      tine.position.set(0.7, 0.9, side * 0.2);
      tine.rotation.set(side * 0.5, 0, -0.45);
      g.add(tine);
    }

    // Festive collar harness with golden jingle bell
    const collar = new THREE.Mesh(
      this._track(new THREE.TorusGeometry(0.18, 0.036, 8, 16)),
      harnessRed
    );
    collar.position.set(0.46, 0.16, 0);
    collar.rotation.y = Math.PI / 2;
    collar.rotation.z = -0.35;
    g.add(collar);

    const bell = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.052, 8, 8)),
      bellGold
    );
    bell.position.set(0.55, 0.01, 0);
    g.add(bell);

    // Cute fluffy white tail
    const tail = new THREE.Mesh(
      this._track(new THREE.SphereGeometry(0.085, 8, 8)),
      bellyLight
    );
    tail.position.set(-0.56, 0.08, 0);
    g.add(tail);

    // 4 articulated flying legs
    const legSpecs = [
      { x: 0.34, z: 0.13, offset: 0 },
      { x: 0.34, z: -0.13, offset: 0.35 },
      { x: -0.34, z: 0.13, offset: Math.PI },
      { x: -0.34, z: -0.13, offset: Math.PI + 0.35 },
    ];
    for (const ls of legSpecs) {
      const pivot = new THREE.Group();
      pivot.position.set(ls.x, -0.12, ls.z);

      const leg = new THREE.Mesh(
        this._track(new THREE.CylinderGeometry(0.044, 0.034, 0.56, 8)),
        coatBrown
      );
      leg.position.y = -0.26;
      pivot.add(leg);

      const hoof = new THREE.Mesh(
        this._track(new THREE.SphereGeometry(0.045, 7, 7)),
        hoofDark
      );
      hoof.position.y = -0.54;
      pivot.add(hoof);

      g.add(pivot);
      this.reindeerLegs.push({ pivot, phase: phase + ls.offset, isFront: ls.x > 0 });
    }

    return g;
  }

  _buildReins() {
    const THREE = this.THREE;
    const reinMat = this._track(
      new THREE.MeshStandardMaterial({ color: 0xf2c85e, roughness: 0.3, metalness: 0.72 })
    );

    const curves = [
      // Sleigh bow to right-hand reindeer
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, 0.36, 0.38),
        new THREE.Vector3(-0.2, 0.08, 0.44),
        new THREE.Vector3(1.18, 0.12, 0.48),
      ]),
      // Sleigh bow to left-hand reindeer
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-1.15, 0.36, -0.38),
        new THREE.Vector3(-0.2, 0.08, -0.44),
        new THREE.Vector3(1.28, 0.14, -0.48),
      ]),
      // Lead reins continuing up to Rudolph
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.2, 0.14, 0.46),
        new THREE.Vector3(2.2, 0.12, 0.24),
        new THREE.Vector3(3.32, 0.3, 0.0),
      ]),
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.28, 0.16, -0.46),
        new THREE.Vector3(2.2, 0.14, -0.24),
        new THREE.Vector3(3.32, 0.3, 0.0),
      ]),
    ];

    for (const c of curves) {
      const tube = new THREE.Mesh(
        this._track(new THREE.TubeGeometry(c, 16, 0.022, 6, false)),
        reinMat
      );
      this.formation.add(tube);
    }
  }

  resize(width, height, reducedMotion = false) {
    this.width = Math.max(320, width);
    this.height = Math.max(320, height);
    this.reducedMotion = reducedMotion;

    if (this.renderer && this.camera) {
      this.camera.aspect = this.width / this.height;
      this.camera.updateProjectionMatrix();
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.setSize(this.width, this.height, false);
    }
  }

  update(dt, time) {
    if (!this.ready) return;

    const totalCycle = this.cycleDuration + this.pauseDuration;
    const speedScale = this.reducedMotion ? 0.55 : 1.0;
    this.flightTimer += dt * speedScale;

    if (this.flightTimer >= totalCycle) {
      this.flightTimer -= totalCycle;
      this.hoHoHoFiredForPass = false;
      this._setDialogue(-1, '');
    }

    const activeProgress = this.flightTimer / this.cycleDuration;
    const flying = activeProgress >= 0 && activeProgress <= 1;
    this.isVisible = flying;

    if (!flying) {
      this._setDialogue(-1, '');
      if (this.renderer && this.scene) {
        this.renderer.clear();
      }
      return;
    }

    // Update dialogue bubble progression
    let foundIdx = -1;
    let foundText = '';
    for (let i = 0; i < DIALOGUE_STEPS.length; i++) {
      const step = DIALOGUE_STEPS[i];
      if (activeProgress >= step.start && activeProgress <= step.end) {
        foundIdx = i;
        foundText = step.text;
        if (step.triggerHoHoHo && !this.hoHoHoFiredForPass) {
          this.hoHoHoFiredForPass = true;
          this.onHoHoHo();
        }
        break;
      }
    }

    if (this.useFallback) {
      // Smooth 2D fallback coordinates across upper sky
      this.screenX = -160 + activeProgress * (this.width + 320);
      this.screenY =
        Math.max(108, this.height * 0.21) + Math.sin(activeProgress * Math.PI * 2) * 26;
      this._setDialogue(foundIdx, foundText);

      this.trailAccum += dt;
      if (this.trailAccum >= 0.04) {
        this.trailAccum = 0;
        this.onTrailPoint(this.screenX - 42, this.screenY + 8);
      }
      return;
    }

    // Update 3D formation trajectory across upper moonlit sky
    const visibleHalfW = Math.tan(((this.camera.fov * Math.PI) / 180) * 0.5) * this.camera.position.z * this.camera.aspect;
    const startX = -(visibleHalfW + 5.6);
    const endX = visibleHalfW + 5.6;
    const x = startX + (endX - startX) * activeProgress;

    // Gentle swooping upper-sky altitude (always safely above the Christmas tree crown)
    const baseAltitude = this.width < 600 ? 3.55 : 2.95;
    const y = baseAltitude + Math.sin(activeProgress * Math.PI * 2.2) * 0.72 + Math.sin(time * 2.4) * 0.14;
    const z = Math.sin(activeProgress * Math.PI) * 1.4 - 0.8;

    const scale = this.width < 600 ? 0.56 : this.width < 960 ? 0.74 : 0.86;
    this.formation.scale.setScalar(scale);
    this.formation.position.set(x, y, z);

    // Natural pitch/bank along flight arc
    const slope = Math.cos(activeProgress * Math.PI * 2.2) * 0.095;
    this.formation.rotation.z = slope;
    this.formation.rotation.y = Math.sin(time * 0.75) * 0.05;
    this.formation.rotation.x = Math.sin(time * 1.3) * 0.03;

    // Cheerful waving Santa right arm
    if (this.santaRightArm) {
      this.santaRightArm.rotation.z = 2.18 + Math.sin(time * 5.2) * 0.48;
      this.santaRightArm.rotation.x = Math.cos(time * 2.6) * 0.16;
    }

    // Gentle bouncing hat pom-pom
    if (this.hatPom) {
      this.hatPom.position.y = 1.42 + Math.sin(time * 4.5) * 0.04;
    }

    // Animated flying reindeer gallop cycle
    for (const rl of this.reindeerLegs) {
      const stride = Math.sin(time * 7.8 + rl.phase);
      rl.pivot.rotation.z = rl.isFront ? -0.45 + stride * 0.52 : 0.38 - stride * 0.48;
    }

    // Soft Rudolph ruby-nose pulse
    if (this.rudolphNoseMat) {
      this.rudolphNoseMat.emissiveIntensity = 2.1 + Math.sin(time * 5.2) * 0.9;
    }

    this.renderer.render(this.scene, this.camera);

    // Project Santa's head position to 2D screen space for the speech bubble
    const headWorld = new this.THREE.Vector3(-2.55, 2.08, 0).multiplyScalar(scale).add(this.formation.position);
    headWorld.project(this.camera);
    this.screenX = (headWorld.x * 0.5 + 0.5) * this.width;
    this.screenY = (-headWorld.y * 0.5 + 0.5) * this.height;
    this._setDialogue(foundIdx, foundText);

    // Project sleigh rear runners to emit magical sparkling trail in environment.js
    this.trailAccum += dt;
    if (this.trailAccum >= 0.038 && !this.reducedMotion) {
      this.trailAccum = 0;
      const tailWorld = new this.THREE.Vector3(-3.8, -0.35, 0).multiplyScalar(scale).add(this.formation.position);
      tailWorld.project(this.camera);
      const tx = (tailWorld.x * 0.5 + 0.5) * this.width;
      const ty = (-tailWorld.y * 0.5 + 0.5) * this.height;
      this.onTrailPoint(tx, ty);
    }
  }

  _setDialogue(index, text) {
    if (index === this.activeDialogueIndex) return;
    this.activeDialogueIndex = index;
    this.onDialogueChange(index >= 0 ? text : '', this.screenX, this.screenY);
  }

  /**
   * Optional graceful 2D fallback renderer if WebGL or Three.js CDN is unavailable.
   */
  drawFallback(ctx, time) {
    if (!this.useFallback || !this.isVisible) return;
    ctx.save();
    ctx.translate(this.screenX, this.screenY);
    ctx.fillStyle = '#d42038';
    ctx.strokeStyle = '#f2c864';
    ctx.lineWidth = 2;
    // Sleek sleigh silhouette
    ctx.beginPath();
    ctx.roundRect(-48, -4, 46, 20, 6);
    ctx.fill();
    ctx.stroke();
    // Santa silhouette with hat
    ctx.fillStyle = '#d42038';
    ctx.beginPath();
    ctx.arc(-26, -12, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-24, -8, 5, 0, Math.PI * 2);
    ctx.fill();
    // Reindeer lead pair
    ctx.fillStyle = '#8b5732';
    for (let i = 0; i < 2; i++) {
      const rx = 28 + i * 28;
      const bob = Math.sin(time * 7 + i) * 3;
      ctx.beginPath();
      ctx.ellipse(rx, 2 + bob, 11, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ff2b40';
    ctx.beginPath();
    ctx.arc(68, 0 + Math.sin(time * 7 + 1) * 3, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  dispose() {
    for (const item of this.disposables) {
      if (item && typeof item.dispose === 'function') {
        item.dispose();
      }
    }
    this.disposables.length = 0;
    if (this.renderer) {
      this.renderer.dispose();
      this.renderer = null;
    }
  }
}
