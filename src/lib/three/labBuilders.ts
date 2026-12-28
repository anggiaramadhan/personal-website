import * as THREE from 'three';

export const POTION_COLORS_3D = [
  { name: 'Emerald Tonic', hex: 0x62d69a, emissive: 0x1a7446 },
  { name: 'Amber Elixir', hex: 0xf4b94c, emissive: 0x99580c },
  { name: 'Rose Brew', hex: 0xf4889a, emissive: 0x94263b },
  { name: 'Cobalt Fizz', hex: 0x72bff2, emissive: 0x1b5c94 },
];

const INK_HEX = 0x261c17;

/* -------------------------------------------------------------------------- */
/* 2D Cel-Shading Toon Ramp & Cartoon Ink Outline Helpers                     */
/* -------------------------------------------------------------------------- */

let cachedToonRamp: THREE.DataTexture | null = null;

function getToonRamp(): THREE.DataTexture {
  if (cachedToonRamp) return cachedToonRamp;
  // Crisp 3-band 2D anime/cartoon cel-shading ramp
  const colors = new Uint8Array([
    145, 145, 145, 255, // shadow band
    218, 218, 218, 255, // midtone band
    255, 255, 255, 255, // lit band
  ]);
  const tex = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  cachedToonRamp = tex;
  return tex;
}

const outlineMat = new THREE.MeshBasicMaterial({
  color: INK_HEX,
  side: THREE.BackSide,
});

const edgeLineMat = new THREE.LineBasicMaterial({
  color: INK_HEX,
  transparent: true,
  opacity: 0.9,
});

function toonMat(
  color: number,
  extra?: Partial<THREE.MeshToonMaterialParameters>
): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: getToonRamp(),
    ...extra,
  });
}

/**
 * Adds a crisp 2D cartoon ink outline around rounded shapes using a BackSide hull.
 */
function addInkHull(mesh: THREE.Mesh, thickness = 1.075): THREE.Mesh {
  const hull = new THREE.Mesh(mesh.geometry, outlineMat);
  hull.scale.setScalar(thickness);
  hull.userData.isOutline = true;
  mesh.add(hull);
  return mesh;
}

/**
 * Adds crisp hand-inked outer edge lines around boxy shapes (desk, books, shelves, walls).
 */
function addInkEdges(mesh: THREE.Mesh, thresholdAngle = 22): THREE.Mesh {
  const edges = new THREE.EdgesGeometry(mesh.geometry, thresholdAngle);
  const line = new THREE.LineSegments(edges, edgeLineMat);
  line.scale.setScalar(1.003);
  line.userData.isOutline = true;
  mesh.add(line);
  return mesh;
}

export function tagInteractive(obj: THREE.Object3D, id: string) {
  obj.userData.interactiveId = id;
  obj.traverse((child) => {
    child.userData.interactiveId = id;
  });
}

/* -------------------------------------------------------------------------- */
/* Hand-Drawn 2D Style Procedural Canvas Textures                             */
/* -------------------------------------------------------------------------- */

