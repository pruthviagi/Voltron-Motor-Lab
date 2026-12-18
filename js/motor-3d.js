import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const PALETTE = {
  paper: 0xf8f7f1,
  ink: 0x2438a8,
  red: 0xc8302b,
  hl: 0xf6e58d,
  coreFill: 0xe8ecf4,
  baseFill: 0xdce2ef,
  rotorFill: 0xd9e0f2,
  coilMain: 0x4b63c9,
  coilStart: 0xe3625d,
  copper: 0xd6683e,
  capBody: 0x2a41b5
};

export class Motor3DStage {
  constructor(canvas) {
    this.canvas = canvas;
    this.mode = 'problem';
    this.cutaway = false;
    this.cutawayBlend = 0;

    this.mats = {};
    this.lineMats = {};
    this.anchors = {};
    this.camAnim = null;

    this._initScene();
    this._buildMaterials();
    this._buildAssemblies();
    this.setMode('problem');
    this.resize();
  }

  _initScene() {
    this.scene = new THREE.Scene();

    const width = this.canvas.clientWidth || 640;
    const height = this.canvas.clientHeight || 420;

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    this.camera.position.set(5.9, 3.7, 6.4);

    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: true,
      alpha: true
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(width, height, false);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 3.4;
    this.controls.maxDistance = 13;
    this.controls.target.set(0, 0, 0);

    const amb = new THREE.AmbientLight(0xffffff, 0.9);
    const key = new THREE.DirectionalLight(0xffffff, 0.72);
    key.position.set(5, 8, 6);
    const rim = new THREE.DirectionalLight(0xffffff, 0.35);
    rim.position.set(-6, -3, -4);
    this.scene.add(amb, key, rim);

    this.root = new THREE.Group();
    this.scene.add(this.root);
  }

  _buildMaterials() {
    const p = PALETTE;
    this.mats.core = new THREE.MeshStandardMaterial({
      color: p.coreFill,
      roughness: 0.72,
      metalness: 0.06,
      transparent: true,
      opacity: 0.94
    });
    this.mats.base = new THREE.MeshStandardMaterial({
      color: p.baseFill,
      roughness: 0.75,
      metalness: 0.08
    });
    this.mats.rotor = new THREE.MeshStandardMaterial({
      color: p.rotorFill,
      roughness: 0.6,
      metalness: 0.12
    });
    this.mats.shaft = new THREE.MeshStandardMaterial({
      color: p.ink,
      roughness: 0.38,
      metalness: 0.32
    });
    this.mats.mainCoil = new THREE.MeshStandardMaterial({
      color: p.coilMain,
      roughness: 0.45,
      metalness: 0.16
    });
    this.mats.startCoil = new THREE.MeshStandardMaterial({
      color: p.coilStart,
      roughness: 0.45,
      metalness: 0.16
    });
    this.mats.copper = new THREE.MeshStandardMaterial({
      color: p.copper,
      roughness: 0.38,
      metalness: 0.36
    });
    this.mats.capacitor = new THREE.MeshStandardMaterial({
      color: p.capBody,
      roughness: 0.42,
      metalness: 0.18
    });
    this.mats.redAccent = new THREE.MeshStandardMaterial({
      color: p.red,
      roughness: 0.42,
      metalness: 0.1,
      emissive: p.red,
      emissiveIntensity: 0.14
    });
    this.mats.inkAccent = new THREE.MeshStandardMaterial({
      color: p.ink,
      roughness: 0.42,
      metalness: 0.1,
      emissive: p.ink,
      emissiveIntensity: 0.12
    });
    this.mats.hlAccent = new THREE.MeshStandardMaterial({
      color: p.hl,
      roughness: 0.52,
      metalness: 0.05
    });

    this.lineMats.ink = new THREE.LineBasicMaterial({ color: p.ink });
    this.lineMats.red = new THREE.LineBasicMaterial({ color: p.red });
    this.lineMats.softInk = new THREE.LineBasicMaterial({
      color: p.ink,
      transparent: true,
      opacity: 0.32
    });
  }