function makeCartoonWoodTexture(base: string, line: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 256);

  // Hand-drawn wood plank seams & gentle cartoon grain arcs
  const planks = 4;
  const ph = 256 / planks;
  ctx.strokeStyle = line;
  ctx.lineCap = 'round';

  for (let i = 0; i < planks; i++) {
    const y = i * ph;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,244,214,0.06)' : 'rgba(38,28,23,0.05)';
    ctx.fillRect(0, y, 512, ph);

    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    // Cute hand-drawn wood grain squiggles
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(28 + i * 24, y + 22);
    ctx.quadraticCurveTo(140, y + 14, 240, y + 26);
    ctx.moveTo(290, y + 42);
    ctx.quadraticCurveTo(390, y + 50, 485, y + 36);
    ctx.stroke();
  }

  // Little cartoon wood knot
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(175, 96, 18, 8, 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(380, 162, 15, 7, -0.06, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeFloorPlankTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#c59d70';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(42, 28, 20, 0.35)';
  ctx.lineWidth = 3;
  const rows = 8;
  const rh = 512 / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    ctx.fillStyle = r % 2 === 0 ? 'rgba(255,245,220,0.06)' : 'rgba(42,28,20,0.05)';
    ctx.fillRect(0, y, 512, rh);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();

    // Staggered vertical plank joints
    const jx = ((r * 173 + 90) % 420) + 45;
    ctx.beginPath();
    ctx.moveTo(jx, y);
    ctx.lineTo(jx, y + rh);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeChalkboardTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#335244';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = 'rgba(255, 250, 232, 0.92)';
  ctx.font = 'bold 56px "Fredoka", sans-serif';
  ctx.fillText('E = mc²', 44, 118);

  ctx.strokeStyle = 'rgba(255, 250, 232, 0.55)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(44, 145);
  ctx.quadraticCurveTo(145, 134, 240, 148);
  ctx.stroke();

  // Cute chalk atom sketch
  ctx.save();
  ctx.translate(382, 138);
  ctx.strokeStyle = 'rgba(255, 250, 232, 0.85)';
  ctx.lineWidth = 4.5;
  for (const ang of [-0.55, 0.55, 1.57]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, 56, 22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#fde68a';
  ctx.font = '600 34px "Fredoka", sans-serif';
  ctx.fillText('★ old lab notes!', 46, 250);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeVintageWallTexture(isNight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = isNight ? '#352b29' : '#f4e7cd';
  ctx.fillRect(0, 0, 512, 512);

  // Soft storybook wallpaper stripes
  ctx.fillStyle = isNight ? 'rgba(255, 228, 175, 0.04)' : 'rgba(130, 94, 58, 0.07)';
  for (let x = 0; x < 512; x += 52) {
    ctx.fillRect(x, 0, 18, 512);
  }

  // Hand-drawn subtle aged plaster cracks / marks
  ctx.strokeStyle = isNight ? 'rgba(15, 10, 8, 0.25)' : 'rgba(90, 62, 40, 0.14)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(80, 90);
  ctx.lineTo(95, 112);
  ctx.lineTo(88, 136);
  ctx.moveTo(390, 210);
  ctx.lineTo(405, 226);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeDustSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(32, 32, 16, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* -------------------------------------------------------------------------- */
/* 1. Cozy Isometric Old Lab Corner Room + Antique Wooden Desk (y_top = 0.0)  */
/* -------------------------------------------------------------------------- */

export interface OldDioramaRefs {
  group: THREE.Group;
  wallMat: THREE.MeshToonMaterial;
  dayWallTex: THREE.CanvasTexture;
  nightWallTex: THREE.CanvasTexture;
  windowSkyMat: THREE.MeshBasicMaterial;
  daySkyTex: THREE.CanvasTexture;
  nightSkyTex: THREE.CanvasTexture;
  chalkboard: THREE.Group;
  sproutGroup: THREE.Group;
  telescopeGroup: THREE.Group;
  telescopeTubePivot: THREE.Group;
  telescopeStars: THREE.Group;
}

function makeWindowSkyTexture(isNight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  if (isNight) {
    // Cozy cartoon starry twilight night sky
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#16203d');
    grad.addColorStop(1, '#2a3c6b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Cute glowing cartoon crescent moon placed right inside the open window sightline!
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(195, 285, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#202e54';
    ctx.beginPath();
    ctx.arc(214, 274, 38, 0, Math.PI * 2);
    ctx.fill();

    // Twinkling cartoon stars
    ctx.fillStyle = '#fff9d2';
    [
      [130, 130, 9],
      [215, 220, 7],
      [155, 310, 8],
      [380, 290, 6],
      [270, 110, 6],
      [95, 235, 5],
      [310, 360, 7],
    ].forEach(([sx, sy, sr]) => {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Warm sunlit cartoon daytime sky with fluffy clouds
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0, '#84ccf2');
    grad.addColorStop(1, '#dff4ff');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Warm afternoon sun peeking upper-right
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(350, 145, 52, 0, Math.PI * 2);
    ctx.fill();

    // Cute fluffy cartoon clouds
    ctx.fillStyle = '#fffef9';
    [
      [165, 250, 44],
      [210, 238, 52],
      [258, 252, 40],
      [198, 272, 38],
      [330, 340, 36],
      [370, 332, 42],
      [408, 344, 32],
    ].forEach(([cx, cy, cr]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, cr, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createOldLabDiorama(): OldDioramaRefs {
  const group = new THREE.Group();

  const dayWallTex = makeVintageWallTexture(false);
  const nightWallTex = makeVintageWallTexture(true);
  const wallMat = toonMat(0xffffff, { map: dayWallTex });

  // Cozy Cutaway Isometric Wooden Plank Floor (floor surface at y = -1.35)
  const floorMat = toonMat(0xffffff, { map: makeFloorPlankTexture() });
  const floor = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.24, 6.8), floorMat));
  floor.position.set(0.3, -1.47, 0.65);
  floor.receiveShadow = true;
  group.add(floor);

  // Cute Woven Round Rug under the Scientist's Stool!
  const rug = addInkHull(
    new THREE.Mesh(
      new THREE.CylinderGeometry(1.18, 1.2, 0.04, 28),
      toonMat(0xc96b59)
    ),
    1.03
  );
  rug.position.set(0.65, -1.34, 1.92);
  rug.receiveShadow = true;
  group.add(rug);

  const rugInner = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.84, 0.045, 24),
    toonMat(0xe8c488)
  );
  rugInner.position.set(0.65, -1.34, 1.92);
  rugInner.receiveShadow = true;
  group.add(rugInner);

  // Back-Left Wall (z = -2.45, facing +Z toward camera)
  const wallBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(8.6, 5.4, 0.22), wallMat));
  wallBack.position.set(0.3, 1.35, -2.65);
  wallBack.receiveShadow = true;
  group.add(wallBack);

  // Back-Right Wall (x = +4.5) built as 4 clean segments around a REAL OPEN WINDOW CUTOUT!
  // Window opening spans z ∈ [-0.55, +1.05] (width 1.6) and y ∈ [0.68, 2.32] (height 1.64)
  const wallRightBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.4, 2.2), wallMat));
  wallRightBack.position.set(4.5, 1.35, -1.65);
  wallRightBack.receiveShadow = true;
  group.add(wallRightBack);

  const wallRightFront = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.4, 3.0), wallMat));
  wallRightFront.position.set(4.5, 1.35, 2.55);
  wallRightFront.receiveShadow = true;
  group.add(wallRightFront);

  const wallRightSill = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.03, 1.6), wallMat));
  wallRightSill.position.set(4.5, -0.335, 0.25);
  wallRightSill.receiveShadow = true;
  group.add(wallRightSill);

  const wallRightTop = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.73, 1.6), wallMat));
  wallRightTop.position.set(4.5, 3.185, 0.25);
  wallRightTop.receiveShadow = true;
  group.add(wallRightTop);

  // Dark Antique Wood Wainscoting Trim along both corner walls
  const wainscotMat = toonMat(0x6d472c);
  const wBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.6, 0.08), wainscotMat));
  wBack.position.set(0.3, -0.55, -2.5);
  wBack.receiveShadow = true;
  group.add(wBack);

  const wRight = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 6.6), wainscotMat));
  wRight.position.set(4.35, -0.55, 0.65);
  wRight.receiveShadow = true;
  group.add(wRight);

  // Real OPEN Wooden Casement Window with Outdoor Sky Backdrop + Two Swung-Open Sashes!
  const windowGroup = new THREE.Group();
  const winFrameMat = toonMat(0x7d5133);
  const daySkyTex = makeWindowSkyTexture(false);
  const nightSkyTex = makeWindowSkyTexture(true);
  const windowSkyMat = new THREE.MeshBasicMaterial({ map: daySkyTex });

  // Sky backdrop set back outside the open wall so the telescope pokes out into open air!
  const skyBackdrop = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.5), windowSkyMat);
  skyBackdrop.rotation.y = -Math.PI / 2;
  skyBackdrop.position.set(5.35, 1.55, 0.25);
  windowGroup.add(skyBackdrop);

  // Deep Wooden Outer Frame & Protruding Window Sill
  const frameTop = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.14, 1.84), winFrameMat));
  frameTop.position.set(4.48, 2.36, 0.25);
  const frameBot = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.98), winFrameMat));
  frameBot.position.set(4.42, 0.64, 0.25);
  frameBot.receiveShadow = true;
  const frameL = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.76, 0.14), winFrameMat));
  frameL.position.set(4.48, 1.5, -0.6);
  const frameR = frameL.clone();
  frameR.position.z = 1.1;
  windowGroup.add(frameTop, frameBot, frameL, frameR);

  // Helper to build a cute hinged wooden casement window sash with translucent glass pane
  const sashGlassMat = new THREE.MeshBasicMaterial({
    color: 0xdff5ff,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });

  const makeCasementSash = (dirZ: number) => {
    const hinge = new THREE.Group();
    const w = 0.78;
    const h = 1.56;
    const cz = dirZ * (w * 0.5);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, h - 0.1), sashGlassMat);
    glass.rotation.y = -Math.PI / 2;
    glass.position.set(0, 0, cz);
    hinge.add(glass);

    // 4 frame rails + center horizontal mullion bar
    const topBar = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, w), winFrameMat));
    topBar.position.set(0, h * 0.5 - 0.04, cz);
    const botBar = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, w), winFrameMat));
    botBar.position.set(0, -h * 0.5 + 0.04, cz);
    const midBar = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, w - 0.08), winFrameMat));
    midBar.position.set(0, 0, cz);
    const side1 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.08), winFrameMat));
    side1.position.set(0, 0, dirZ * 0.04);
    const side2 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.08), winFrameMat));
    side2.position.set(0, 0, dirZ * (w - 0.04));
    hinge.add(topBar, botBar, midBar, side1, side2);
    return hinge;
  };

  // Back casement sash swung WIDE OPEN outward into the sky!
  const backSash = makeCasementSash(1);
  backSash.position.set(4.58, 1.5, -0.53);
  backSash.rotation.y = 1.15; // swung outward (+X)
  windowGroup.add(backSash);

  // Front casement sash swung WIDE OPEN inward against the front wall!
  const frontSash = makeCasementSash(-1);
  frontSash.position.set(4.36, 1.5, 1.03);
  frontSash.rotation.y = -2.28; // swung open cleanly inward along +Z wall!
  windowGroup.add(frontSash);

  group.add(windowGroup);

  /* ---- Old Weathered Wooden Laboratory Desk (Top surface flush at y = 0.0!) ---- */
  const deskGroup = new THREE.Group();
  const woodTopMat = toonMat(0xffffff, {
    map: makeCartoonWoodTexture('#b07447', 'rgba(44, 28, 18, 0.55)'),
  });
  const woodBodyMat = toonMat(0x885432);
  const drawerMat = toonMat(0x9a623c);
  const brassMat = toonMat(0xe5b852);

  // Wide diagonal desk tabletop (width 5.4 along X, depth 2.3 along Z, y: -0.22..0.0)
  const tabletop = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.22, 2.35), woodTopMat));
  tabletop.position.set(-0.2, -0.11, -0.25);
  tabletop.castShadow = true;
  tabletop.receiveShadow = true;
  deskGroup.add(tabletop);

  // Four Sturdy Chunky Antique Wooden Desk Legs (reaching floor at y = -1.35)
  const legGeo = new THREE.BoxGeometry(0.26, 1.16, 0.26);
  const legCoords: [number, number][] = [
    [-2.72, -1.2],
    [2.32, -1.2],
    [-2.72, 0.7],
    [2.32, 0.7],
  ];
  for (const [lx, lz] of legCoords) {
    const leg = addInkEdges(new THREE.Mesh(legGeo, woodBodyMat));
    leg.position.set(lx, -0.78, lz);
    leg.castShadow = true;
    leg.receiveShadow = true;
    deskGroup.add(leg);
  }

  // Left Pedestal Cabinet with Two Old Drawers & Brass Knobs (under left end of desk)
  const leftCabinet = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 2.05), woodBodyMat));
  leftCabinet.position.set(-2.02, -0.74, -0.25);
  leftCabinet.castShadow = true;
  leftCabinet.receiveShadow = true;
  deskGroup.add(leftCabinet);

  for (const dy of [-0.48, -0.96]) {
    const drw = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.36, 0.08), drawerMat));
    drw.position.set(-2.02, dy, 0.8);
    deskGroup.add(drw);

    const knob = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), brassMat), 1.25);
    knob.position.set(-2.02, dy, 0.88);
    deskGroup.add(knob);
  }

  // Front Desk Apron Bar (leaves legroom on the right where the Scientist sits!)
  const apron = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 0.14), woodBodyMat));
  apron.position.set(0.55, -0.34, 0.72);
  deskGroup.add(apron);

  // Brass corner studs on tabletop
  for (const [bx, bz] of [
    [-2.8, 0.78],
    [2.4, 0.78],
    [-2.8, -1.28],
    [2.4, -1.28],
  ]) {
    const stud = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.04, 12), brassMat), 1.18);
    stud.position.set(bx, 0.015, bz);
    deskGroup.add(stud);
  }

  group.add(deskGroup);

  /* ---- Dusty Chalkboard on Back-Left Wall ---- */
  const chalkboard = new THREE.Group();
  const boardFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.48, 0.12), winFrameMat));
  boardFrame.castShadow = true;
  chalkboard.add(boardFrame);

  const slate = new THREE.Mesh(
    new THREE.PlaneGeometry(2.08, 1.22),
    new THREE.MeshBasicMaterial({ map: makeChalkboardTexture() })
  );
  slate.position.z = 0.068;
  chalkboard.add(slate);

  const ledge = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.09, 0.18), winFrameMat));
  ledge.position.set(0, -0.74, 0.08);
  chalkboard.add(ledge);

  chalkboard.position.set(-1.55, 2.05, -2.47);
  chalkboard.rotation.z = 0.025;
  tagInteractive(chalkboard, 'chalkboard');
  group.add(chalkboard);

  /* ---- Antique Wooden Wall Shelf on Back Wall (Right of Chalkboard) ---- */
  const shelfGroup = new THREE.Group();
  const plank = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.13, 0.56), winFrameMat));
  plank.castShadow = true;
  plank.receiveShadow = true;
  shelfGroup.add(plank);

  for (const bx of [-0.68, 0.68]) {
    const br = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.36), wainscotMat));
    br.position.set(bx, -0.22, -0.06);
    shelfGroup.add(br);
  }

  // Cute Potted Sprout on Wall Shelf
  const sproutGroup = new THREE.Group();
  const potMat = toonMat(0xd47d4c);
  const pot = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 14), potMat), 1.12);
  pot.position.y = 0.14;
  pot.castShadow = true;
  sproutGroup.add(pot);

  const rim = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.07, 14), potMat), 1.12);
  rim.position.y = 0.28;
  sproutGroup.add(rim);

  const leafMat = toonMat(0x64cf92);
  const stem = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.22, 8), leafMat), 1.3);
  stem.position.y = 0.38;
  sproutGroup.add(stem);

  const leafL = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), leafMat), 1.15);
  leafL.scale.set(1.2, 0.55, 0.8);
  leafL.position.set(-0.1, 0.48, 0);
  leafL.rotation.z = 0.45;
  sproutGroup.add(leafL);

  const leafR = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), leafMat), 1.15);
  leafR.scale.set(1.2, 0.55, 0.8);
  leafR.position.set(0.1, 0.5, 0);
  leafR.rotation.z = -0.45;
  sproutGroup.add(leafR);

  sproutGroup.position.set(-0.62, 0.065, 0.04);
  tagInteractive(sproutGroup, 'sprout');
  shelfGroup.add(sproutGroup);

  // Cute Toon Apothecary Bottles & Hourglass on Shelf
  const b1 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 14), toonMat(0xe59c43)), 1.12);
  b1.position.set(0.02, 0.26, 0);
  const b2 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 14), toonMat(0x70bfb4)), 1.12);
  b2.position.set(0.42, 0.22, 0.04);
  const b3 = addInkHull(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.22), toonMat(0xc9645b)), 1.1);
  b3.position.set(0.76, 0.23, 0.02);
  shelfGroup.add(b1, b2, b3);

  shelfGroup.position.set(1.65, 1.85, -2.26);
  group.add(shelfGroup);

  /* ---- Little Vintage Brass Tripod Telescope Poking RIGHT THROUGH the Open Window! ---- */
  const telescopeGroup = new THREE.Group();
  // Tripod stands on the wooden floor right beside the open window sill!
  telescopeGroup.position.set(3.52, -1.35, 0.36);

  const tripodWoodMat = toonMat(0x7c4f2f);
  const darkCapMat = toonMat(0x2d3a36);
  const lensBlueMat = new THREE.MeshBasicMaterial({ color: 0x93d9f8 });

  // Tall sturdy 3-Legged Wooden Tripod lifting the brass yoke cleanly above the window sill!
  const hubY = 2.02;
  for (let i = 0; i < 3; i++) {
    const ang = (i * Math.PI * 2) / 3 + 0.55;
    const leg = addInkHull(
      new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.028, 2.16, 8), tripodWoodMat),
      1.2
    );
    leg.position.set(Math.cos(ang) * 0.28, hubY * 0.49, Math.sin(ang) * 0.28);
    leg.rotation.z = Math.cos(ang) * 0.26;
    leg.rotation.x = -Math.sin(ang) * 0.26;
    leg.castShadow = true;
    telescopeGroup.add(leg);

    const foot = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), brassMat), 1.2);
    foot.position.set(Math.cos(ang) * 0.52, 0.04, Math.sin(ang) * 0.52);
    telescopeGroup.add(foot);
  }

  // Brass Tripod Collar & Mount Yoke
  const tripodHub = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.14, 14), brassMat),
    1.12
  );
  tripodHub.position.y = hubY;
  tripodHub.castShadow = true;
  telescopeGroup.add(tripodHub);

  const mountStem = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.22, 10), brassMat),
    1.18
  );
  mountStem.position.y = hubY + 0.16;
  telescopeGroup.add(mountStem);

  // Articulated Brass Telescope Optical Barrel poking straight OUT THROUGH the open window!
  // World pivot: (3.52, 0.93, 0.36) -> aims through open window cutout (x = 4.5, y = 1.48, z = 0.22) into the open sky!
  const telescopeTubePivot = new THREE.Group();
  telescopeTubePivot.position.set(0, hubY + 0.28, 0);

  const dirToSky = new THREE.Vector3(4.9 - 3.52, 1.65 - 0.93, 0.18 - 0.36).normalize();
  const barrelWrapper = new THREE.Group();
  barrelWrapper.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dirToSky);
  telescopeTubePivot.add(barrelWrapper);

  // Main long tapered brass tube extending cleanly out past the open window frame!
  const mainBarrel = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.095, 1.25, 16), brassMat),
    1.08
  );
  mainBarrel.rotation.x = Math.PI / 2;
  mainBarrel.position.z = 0.28;
  mainBarrel.castShadow = true;
  barrelWrapper.add(mainBarrel);

  // Dark Vintage Enamel Grip Band around mid-barrel
  const gripBand = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.126, 0.116, 0.26, 16), darkCapMat),
    1.08
  );
  gripBand.rotation.x = Math.PI / 2;
  gripBand.position.z = 0.12;
  barrelWrapper.add(gripBand);

  // Front Lens Hood poking OUTSIDE the open window into the sky!
  const lensHood = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.148, 0.26, 16), darkCapMat),
    1.08
  );
  lensHood.rotation.x = Math.PI / 2;
  lensHood.position.z = 0.98;
  lensHood.castShadow = true;
  barrelWrapper.add(lensHood);

  const frontLens = new THREE.Mesh(new THREE.CircleGeometry(0.15, 16), lensBlueMat);
  frontLens.position.z = 1.115;
  barrelWrapper.add(frontLens);

  // Rear Eyepiece Tube clearly inside the room!
  const eyepieceTube = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.3, 12), brassMat),
    1.14
  );
  eyepieceTube.rotation.x = Math.PI / 2;
  eyepieceTube.position.z = -0.44;
  barrelWrapper.add(eyepieceTube);

  const eyeCup = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.08, 12), darkCapMat),
    1.15
  );
  eyeCup.rotation.x = Math.PI / 2;
  eyeCup.position.z = -0.6;
  barrelWrapper.add(eyeCup);

  // Cute Tiny Finder-Scope perched on top of the main barrel
  const finderTube = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 0.36, 10), brassMat),
    1.2
  );
  finderTube.rotation.x = Math.PI / 2;
  finderTube.position.set(0, 0.18, 0.22);
  barrelWrapper.add(finderTube);

  // Cute Floating Twinkling Stars right outside the open window near the front lens!
  const telescopeStars = new THREE.Group();
  telescopeStars.position.set(0, 0.08, 1.32);
  const starGold = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  const starSky = new THREE.MeshBasicMaterial({ color: 0x93d9f8 });
  [
    [-0.14, 0.14, 0.0, 0.055, starGold],
    [0.16, 0.04, 0.06, 0.048, starSky],
    [0.02, -0.14, 0.04, 0.042, starGold],
  ].forEach(([sx, sy, sz, r, mat]) => {
    const st = addInkHull(
      new THREE.Mesh(new THREE.OctahedronGeometry(r as number, 0), mat as THREE.Material),
      1.26
    );
    st.position.set(sx as number, sy as number, sz as number);
    telescopeStars.add(st);
  });
  barrelWrapper.add(telescopeStars);

  telescopeGroup.add(telescopeTubePivot);
  tagInteractive(telescopeGroup, 'telescope');
  group.add(telescopeGroup);

  return {
    group,
    wallMat,
    dayWallTex,
    nightWallTex,
    windowSkyMat,
    daySkyTex,
    nightSkyTex,
    chalkboard,
    sproutGroup,
    telescopeGroup,
    telescopeTubePivot,
    telescopeStars,
  };
}

/* -------------------------------------------------------------------------- */
/* 2. Swinging 2D-Toon Vintage Green-Enamel Hanging Lab Lamp                  */
/* -------------------------------------------------------------------------- */

export interface VintageLampRefs {
  pivot: THREE.Group;
  bulbMat: THREE.MeshBasicMaterial;
  beamMesh: THREE.Mesh;
  spotLight: THREE.SpotLight;
  spotTarget: THREE.Object3D;
}

export function createVintageLamp3D(): VintageLampRefs {
  const pivot = new THREE.Group();
  // Hangs cleanly above the center of the diagonal desk without blocking the wall shelf!
  pivot.position.set(-0.2, 5.15, -0.05);

  const cordMat = toonMat(0x2d221c);
  const brassMat = toonMat(0xe5b852);
  const enamelMat = toonMat(0x459a7b, {
    emissive: 0x163d2e,
    emissiveIntensity: 0.55,
    side: THREE.DoubleSide,
  });

  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.25, 10), cordMat);
  cord.position.y = -0.625;
  pivot.add(cord);

  const cap = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.22, 16), brassMat), 1.12);
  cap.position.y = -1.26;
  pivot.add(cap);

  // Bottom-to-top Lathe points so normals face outward and catch bright green cel-shading!
  const shadePts = [
    new THREE.Vector2(0.64, -0.4),
    new THREE.Vector2(0.54, -0.22),
    new THREE.Vector2(0.35, -0.07),
    new THREE.Vector2(0.13, 0.0),
  ];
  const shade = addInkHull(new THREE.Mesh(new THREE.LatheGeometry(shadePts, 24), enamelMat), 1.045);
  shade.position.y = -1.32;
  shade.castShadow = true;
  pivot.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.032, 10, 28), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -1.72;
  pivot.add(rim);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff2ba });
  const bulb = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), bulbMat), 1.08);
  bulb.position.y = -1.68;
  pivot.add(bulb);

  // Brass Pull-Chain hanging on the right
  for (let i = 0; i < 6; i++) {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), brassMat);
    bead.position.set(0.3, -1.78 - i * 0.085, 0.12);
    pivot.add(bead);
  }
  const weight = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.075, 6, 10), brassMat), 1.16);
  weight.position.set(0.3, -2.36, 0.12);
  pivot.add(weight);

  // Flat 2D-style translucent warm golden light cone in Night mode!
  const beamGeo = new THREE.ConeGeometry(3.0, 5.6, 28, 1, true);
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffe494,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const beamMesh = new THREE.Mesh(beamGeo, beamMat);
  beamMesh.position.y = -4.52;
  pivot.add(beamMesh);

  const spotLight = new THREE.SpotLight(0xffd479, 0, 15, Math.PI / 3.0, 0.55, 1.0);
  spotLight.position.set(0, -1.74, 0);
  spotLight.castShadow = true;
  spotLight.shadow.mapSize.set(1024, 1024);
  spotLight.shadow.bias = -0.0005;

  const spotTarget = new THREE.Object3D();
  spotTarget.position.set(0.15, -4.9, 0.35);
  pivot.add(spotTarget);
  spotLight.target = spotTarget;
  pivot.add(spotLight);

  tagInteractive(pivot, 'lamp');
  return { pivot, bulbMat, beamMesh, spotLight, spotTarget };
}