  _withEdges(mesh, lineMat = this.lineMats.ink, threshold = 22) {
    const edges = new THREE.EdgesGeometry(mesh.geometry, threshold);
    const lines = new THREE.LineSegments(edges, lineMat);
    mesh.add(lines);
    return mesh;
  }

  _makeAnchor(parent, key, x, y, z) {
    const obj = new THREE.Object3D();
    obj.position.set(x, y, z);
    parent.add(obj);
    this.anchors[key] = obj;
    return obj;
  }

  _makeArrow(colorMat, length = 1.15, shaftRadius = 0.045, headRadius = 0.12, headLen = 0.28) {
    const group = new THREE.Group();
    const shaftLen = Math.max(0.1, length - headLen);
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(shaftRadius, shaftRadius, shaftLen, 14),
      colorMat
    );
    shaft.position.y = shaftLen * 0.5;
    const head = new THREE.Mesh(
      new THREE.ConeGeometry(headRadius, headLen, 16),
      colorMat
    );
    head.position.y = shaftLen + headLen * 0.5;
    group.add(shaft, head);
    return group;
  }

  _buildAssemblies() {
    // 1. SQUIRREL-CAGE ROTOR + COOLING FAN + SHAFT
    this.rotorGroup = new THREE.Group();
    this.rotorSpinGroup = new THREE.Group();
    this.rotorGroup.add(this.rotorSpinGroup);
    this.root.add(this.rotorGroup);

    const rotorCore = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 1.54, 28), this.mats.rotor)
    );
    rotorCore.rotation.x = Math.PI / 2;
    this.rotorSpinGroup.add(rotorCore);

    // Subtle rotor lamination grooves
    [-0.45, 0, 0.45].forEach((z) => {
      const groove = new THREE.LineLoop(
        new THREE.EdgesGeometry(new THREE.RingGeometry(0.842, 0.846, 28)),
        this.lineMats.softInk
      );
      groove.position.z = z;
      this.rotorSpinGroup.add(groove);
    });

    // End rings
    [-0.81, 0.81].forEach((z) => {
      const ring = this._withEdges(
        new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.068, 10, 28), this.mats.copper),
        this.lineMats.ink,
        35
      );
      ring.position.z = z;
      this.rotorSpinGroup.add(ring);
    });

    // 16 Skewed squirrel-cage copper bars
    const barCount = 16;
    for (let i = 0; i < barCount; i++) {
      const ang = (i / barCount) * Math.PI * 2;
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.062, 1.62), this.mats.copper);
      bar.position.set(Math.cos(ang) * 0.82, Math.sin(ang) * 0.82, 0);
      bar.rotation.z = ang;
      bar.rotation.y = 0.09;
      this.rotorSpinGroup.add(bar);
    }

    // Shaft
    const shaft = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.8, 18), this.mats.shaft),
      this.lineMats.ink,
      35
    );
    shaft.rotation.x = Math.PI / 2;
    this.rotorSpinGroup.add(shaft);

    // Cooling fan blades on rear-mid shaft (z = -1.06)
    const fanHub = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.1, 16), this.mats.base),
      this.lineMats.ink,
      30
    );
    fanHub.rotation.x = Math.PI / 2;
    fanHub.position.z = -1.06;
    this.rotorSpinGroup.add(fanHub);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const blade = this._withEdges(
        new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.42, 0.14), this.mats.base),
        this.lineMats.ink
      );
      blade.position.set(Math.cos(a) * 0.42, Math.sin(a) * 0.42, -1.06);
      blade.rotation.z = a + 0.35;
      blade.rotation.x = 0.25;
      this.rotorSpinGroup.add(blade);
    }

    // Front visual spin indicator fin + keyway collar
    const fin = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.88, 0.06), this.mats.redAccent),
      this.lineMats.red
    );
    fin.position.set(0, 0.24, 1.18);
    this.rotorSpinGroup.add(fin);

    // Anchor on rotor bar
    this._makeAnchor(this.rotorGroup, 'rotor', 0.42, -0.58, 0.78);

    // 2. DISTRIBUTED STATOR (Problem, Split Phase, Capacitor Start)
    this.distGroup = new THREE.Group();
    this.root.add(this.distGroup);

    this.statorTopHalf = new THREE.Group();
    this.statorBottomHalf = new THREE.Group();
    this.distGroup.add(this.statorTopHalf, this.statorBottomHalf);

    const outerRingShape = new THREE.Shape();
    outerRingShape.absarc(0, 0, 1.8, 0, Math.PI, false);
    outerRingShape.absarc(0, 0, 1.25, Math.PI, 0, true);
    const halfExtrude = { depth: 1.54, bevelEnabled: false, curveSegments: 32 };
    const topGeo = new THREE.ExtrudeGeometry(outerRingShape, halfExtrude);
    topGeo.translate(0, 0, -0.77);

    const topMesh = this._withEdges(new THREE.Mesh(topGeo, this.mats.core), this.lineMats.ink, 25);
    this.statorTopHalf.add(topMesh);

    const botMesh = this._withEdges(new THREE.Mesh(topGeo.clone(), this.mats.core), this.lineMats.ink, 25);
    botMesh.rotation.z = Math.PI;
    this.statorBottomHalf.add(botMesh);

    // Laminated stack slice lines + cooling fins on outer stator
    [-0.45, 0, 0.45].forEach((z) => {
      const topArc = new THREE.LineLoop(
        new THREE.EdgesGeometry(new THREE.RingGeometry(1.805, 1.812, 32, 1, 0, Math.PI)),
        this.lineMats.softInk
      );
      topArc.position.z = z;
      this.statorTopHalf.add(topArc);

      const botArc = new THREE.LineLoop(
        new THREE.EdgesGeometry(new THREE.RingGeometry(1.805, 1.812, 32, 1, Math.PI, Math.PI)),
        this.lineMats.softInk
      );
      botArc.position.z = z;
      this.statorBottomHalf.add(botArc);
    });

    // Grounded mounting feet under bottom stator half
    [-1.15, 1.15].forEach((x) => {
      const foot = this._withEdges(
        new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 1.46), this.mats.base),
        this.lineMats.ink
      );
      foot.position.set(x, -1.78, 0);
      this.statorBottomHalf.add(foot);
    });
    const basePlate = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 1.72), this.mats.base),
      this.lineMats.ink
    );
    basePlate.position.set(0, -1.94, 0);
    this.statorBottomHalf.add(basePlate);

    // 8 Inner stator teeth holding coils inside slots
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
      const tooth = this._withEdges(
        new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 1.48), this.mats.core),
        this.lineMats.ink
      );
      tooth.position.set(Math.cos(ang) * 1.14, Math.sin(ang) * 1.14, 0);
      tooth.rotation.z = ang - Math.PI / 2;
      if (Math.sin(ang) >= 0) {
        this.statorTopHalf.add(tooth);
      } else {
        this.statorBottomHalf.add(tooth);
      }
    }

    // Main winding coils (Top & Bottom poles: 0° & 180°)
    this.mainCoils = new THREE.Group();
    this.distGroup.add(this.mainCoils);
    [1.1, -1.1].forEach((yPos) => {
      const coil = this._withEdges(
        new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.115, 12, 24), this.mats.mainCoil),
        this.lineMats.ink,
        35
      );
      coil.position.set(0, yPos, 0);
      coil.rotation.x = Math.PI / 2;
      coil.scale.set(1.32, 1.92, 1);
      this.mainCoils.add(coil);
    });

    // Current flow beads on top main coil
    this.mainFlowBeads = [];
    for (let i = 0; i < 4; i++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 10), this.mats.hlAccent);
      this.mainCoils.add(bead);
      this.mainFlowBeads.push({ mesh: bead, offset: (i / 4) * Math.PI * 2 });
    }

    // Start / Auxiliary winding coils (Left & Right poles: 90° shifted)
    this.startCoils = new THREE.Group();
    this.distGroup.add(this.startCoils);
    [-1.1, 1.1].forEach((xPos) => {
      const coil = this._withEdges(
        new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.072, 12, 24), this.mats.startCoil),
        this.lineMats.red,
        35
      );
      coil.position.set(xPos, 0, 0);
      coil.rotation.y = Math.PI / 2;
      coil.scale.set(1.85, 1.26, 1);
      this.startCoils.add(coil);
    });

    this.startFlowBeads = [];
    for (let i = 0; i < 4; i++) {
      const bead = new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 10), this.mats.redAccent);
      this.startCoils.add(bead);
      this.startFlowBeads.push({ mesh: bead, offset: (i / 4) * Math.PI * 2 });
    }

    // Terminal box on right side of stator
    const termBox = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.56, 0.56), this.mats.base),
      this.lineMats.ink
    );
    termBox.position.set(1.94, 0.35, 0);
    this.statorTopHalf.add(termBox);

    // 3D Start Capacitor (mounted on top, circled in correction red)
    this.capAssembly = new THREE.Group();
    this.capAssembly.position.set(0, 2.18, 0);
    this.distGroup.add(this.capAssembly);

    const capCan = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.84, 20), this.mats.capacitor),
      this.lineMats.ink,
      25
    );
    capCan.rotation.z = Math.PI / 2;
    this.capAssembly.add(capCan);

    // End caps + clamp strap
    const strap = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.14, 20), this.mats.base),
      this.lineMats.ink
    );
    strap.rotation.z = Math.PI / 2;
    this.capAssembly.add(strap);

    const capRedHalo = new THREE.Mesh(
      new THREE.TorusGeometry(0.54, 0.032, 10, 36),
      this.mats.redAccent
    );
    this.capAssembly.add(capRedHalo);

    const leadGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.56, 8);
    [-0.18, 0.18].forEach((x) => {
      const lead = new THREE.Mesh(leadGeo, this.mats.redAccent);
      lead.position.set(x, -0.34, 0);
      this.capAssembly.add(lead);
    });

    // 3D Centrifugal Switch Assembly on rear shaft (z = -1.48)
    this.switchAssembly = new THREE.Group();
    this.switchAssembly.position.set(0, 0, -1.48);
    this.distGroup.add(this.switchAssembly);

    const switchHub = this._withEdges(
      new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.15, 16), this.mats.rotor),
      this.lineMats.ink,
      30
    );
    switchHub.rotation.x = Math.PI / 2;
    this.switchAssembly.add(switchHub);

    this.flyweightTop = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.12), this.mats.inkAccent),
      this.lineMats.ink
    );
    this.flyweightTop.position.set(0, 0.24, 0);
    this.flyweightBot = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.12), this.mats.inkAccent),
      this.lineMats.ink
    );
    this.flyweightBot.position.set(0, -0.24, 0);
    this.switchAssembly.add(this.flyweightTop, this.flyweightBot);

    this.switchArm = new THREE.Group();
    this.switchArm.position.set(0.56, 0.35, -0.05);
    const armBar = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.56, 0.08), this.mats.redAccent),
      this.lineMats.red
    );
    armBar.position.y = -0.24;
    this.switchArm.add(armBar);
    this.switchAssembly.add(this.switchArm);

    // Anchors for distributed stator parts
    this._makeAnchor(this.statorTopHalf, 'statorCore', -1.45, 1.05, 0.3);
    this._makeAnchor(this.mainCoils, 'mainCoil', 0, 1.12, 0.72);
    this._makeAnchor(this.startCoils, 'startCoil', 1.12, 0.15, 0.65);
    this._makeAnchor(this.capAssembly, 'capacitor', 0, 0.28, 0);
    this._makeAnchor(this.switchAssembly, 'centrifugalSwitch', -0.45, -0.15, -0.05);

    // 3. SHADED-POLE SALIENT STATOR (Upgraded with slotted curved pole tips!)
    this.shadedGroup = new THREE.Group();
    this.root.add(this.shadedGroup);

    const sideYokeLeft = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.32, 1.44), this.mats.core)
    );
    sideYokeLeft.position.set(-1.68, 0, 0);
    const sideYokeRight = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.32, 1.44), this.mats.core)
    );
    sideYokeRight.position.set(1.68, 0, 0);
    const topBar = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.4, 1.44), this.mats.core)
    );
    topBar.position.set(0, 1.68, 0);
    const botBar = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.4, 1.44), this.mats.core)
    );
    botBar.position.set(0, -1.68, 0);

    // Mounting feet on shaded pole base
    const shadedFoot = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.12, 1.64), this.mats.base)
    );
    shadedFoot.position.set(0, -1.94, 0);

    // Salient pole necks + unshaded & shaded split pole shoes
    const topNeck = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 1.28), this.mats.core)
    );
    topNeck.position.set(0, 1.28, 0);
    const botNeck = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 1.28), this.mats.core)
    );
    botNeck.position.set(0, -1.28, 0);

    // Split pole shoes (gap/slot for copper shading ring!)
    const topShoeOpen = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 1.32), this.mats.core)
    );
    topShoeOpen.position.set(-0.28, 0.96, 0);
    const topShoeShaded = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.32), this.mats.core)
    );
    topShoeShaded.position.set(0.4, 0.96, 0);

    const botShoeOpen = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 1.32), this.mats.core)
    );
    botShoeOpen.position.set(0.28, -0.96, 0);
    const botShoeShaded = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.32), this.mats.core)
    );
    botShoeShaded.position.set(-0.4, -0.96, 0);

    // Excitation coils around salient pole necks
    const shadedCoilTop = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 1.44), this.mats.mainCoil),
      this.lineMats.ink
    );
    shadedCoilTop.position.set(0, 1.32, 0);
    const shadedCoilBot = this._withEdges(
      new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.34, 1.44), this.mats.mainCoil),
      this.lineMats.ink
    );
    shadedCoilBot.position.set(0, -1.32, 0);

    // Authentic closed-loop 3D copper shading rings seated in the pole slots
    const makeRingLoop = () => {
      const grp = new THREE.Group();
      const front = this._withEdges(
        new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.1), this.mats.redAccent),
        this.lineMats.red
      );
      front.position.z = 0.72;
      const back = front.clone();
      back.position.z = -0.72;
      const leftLeg = this._withEdges(
        new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.52), this.mats.redAccent),
        this.lineMats.red
      );
      leftLeg.position.x = -0.24;
      const rightLeg = leftLeg.clone();
      rightLeg.position.x = 0.24;
      grp.add(front, back, leftLeg, rightLeg);
      return grp;
    };

    const topCopperRing = makeRingLoop();
    topCopperRing.position.set(0.38, 0.96, 0);
    const botCopperRing = makeRingLoop();
    botCopperRing.position.set(-0.38, -0.96, 0);

    this.shadedCutawayParts = [sideYokeLeft, sideYokeRight];
    this.shadedGroup.add(
      sideYokeLeft,
      sideYokeRight,
      topBar,
      botBar,
      shadedFoot,
      topNeck,
      botNeck,
      topShoeOpen,
      topShoeShaded,
      botShoeOpen,
      botShoeShaded,
      shadedCoilTop,
      shadedCoilBot,
      topCopperRing,
      botCopperRing
    );

    // Sweeping flux arrows across top & bottom pole faces
    this.shadedArrows = {
      topOpen: this._makeArrow(this.mats.inkAccent, 0.65, 0.042, 0.105, 0.2),
      topRing: this._makeArrow(this.mats.redAccent, 0.65, 0.042, 0.105, 0.2),
      botOpen: this._makeArrow(this.mats.inkAccent, 0.65, 0.042, 0.105, 0.2),
      botRing: this._makeArrow(this.mats.redAccent, 0.65, 0.042, 0.105, 0.2)
    };
    this.shadedArrows.topOpen.position.set(-0.34, 0.92, 0.88);
    this.shadedArrows.topRing.position.set(0.38, 0.92, 0.88);
    this.shadedArrows.botOpen.position.set(0.34, -0.92, 0.88);
    this.shadedArrows.botRing.position.set(-0.38, -0.92, 0.88);
    this.shadedGroup.add(
      this.shadedArrows.topOpen,
      this.shadedArrows.topRing,
      this.shadedArrows.botOpen,
      this.shadedArrows.botRing
    );

    this._makeAnchor(this.shadedGroup, 'salientCoil', -0.45, 1.32, 0.72);
    this._makeAnchor(this.shadedGroup, 'copperRing', 0.56, 0.96, 0.74);
    this._makeAnchor(this.shadedGroup, 'sweepingFlux', -0.35, 0.58, 0.88);

    // 4. 3D MAGNETIC FIELD VECTORS (Air-Gap / Front Plane)
    this.fieldGroup = new THREE.Group();
    this.fieldGroup.position.z = 1.34;
    this.root.add(this.fieldGroup);

    this.pulseArrow = this._makeArrow(this.mats.inkAccent, 1.0, 0.05, 0.12, 0.26);
    this.fieldGroup.add(this.pulseArrow);

    this.fwdArrow = this._makeArrow(this.mats.inkAccent, 0.75, 0.038, 0.1, 0.2);
    this.bwdArrow = this._makeArrow(this.mats.redAccent, 0.75, 0.038, 0.1, 0.2);
    this.fieldGroup.add(this.fwdArrow, this.bwdArrow);

    this.rotFieldArrow = this._makeArrow(this.mats.redAccent, 0.98, 0.048, 0.12, 0.25);
    this.fieldGroup.add(this.rotFieldArrow);

    this.locusRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.02, 8, 48),
      this.mats.hlAccent
    );
    this.fieldGroup.add(this.locusRing);

    this._makeAnchor(this.fieldGroup, 'airGapField', -0.58, 0.58, 0.08);
  }

  setMode(mode) {
    this.mode = mode;
    const isShaded = mode === 'shaded';
    const isProblem = mode === 'problem';
    const isCap = mode === 'capacitor';

    this.distGroup.visible = !isShaded;
    this.shadedGroup.visible = isShaded;

    this.startCoils.visible = !isProblem && !isShaded;
    this.switchAssembly.visible = !isProblem && !isShaded;
    this.capAssembly.visible = isCap;

    this.pulseArrow.visible = isProblem;
    this.fwdArrow.visible = isProblem;
    this.bwdArrow.visible = isProblem;
    this.rotFieldArrow.visible = mode === 'split' || mode === 'capacitor';
    this.locusRing.visible = mode === 'split' || mode === 'capacitor';

    if (mode === 'split') {
      this.locusRing.scale.set(0.55, 1.0, 1);
    } else if (mode === 'capacitor') {
      this.locusRing.scale.set(0.98, 1.0, 1);
    }
  }

  setCutaway(enabled) {
    this.cutaway = enabled;
  }

  setCameraView(view) {
    const targets = {
      iso: new THREE.Vector3(5.9, 3.7, 6.4),
      front: new THREE.Vector3(0.0, 0.2, 7.0),
      top: new THREE.Vector3(0.0, 7.0, 1.8)
    };
    const dest = targets[view] || targets.iso;
    this.camAnim = {
      start: this.camera.position.clone(),
      end: dest,
      t: 0
    };
  }

  resize() {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  getProjectedAnnotations(simState) {
    const w = this.canvas.clientWidth;
    const h = this.canvas.clientHeight;
    if (!w || !h) return [];

    // Per-mode callout definitions with clean radial label offsets (px)
    const specs = {
      problem: [
        { key: 'statorCore', title: 'Stator core', sub: 'laminated frame', ox: -115, oy: -52, isKey: false },
        { key: 'mainCoil', title: 'Main winding', sub: 'single 1-phase coil', ox: 112, oy: -58, isKey: false },
        { key: 'rotor', title: 'Squirrel-cage rotor', sub: 'copper bars & rings', ox: 108, oy: 66, isKey: false },
        {
          key: 'airGapField',
          title: simState.running ? 'Φf + Φb fields' : 'Air-gap field',
          sub: simState.running && !simState.pushed ? 'equal & opposite = 0' : 'pulsing axis',
          ox: -125,
          oy: 48,
          isKey: true
        }
      ],
      split: [
        { key: 'mainCoil', title: 'Main winding', sub: 'thick low-R wire', ox: -108, oy: -62, isKey: false },
        { key: 'startCoil', title: 'Start winding', sub: 'thin high-R (~30° lead)', ox: 122, oy: -18, isKey: true },
        {
          key: 'centrifugalSwitch',
          title: 'Centrifugal switch',
          sub: simState.switchOpen ? 'open (cut out at 75%)' : 'closed during start',
          ox: -138,
          oy: 34,
          isKey: simState.switchOpen
        },
        { key: 'rotor', title: 'Squirrel-cage rotor', sub: 'skewed copper bars', ox: 104, oy: 72, isKey: false }
      ],
      capacitor: [
        { key: 'capacitor', title: 'Start capacitor', sub: 'pushes lead to ~90°', ox: 118, oy: -18, isKey: true },
        { key: 'mainCoil', title: 'Main winding', sub: '0° / 180° poles', ox: -112, oy: -58, isKey: false },
        { key: 'startCoil', title: 'Start winding', sub: '90° shifted poles', ox: 124, oy: 26, isKey: false },
        {
          key: 'centrifugalSwitch',
          title: 'Centrifugal switch',
          sub: simState.switchOpen ? 'open (cap disconnected)' : 'closed at start',
          ox: -142,
          oy: 36,
          isKey: simState.switchOpen
        },
        { key: 'rotor', title: 'Squirrel-cage rotor', sub: '3–4× start push', ox: 102, oy: 74, isKey: false }
      ],
      shaded: [
        { key: 'salientCoil', title: 'Salient pole coil', sub: 'single excitation', ox: -118, oy: -48, isKey: false },
        { key: 'copperRing', title: 'Copper shading ring', sub: 'delays shaded flux', ox: 124, oy: -28, isKey: true },
        { key: 'sweepingFlux', title: 'Sweeping pole flux', sub: 'open -> ringed side', ox: -130, oy: 42, isKey: false },
        { key: 'rotor', title: 'Squirrel-cage rotor', sub: 'gentle start (≤0.5×)', ox: 112, oy: 66, isKey: false }
      ]
    };

    const items = specs[this.mode] || [];
    const vec = new THREE.Vector3();

    return items.map((item) => {
      const anchor = this.anchors[item.key];
      if (!anchor) return null;
      anchor.getWorldPosition(vec);
      vec.project(this.camera);

      // Behind camera check
      if (vec.z > 1) return null;

      const ax = (vec.x * 0.5 + 0.5) * w;
      const ay = (-vec.y * 0.5 + 0.5) * h;

      // Keep label pills safely inside canvas bounds (avoiding top-left HUD)
      const lx = Math.max(78, Math.min(w - 78, ax + item.ox));
      const ly = Math.max(74, Math.min(h - 46, ay + item.oy));

      return {
        ...item,
        ax,
        ay,
        lx,
        ly
      };
    }).filter(Boolean);
  }

  update(simState, dt) {
    const targetCut = this.cutaway ? 1 : 0;
    this.cutawayBlend += (targetCut - this.cutawayBlend) * Math.min(1, dt * 8);

    this.statorTopHalf.position.y = this.cutawayBlend * 0.65;
    this.statorBottomHalf.position.y = -this.cutawayBlend * 0.65;
    this.shadedCutawayParts[0].position.x = -1.68 - this.cutawayBlend * 0.55;
    this.shadedCutawayParts[1].position.x = 1.68 + this.cutawayBlend * 0.55;

    if (this.camAnim) {
      this.camAnim.t += dt * 3.2;
      const k = Math.min(1, this.camAnim.t);
      const ease = 1 - Math.pow(1 - k, 3);
      this.camera.position.lerpVectors(this.camAnim.start, this.camAnim.end, ease);
      this.controls.target.set(0, 0, 0);
      if (k >= 1) this.camAnim = null;
    }

    const { running, speedNorm, elecPhase, switchOpen, humJitter } = simState;

    if (running && speedNorm > 0.005) {
      this.rotorSpinGroup.rotation.z -= speedNorm * dt * 11.5;
    } else if (running && this.mode === 'problem' && !simState.pushed) {
      this.rotorSpinGroup.rotation.z = humJitter;
    } else if (!running) {
      this.rotorSpinGroup.rotation.z *= 0.92;
    }

    // Centrifugal switch animation
    const swFactor = switchOpen ? 1 : 0;
    const flyDist = 0.24 + swFactor * 0.19;
    this.flyweightTop.position.y = flyDist;
    this.flyweightBot.position.y = -flyDist;
    this.switchArm.rotation.z = -swFactor * 0.45;
    this.switchAssembly.rotation.z = this.rotorSpinGroup.rotation.z * 0.4;

    // Winding glow + 3D current flow beads
    const mainGlow = running ? 0.18 + 0.25 * Math.abs(Math.sin(elecPhase)) : 0.0;
    const startActive = running && !switchOpen && (this.mode === 'split' || this.mode === 'capacitor');
    const alphaRad = (simState.alphaDeg * Math.PI) / 180;
    const startGlow = startActive ? 0.22 + 0.35 * Math.abs(Math.sin(elecPhase + alphaRad)) : 0.0;

    this.mats.mainCoil.emissive.setHex(PALETTE.coilMain);
    this.mats.mainCoil.emissiveIntensity = mainGlow;
    this.mats.startCoil.emissive.setHex(PALETTE.red);
    this.mats.startCoil.emissiveIntensity = startGlow;

    this.mainFlowBeads.forEach((b) => {
      b.mesh.visible = running && this.mode !== 'shaded';
      if (b.mesh.visible) {
        const t = elecPhase * 1.4 + b.offset;
        b.mesh.position.set(Math.cos(t) * 0.42, 1.1, Math.sin(t) * 0.62);
      }
    });

    this.startFlowBeads.forEach((b) => {
      b.mesh.visible = startActive;
      if (b.mesh.visible) {
        const t = elecPhase * 1.4 + alphaRad + b.offset;
        b.mesh.position.set(1.1, Math.cos(t) * 0.37, Math.sin(t) * 0.54);
      }
    });

    // Air-gap 3D field vectors
    if (this.mode === 'problem') {
      const s = running ? Math.sin(elecPhase) : 0.001;
      this.pulseArrow.visible = running;
      this.fwdArrow.visible = running;
      this.bwdArrow.visible = running;

      const scaleY = Math.max(0.15, Math.abs(s));
      this.pulseArrow.scale.set(1, scaleY, 1);
      this.pulseArrow.rotation.z = s >= 0 ? 0 : Math.PI;

      this.fwdArrow.rotation.z = -elecPhase;
      this.bwdArrow.rotation.z = elecPhase;
    } else if (this.mode === 'split' || this.mode === 'capacitor') {
      this.rotFieldArrow.visible = running;
      if (running) {
        const rx = switchOpen ? 0.35 : this.mode === 'capacitor' ? 0.98 : 0.55;
        const ry = 1.0;
        const fx = rx * Math.cos(elecPhase);
        const fy = ry * Math.sin(elecPhase);
        const mag = Math.hypot(fx, fy);
        const ang = Math.atan2(fy, fx) - Math.PI / 2;
        this.rotFieldArrow.rotation.z = ang;
        this.rotFieldArrow.scale.set(1, Math.max(0.25, mag), 1);
        this.locusRing.scale.set(rx, 1.0, 1);
      }
    } else if (this.mode === 'shaded') {
      const openVal = running ? Math.sin(elecPhase) : 0;
      const ringVal = running ? Math.sin(elecPhase - 0.95) : 0;

      const applyPoleArrow = (arrow, val, baseFlip = 0) => {
        arrow.visible = running;
        arrow.scale.set(1, Math.max(0.18, Math.abs(val)), 1);
        arrow.rotation.z = (val >= 0 ? 0 : Math.PI) + baseFlip;
      };

      applyPoleArrow(this.shadedArrows.topOpen, openVal, Math.PI);
      applyPoleArrow(this.shadedArrows.topRing, ringVal, Math.PI);
      applyPoleArrow(this.shadedArrows.botOpen, openVal, Math.PI);
      applyPoleArrow(this.shadedArrows.botRing, ringVal, Math.PI);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}