/* -------------------------------------------------------------------------- */
/* 3. Cute 2D-Toon Cartoon Scientist Sitting on Round Wooden Stool            */
/*    Positioned at lower-right side of diagonal desk (exact match to sketch!)*/
/* -------------------------------------------------------------------------- */

export interface Scientist3DRefs {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  waveArmPivot: THREE.Group;
  tinkerArmPivot: THREE.Group;
  eyesGroup: THREE.Group;
}

export function createSeatedScientist3D(): Scientist3DRefs {
  const root = new THREE.Group();
  // Exact match to the circle in user's sketch: lower-right front side of the diagonal desk!
  root.position.set(0.7, -1.35, 1.92);
  // Seated facing the diagonal desk in a charming 3/4 side-front angle so glasses & smile show clearly!
  root.rotation.y = Math.PI + 1.02;

  const woodMat = toonMat(0x9a633c);
  const skinMat = toonMat(0xffd7b3);
  const hairMat = toonMat(0x4b3326);
  const coatMat = toonMat(0xfdf8eb);
  const pantsMat = toonMat(0x5b4a3f);
  const shoeMat = toonMat(0x3a2a22);
  const tealMat = toonMat(0x4a947d);
  const brassMat = toonMat(0xe5b852);
  const inkMat = new THREE.MeshBasicMaterial({ color: INK_HEX });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf28d7e });

  /* ---- Round Antique Wooden Lab Stool ---- */
  const stoolSeat = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.12, 22), woodMat), 1.07);
  stoolSeat.position.y = 0.72;
  stoolSeat.castShadow = true;
  stoolSeat.receiveShadow = true;
  root.add(stoolSeat);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.74, 10), woodMat), 1.2);
    leg.position.set(Math.cos(ang) * 0.28, 0.36, Math.sin(ang) * 0.28);
    leg.rotation.z = -Math.cos(ang) * 0.12;
    leg.rotation.x = Math.sin(ang) * 0.12;
    leg.castShadow = true;
    root.add(leg);
  }
  const footRing = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 22), brassMat), 1.25);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.28;
  root.add(footRing);

  /* ---- Seated Scientist Body ---- */
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.78;
  root.add(bodyGroup);

  // Cute Seated Legs + Shoes tucked nicely toward the desk
  for (const sx of [-0.18, 0.18]) {
    const thigh = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), pantsMat), 1.12);
    thigh.rotation.x = Math.PI / 2.2;
    thigh.position.set(sx, 0.08, 0.2);
    bodyGroup.add(thigh);

    const shin = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 6, 10), pantsMat), 1.12);
    shin.position.set(sx, -0.2, 0.36);
    bodyGroup.add(shin);

    const shoe = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), shoeMat), 1.12);
    shoe.scale.set(0.9, 0.7, 1.35);
    shoe.position.set(sx, -0.44, 0.43);
    bodyGroup.add(shoe);
  }

  // Oversized White Cartoon Lab Coat Torso
  const coat = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.46, 0.92, 20), coatMat), 1.07);
  coat.position.y = 0.48;
  coat.castShadow = true;
  bodyGroup.add(coat);

  // Cute Teal Bowtie on front of coat
  const bowL = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.14, 8), tealMat), 1.15);
  bowL.rotation.z = -Math.PI / 2;
  bowL.position.set(-0.08, 0.88, 0.33);
  const bowR = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.14, 8), tealMat), 1.15);
  bowR.rotation.z = Math.PI / 2;
  bowR.position.set(0.08, 0.88, 0.33);
  const knot = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), brassMat), 1.2);
  knot.position.set(0, 0.88, 0.35);
  bodyGroup.add(bowL, bowR, knot);

  // Right Arm (reaches forward onto the desk, tinkering!)
  const tinkerArmPivot = new THREE.Group();
  tinkerArmPivot.position.set(0.38, 0.78, 0.04);
  const armR = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.36, 6, 12), coatMat), 1.12);
  armR.position.set(0.06, -0.1, 0.24);
  armR.rotation.x = Math.PI / 2.6;
  armR.castShadow = true;
  tinkerArmPivot.add(armR);

  const handR = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinMat), 1.14);
  handR.position.set(0.06, -0.15, 0.48);
  tinkerArmPivot.add(handR);
  bodyGroup.add(tinkerArmPivot);

  // Left Arm (waves cheerfully toward the visitor!)
  const waveArmPivot = new THREE.Group();
  waveArmPivot.position.set(-0.38, 0.78, 0.02);
  const armL = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.36, 6, 12), coatMat), 1.12);
  armL.position.set(-0.18, 0.14, 0.08);
  armL.rotation.z = 0.88;
  armL.castShadow = true;
  waveArmPivot.add(armL);

  const handL = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skinMat), 1.14);
  handL.position.set(-0.38, 0.34, 0.14);
  waveArmPivot.add(handL);
  bodyGroup.add(waveArmPivot);

  // Neck
  const neck = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.18, 14), skinMat), 1.12);
  neck.position.y = 0.98;
  bodyGroup.add(neck);

  /* ---- Articulated Cute Cartoon Head (turns toward visitor & desk!) ---- */
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.4, 0.02);
  bodyGroup.add(headGroup);

  const head = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 18), skinMat), 1.07);
  head.scale.set(1.04, 0.96, 0.98);
  head.castShadow = true;
  headGroup.add(head);

  // Ears
  for (const sx of [-1, 1]) {
    const ear = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.095, 12, 10), skinMat), 1.15);
    ear.position.set(sx * 0.43, -0.02, -0.02);
    headGroup.add(ear);
  }

  // Fluffy Stylized 2D-Toon Hair + Cowlick
  const hairBack = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.455, 20, 16), hairMat), 1.06);
  hairBack.position.set(0, 0.08, -0.06);
  hairBack.castShadow = true;
  headGroup.add(hairBack);

  const tufts: [number, number, number, number, number, number][] = [
    [-0.27, 0.27, 0.2, 0.16, 0.12, 0.14],
    [-0.08, 0.31, 0.25, 0.18, 0.13, 0.14],
    [0.12, 0.3, 0.24, 0.17, 0.13, 0.14],
    [0.29, 0.25, 0.18, 0.15, 0.12, 0.13],
    [-0.37, 0.12, 0.09, 0.12, 0.14, 0.12],
    [0.37, 0.12, 0.09, 0.12, 0.14, 0.12],
  ];
  for (const [x, y, z, rx, ry, rz] of tufts) {
    const t = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), hairMat), 1.1);
    t.position.set(x, y, z);
    t.scale.set(rx, ry, rz);
    headGroup.add(t);
  }

  const cowlick = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.048, 0.16, 6, 10), hairMat), 1.18);
  cowlick.position.set(0.05, 0.54, 0.02);
  cowlick.rotation.z = -0.45;
  headGroup.add(cowlick);

  // Round Vintage Cartoon Glasses
  const lensMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.3 });
  for (const sx of [-1, 1]) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 10, 24), inkMat);
    rim.position.set(sx * 0.17, 0.02, 0.395);
    headGroup.add(rim);

    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.13, 20), lensMat);
    lens.position.set(sx * 0.17, 0.02, 0.39);
    headGroup.add(lens);
  }
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.09, 8), inkMat);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 0.03, 0.395);
  headGroup.add(bridge);

  // Blinking Expressive Cartoon Eyes
  const eyesGroup = new THREE.Group();
  eyesGroup.position.set(0, 0.02, 0.375);
  const shineMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.054, 12, 10), inkMat);
    eye.position.set(sx * 0.17, 0, 0);
    eye.scale.set(1, 1.08, 0.55);
    eyesGroup.add(eye);

    const shine = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), shineMat);
    shine.position.set(sx * 0.17 + 0.02, 0.02, 0.025);
    eyesGroup.add(shine);
  }
  headGroup.add(eyesGroup);

  // Rosy Cheeks & Happy Smile
  for (const sx of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), cheekMat);
    cheek.scale.set(1.2, 0.65, 0.32);
    cheek.position.set(sx * 0.26, -0.1, 0.34);
    headGroup.add(cheek);
  }

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 16, Math.PI), inkMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.13, 0.385);
  headGroup.add(smile);

  tagInteractive(root, 'scientist');
  return { root, bodyGroup, headGroup, waveArmPivot, tinkerArmPivot, eyesGroup };
}

/* -------------------------------------------------------------------------- */
/* 4. Cel-Shaded 2D-Toon Apparatus & Notes ON the Diagonal Desk (y = 0.0!)    */
/* -------------------------------------------------------------------------- */

export interface DeskPropsRefs {
  apparatusGroup: THREE.Group;
  potionMat: THREE.MeshToonMaterial;
  bubbles: { mesh: THREE.Mesh; speed: number; baseX: number; baseZ: number; phase: number }[];
  notesGroup: THREE.Group;
  quillGroup: THREE.Group;
  microscopeGroup: THREE.Group;
  microscopeBarrel: THREE.Group;
  microscopeKnob: THREE.Mesh;
  specimenGlowMat: THREE.MeshBasicMaterial;
  specimenBeam: THREE.Mesh;
  microscopeSparkles: THREE.Group;
  bottleGroup: THREE.Group;
  bottleSparkles: THREE.Group;
}

export function createDeskApparatus3D(): DeskPropsRefs {
  const brassMat = toonMat(0xe5b852);
  const glassMat = new THREE.MeshToonMaterial({
    color: 0xf4fcff,
    gradientMap: getToonRamp(),
    transparent: true,
    opacity: 0.45,
  });

  /* ---- A. Antique Brass Retort Stand & Bubbling Flask (Lower-Left of Desk) ---- */
  const apparatusGroup = new THREE.Group();
  apparatusGroup.position.set(-2.05, 0, -0.1);

  const standBase = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.72), brassMat));
  standBase.position.set(-0.06, 0.04, 0);
  standBase.castShadow = true;
  standBase.receiveShadow = true;
  apparatusGroup.add(standBase);

  const standRod = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 1.32, 10), brassMat), 1.25);
  standRod.position.set(-0.4, 0.7, -0.1);
  standRod.castShadow = true;
  apparatusGroup.add(standRod);

  const clampArm = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.5, 8), brassMat), 1.25);
  clampArm.rotation.z = Math.PI / 2;
  clampArm.position.set(-0.16, 0.9, -0.02);
  apparatusGroup.add(clampArm);

  const flaskPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.38, 0.0),
    new THREE.Vector2(0.42, 0.09),
    new THREE.Vector2(0.14, 0.72),
    new THREE.Vector2(0.14, 1.06),
    new THREE.Vector2(0.18, 1.1),
  ];
  const flaskGlass = addInkHull(new THREE.Mesh(new THREE.LatheGeometry(flaskPts, 20), glassMat), 1.06);
  flaskGlass.position.set(0.08, 0.08, 0.02);
  flaskGlass.castShadow = true;
  apparatusGroup.add(flaskGlass);

  const potionMat = toonMat(POTION_COLORS_3D[0].hex, {
    emissive: POTION_COLORS_3D[0].emissive,
    emissiveIntensity: 0.35,
  });
  const liquidPts = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.34, 0.02),
    new THREE.Vector2(0.37, 0.09),
    new THREE.Vector2(0.25, 0.42),
    new THREE.Vector2(0.0, 0.42),
  ];
  const liquid = new THREE.Mesh(new THREE.LatheGeometry(liquidPts, 18), potionMat);
  liquid.position.set(0.08, 0.09, 0.02);
  apparatusGroup.add(liquid);

  // Cute Outlined 2D-Style Rising Potion Bubbles
  const bubbles: DeskPropsRefs['bubbles'] = [];
  const bubbleMat = toonMat(0xe8fff5, { emissive: 0x6ee7b7, emissiveIntensity: 0.25 });
  for (let i = 0; i < 7; i++) {
    const r = 0.04 + (i % 3) * 0.018;
    const mesh = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), bubbleMat), 1.2);
    const baseX = 0.08 + ((i % 3) - 1) * 0.06;
    const baseZ = 0.02 + (((i + 1) % 3) - 1) * 0.05;
    mesh.position.set(baseX, 0.42 + i * 0.16, baseZ);
    apparatusGroup.add(mesh);
    bubbles.push({ mesh, speed: 0.45 + (i % 3) * 0.15, baseX, baseZ, phase: i * 1.1 });
  }

  tagInteractive(apparatusGroup, 'experiments');

  /* ---- B. Stacked Old Leather Field Notes + Feather Quill (Front-Center of Desk) ---- */
  const notesGroup = new THREE.Group();
  notesGroup.position.set(-0.82, 0, 0.25);

  const leatherDark = toonMat(0x7c4334);
  const leatherTan = toonMat(0xc48b55);
  const paperMat = toonMat(0xf8ecd1);
  const ribbonMat = toonMat(0xd45050);

  const book1 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.68), leatherDark));
  book1.position.set(-0.04, 0.09, 0);
  book1.rotation.y = 0.12;
  book1.castShadow = true;
  book1.receiveShadow = true;
  notesGroup.add(book1);

  const book2 = new THREE.Group();
  book2.position.set(-0.06, 0.25, -0.02);
  book2.rotation.y = -0.14;
  const b2Cover = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.6), leatherTan));
  b2Cover.castShadow = true;
  book2.add(b2Cover);

  const labelPatch = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.28), paperMat));
  labelPatch.position.set(0.02, 0.08, 0);
  book2.add(labelPatch);

  const ribbon = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.24, 0.025), ribbonMat));
  ribbon.position.set(0.22, -0.06, 0.31);
  ribbon.rotation.x = -0.14;
  book2.add(ribbon);
  notesGroup.add(book2);

  // Inkwell + 2D-Outlined Feather Quill
  const inkwell = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.22, 14), toonMat(0x3a4f66)), 1.12);
  inkwell.position.set(0.5, 0.11, 0.1);
  inkwell.castShadow = true;
  notesGroup.add(inkwell);

  const inkCap = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.06, 12), brassMat), 1.15);
  inkCap.position.set(0.5, 0.23, 0.1);
  notesGroup.add(inkCap);

  const quillGroup = new THREE.Group();
  quillGroup.position.set(0.5, 0.23, 0.1);
  const feather = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), paperMat), 1.12);
  feather.scale.set(0.45, 2.3, 0.2);
  feather.position.set(0.18, 0.48, 0);
  feather.rotation.z = -0.35;
  feather.castShadow = true;
  quillGroup.add(feather);
  notesGroup.add(quillGroup);

  tagInteractive(notesGroup, 'notes');

  /* ---- C. Antique Brass Microscope with Spinning Focus Dial & Specimen Light ---- */
  const microscopeGroup = new THREE.Group();
  microscopeGroup.position.set(0.62, 0, -0.45);
  // Angled neatly in 3/4 isometric silhouette so the iconic C-arm & tilted lens read instantly!
  microscopeGroup.rotation.y = 0.52;

  const darkEnamelMat = toonMat(0x2d3a36);
  const darkBrassMat = toonMat(0xc7963b);

  // Heavy Antique Horseshoe/Oval Base
  const basePlate = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.44, 0.12, 20), darkEnamelMat),
    1.08
  );
  basePlate.scale.set(1.15, 1, 0.88);
  basePlate.position.y = 0.06;
  basePlate.castShadow = true;
  basePlate.receiveShadow = true;
  microscopeGroup.add(basePlate);

  // Brass Pillar Post
  const pillar = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.42, 12), brassMat),
    1.14
  );
  pillar.position.set(-0.22, 0.28, 0);
  pillar.castShadow = true;
  microscopeGroup.add(pillar);

  // Iconic Curved Vintage Brass C-Arm
  const cArm = addInkHull(
    new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.068, 10, 20, Math.PI * 0.92), brassMat),
    1.12
  );
  cArm.position.set(-0.02, 0.66, 0);
  cArm.rotation.z = Math.PI * 0.56;
  cArm.castShadow = true;
  microscopeGroup.add(cArm);

  // Specimen Stage Platform
  const stage = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.48), darkEnamelMat));
  stage.position.set(0.08, 0.46, 0);
  stage.castShadow = true;
  stage.receiveShadow = true;
  microscopeGroup.add(stage);

  // Brass Stage Mirror underneath
  const mirror = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.035, 14), brassMat),
    1.15
  );
  mirror.position.set(0.1, 0.22, 0);
  mirror.rotation.z = 0.42;
  microscopeGroup.add(mirror);

  // Glass Specimen Slide + Illuminated Specimen Glow Dot on Stage
  const slideGlass = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.02, 0.16), glassMat));
  slideGlass.position.set(0.1, 0.5, 0);
  microscopeGroup.add(slideGlass);

  const specimenGlowMat = new THREE.MeshBasicMaterial({ color: 0x6ef2b1 });
  const specimenDot = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.024, 14), specimenGlowMat);
  specimenDot.position.set(0.1, 0.505, 0);
  microscopeGroup.add(specimenDot);

  // Soft Vertical Illumination Cone between Mirror -> Slide -> Objective Lens
  const specimenBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, 0.42, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  specimenBeam.position.set(0.1, 0.44, 0);
  microscopeGroup.add(specimenBeam);

  // Spinning Brass Focus Dial Knob on Side of Arm
  const microscopeKnob = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.26, 16), darkBrassMat),
    1.12
  );
  microscopeKnob.rotation.x = Math.PI / 2;
  microscopeKnob.position.set(-0.24, 0.72, 0);
  microscopeGroup.add(microscopeKnob);

  // Articulated Optical Tube + Eyepiece + Objective Lens (slides gently when focusing!)
  const microscopeBarrel = new THREE.Group();
  microscopeBarrel.position.set(0.14, 0.94, 0);
  microscopeBarrel.rotation.z = -0.26;

  const mainTube = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.62, 16), brassMat),
    1.09
  );
  mainTube.castShadow = true;
  microscopeBarrel.add(mainTube);

  const eyepieceRim = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.14, 16), darkEnamelMat),
    1.1
  );
  eyepieceRim.position.y = 0.35;
  microscopeBarrel.add(eyepieceRim);

  const nosepiece = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.08, 0.12, 14), darkEnamelMat),
    1.1
  );
  nosepiece.position.y = -0.34;
  microscopeBarrel.add(nosepiece);

  const objective = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.16, 12), brassMat),
    1.16
  );
  objective.position.y = -0.44;
  microscopeBarrel.add(objective);
  microscopeGroup.add(microscopeBarrel);

  // Cute Tiny Glowing Discovery Sparkles floating above Eyepiece when Specimen Light is ON!
  const microscopeSparkles = new THREE.Group();
  microscopeSparkles.position.set(0.28, 1.48, 0);
  const sparkMat = new THREE.MeshBasicMaterial({ color: 0x86efac });
  const sparkMat2 = new THREE.MeshBasicMaterial({ color: 0xfde047 });
  [
    [-0.14, 0.04, 0.06, 0.06, sparkMat],
    [0.14, 0.14, -0.04, 0.055, sparkMat2],
    [0.0, 0.24, 0.04, 0.045, sparkMat],
  ].forEach(([sx, sy, sz, r, mat]) => {
    const sp = addInkHull(
      new THREE.Mesh(new THREE.OctahedronGeometry(r as number, 0), mat as THREE.Material),
      1.26
    );
    sp.position.set(sx as number, sy as number, sz as number);
    microscopeSparkles.add(sp);
  });
  microscopeGroup.add(microscopeSparkles);

  tagInteractive(microscopeGroup, 'microscope');

  /* ---- D. Corked Message-in-a-Bottle with Scroll (Upper-Right End of Desk) ---- */
  const bottleGroup = new THREE.Group();
  bottleGroup.position.set(1.92, 0, -0.78);

  const bottlePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.3, 0.0),
    new THREE.Vector2(0.34, 0.08),
    new THREE.Vector2(0.34, 0.54),
    new THREE.Vector2(0.13, 0.72),
    new THREE.Vector2(0.13, 0.94),
    new THREE.Vector2(0.17, 0.98),
  ];
  const bottleGlass = addInkHull(new THREE.Mesh(new THREE.LatheGeometry(bottlePts, 18), glassMat), 1.07);
  bottleGlass.castShadow = true;
  bottleGroup.add(bottleGlass);

  const cork = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.105, 0.19, 14), toonMat(0xc78d59)), 1.14);
  cork.position.y = 1.02;
  bottleGroup.add(cork);

  const scroll = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.5, 14), paperMat), 1.1);
  scroll.position.set(0, 0.32, 0);
  scroll.rotation.z = 0.16;
  bottleGroup.add(scroll);

  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.118, 0.08, 14), ribbonMat);
  band.position.set(0, 0.32, 0);
  band.rotation.z = 0.16;
  bottleGroup.add(band);

  const bottleSparkles = new THREE.Group();
  const roseMat = new THREE.MeshBasicMaterial({ color: 0xf47b8c });
  [
    [0.22, 1.14, 0.06, 0.065],
    [-0.18, 1.24, 0.04, 0.048],
  ].forEach(([x, y, z, r]) => {
    const sp = addInkHull(new THREE.Mesh(new THREE.OctahedronGeometry(r, 0), roseMat), 1.26);
    sp.position.set(x, y, z);
    bottleSparkles.add(sp);
  });
  bottleGroup.add(bottleSparkles);

  tagInteractive(bottleGroup, 'contact');

  return {
    apparatusGroup,
    potionMat,
    bubbles,
    notesGroup,
    quillGroup,
    microscopeGroup,
    microscopeBarrel,
    microscopeKnob,
    specimenGlowMat,
    specimenBeam,
    microscopeSparkles,
    bottleGroup,
    bottleSparkles,
  };
}
