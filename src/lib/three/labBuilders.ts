import * as THREE from 'three';

export const POTION_COLORS_3D = [
  { name: 'Emerald Tonic', hex: 0x62d69a, emissive: 0x1a7446 },
  { name: 'Amber Elixir', hex: 0xf4b94c, emissive: 0x99580c },
  { name: 'Rose Brew', hex: 0xf4889a, emissive: 0x94263b },
  { name: 'Cobalt Fizz', hex: 0x72bff2, emissive: 0x1b5c94 },
];

export const CODE_THEMES_3D = [
  { name: 'Solarized Warm', bg: '#202836', accent1: '#7dd3fc', accent2: '#86efac', accent3: '#fde047' },
  { name: 'Matcha Terminal', bg: '#1d2d28', accent1: '#86efac', accent2: '#fcd34d', accent3: '#a7f3d0' },
  { name: 'Berry Synth', bg: '#2b1e33', accent1: '#f9a8d4', accent2: '#c4b5fd', accent3: '#7dd3fc' },
  { name: 'Amber Retro', bg: '#2a2118', accent1: '#fcd34d', accent2: '#fb923c', accent3: '#fef08a' },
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

function makeChalkboardTexture(mode: 'science' | 'code'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#335244';
  ctx.fillRect(0, 0, 512, 320);

  if (mode === 'code') {
    ctx.fillStyle = 'rgba(255, 250, 232, 0.94)';
    ctx.font = 'bold 42px "Fredoka", sans-serif';
    ctx.fillText('while (curious) {', 38, 92);
    ctx.fillStyle = '#86efac';
    ctx.fillText('  learn();', 54, 152);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillText('  build();', 54, 206);
    ctx.fillStyle = 'rgba(255, 250, 232, 0.94)';
    ctx.fillText('}', 38, 258);

    // Cute chalk coffee cup doodle on right
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.85)';
    ctx.lineWidth = 4.5;
    ctx.strokeRect(368, 168, 72, 68);
    ctx.beginPath();
    ctx.arc(440, 202, 18, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(390, 154);
    ctx.quadraticCurveTo(382, 136, 396, 124);
    ctx.moveTo(416, 154);
    ctx.quadraticCurveTo(408, 136, 422, 124);
    ctx.stroke();
  } else {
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
    ctx.fillText('★ night lab notes!', 46, 250);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeCodeScreenTexture(themeIdx: number): THREE.CanvasTexture {
  const t = CODE_THEMES_3D[themeIdx % CODE_THEMES_3D.length];
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = t.bg;
  ctx.fillRect(0, 0, 512, 320);

  // Cute window titlebar dots
  ctx.fillStyle = '#fb7185';
  ctx.beginPath();
  ctx.arc(28, 26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fcd34d';
  ctx.beginPath();
  ctx.arc(54, 26, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4ade80';
  ctx.beginPath();
  ctx.arc(80, 26, 8, 0, Math.PI * 2);
  ctx.fill();

  // Colorful rounded cartoon code bars
  const rows: [number, number, string][] = [
    [34, 150, t.accent1],
    [62, 240, t.accent2],
    [62, 185, t.accent3],
    [90, 210, t.accent1],
    [62, 140, t.accent2],
    [34, 95, t.accent3],
    [34, 210, t.accent1],
    [62, 260, t.accent2],
  ];
  rows.forEach(([rx, rw, col], i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(rx, 58 + i * 30, rw, 14, 7);
    ctx.fill();
  });

  // Mini preview card on right side of monitor
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(352, 58, 132, 224, 14);
  ctx.fill();
  ctx.fillStyle = t.accent3;
  ctx.beginPath();
  ctx.arc(418, 134, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = t.accent2;
  ctx.beginPath();
  ctx.roundRect(376, 184, 84, 14, 7);
  ctx.fill();
  ctx.fillStyle = t.accent1;
  ctx.beginPath();
  ctx.roundRect(388, 212, 60, 14, 7);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makePajamaStripeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#3f5185'; // cozy soft night-blue pajama base
  ctx.fillRect(0, 0, 256, 256);

  // Soft pastel cream-sky vertical pajama stripes
  ctx.fillStyle = '#c8dbf8';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 10, 256);
  }

  // Tiny scattered pajama star dots
  ctx.fillStyle = '#fde68a';
  [
    [22, 48],
    [86, 124],
    [150, 68],
    [214, 190],
    [54, 206],
    [182, 146],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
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
  chalkboardSlateMat: THREE.MeshBasicMaterial;
  dayChalkTex: THREE.CanvasTexture;
  nightChalkTex: THREE.CanvasTexture;
  sproutGroup: THREE.Group;
  portraitsGroup: THREE.Group;
  presidentFrame: THREE.Group;
  vpFrame: THREE.Group;
  telescopeGroup: THREE.Group;
  telescopeTubePivot: THREE.Group;
  telescopeStars: THREE.Group;
  dayWindowPlantGroup: THREE.Group;
}

function makeSatirePortraitTexture(role: 'president' | 'vice'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 480;
  const ctx = canvas.getContext('2d')!;

  // Classic official crimson studio curtain backdrop with soft oval halo
  const bgGrad = ctx.createRadialGradient(192, 175, 24, 192, 200, 270);
  bgGrad.addColorStop(0, '#c63b3b');
  bgGrad.addColorStop(0.6, '#8e1f26');
  bgGrad.addColorStop(1, '#581218');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, 384, 480);

  // Subtle vertical studio curtain pleats
  ctx.fillStyle = 'rgba(35, 8, 12, 0.18)';
  for (let x = 18; x < 384; x += 48) {
    ctx.fillRect(x, 0, 18, 480);
  }

  // Ceremonial corner flag-inspired satin ribbon sash in upper-left background
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(106, 0);
  ctx.lineTo(0, 106);
  ctx.closePath();
  ctx.fillStyle = '#e53935';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 62);
  ctx.lineTo(62, 0);
  ctx.lineTo(94, 0);
  ctx.lineTo(0, 94);
  ctx.closePath();
  ctx.fillStyle = '#fff9ee';
  ctx.fill();
  ctx.restore();

  // Inner subtle cream studio mat border
  ctx.strokeStyle = '#f6e7c8';
  ctx.lineWidth = 10;
  ctx.strokeRect(10, 10, 364, 460);

  // Formal Black Suit & White Shirt + Tie (shared politician silhouette!)
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 7;

  // Shoulders & Suit Jacket
  ctx.fillStyle = '#1f232c';
  ctx.beginPath();
  ctx.moveTo(52, 420);
  ctx.quadraticCurveTo(60, 295, 192, 286);
  ctx.quadraticCurveTo(324, 295, 332, 420);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // White Dress Shirt V
  ctx.fillStyle = '#fffaf0';
  ctx.beginPath();
  ctx.moveTo(148, 288);
  ctx.lineTo(192, 392);
  ctx.lineTo(236, 288);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bold Politician Necktie (Red for President, Royal Blue for VP!)
  ctx.fillStyle = role === 'president' ? '#e53935' : '#2f72d4';
  ctx.beginPath();
  ctx.moveTo(180, 296);
  ctx.lineTo(204, 296);
  ctx.lineTo(212, 372);
  ctx.lineTo(192, 400);
  ctx.lineTo(172, 372);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suit Lapels
  ctx.fillStyle = '#2d3340';
  ctx.beginPath();
  ctx.moveTo(146, 288);
  ctx.lineTo(124, 338);
  ctx.lineTo(168, 368);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(238, 288);
  ctx.lineTo(260, 338);
  ctx.lineTo(216, 368);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shiny Gold Politician Lapel Pin
  ctx.fillStyle = '#f6c94c';
  ctx.beginPath();
  ctx.arc(246, 344, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (role === 'president') {
    // --- PRESIDENT MEOW (Pompous Cartoon Cat in Peci & Suit!) ---
    // Cat Ears peeking out beside the Peci
    ctx.fillStyle = '#f2a556';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(192 + sx * 42, 134);
      ctx.lineTo(192 + sx * 96, 86);
      ctx.lineTo(192 + sx * 86, 168);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f7b7b7';
      ctx.beginPath();
      ctx.moveTo(192 + sx * 54, 134);
      ctx.lineTo(192 + sx * 86, 104);
      ctx.lineTo(192 + sx * 78, 156);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f2a556';
    }

    // Round Cartoon Cat Head
    ctx.fillStyle = '#f5b064';
    ctx.beginPath();
    ctx.ellipse(192, 206, 82, 74, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cream Muzzle Patch
    ctx.fillStyle = '#fff3dc';
    ctx.beginPath();
    ctx.ellipse(192, 232, 46, 30, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smug Politician Eyes + Dramatic Raised Eyebrows
    ctx.fillStyle = '#241a15';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(192 + sx * 30, 196, 11, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(192 + sx * 30 + 3, 192, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#241a15';

      // Pompous thick brows
      ctx.beginPath();
      ctx.moveTo(192 + sx * 14, 174);
      ctx.lineTo(192 + sx * 48, 166);
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.lineWidth = 7;
    }

    // Cute Pink Nose + Over-the-Top Cheesy Campaign Smile
    ctx.fillStyle = '#e87d88';
    ctx.beginPath();
    ctx.moveTo(182, 214);
    ctx.lineTo(202, 214);
    ctx.lineTo(192, 226);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(192, 234, 28, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cat Whiskers
    ctx.lineWidth = 4.5;
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(192 + sx * 50, 218);
      ctx.lineTo(192 + sx * 92, 210);
      ctx.moveTo(192 + sx * 50, 232);
      ctx.lineTo(192 + sx * 92, 238);
      ctx.stroke();
    }
    ctx.lineWidth = 7;

    // Iconic Black Velvet Peci (Kopiah)
    ctx.fillStyle = '#1b1d24';
    ctx.beginPath();
    ctx.roundRect(118, 66, 148, 76, [18, 18, 6, 6]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(136, 86);
    ctx.lineTo(248, 86);
    ctx.stroke();
  } else {
    // --- VICE PRESIDENT QUACK (Blissfully Cheerful Cartoon Duck in Peci & Suit!) ---
    // Round Bright Yellow Duck Head
    ctx.fillStyle = '#ffd94a';
    ctx.beginPath();
    ctx.ellipse(192, 206, 78, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rosy Cheeks
    ctx.fillStyle = '#ff9885';
    for (const sx of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(192 + sx * 48, 224, 15, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Wide Innocent Round Eyes
    for (const sx of [-1, 1]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(192 + sx * 30, 192, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#241a15';
      ctx.beginPath();
      ctx.arc(192 + sx * 30, 193, 8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(192 + sx * 30 + 3, 189, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Big Happy Orange Duck Bill Grin
    ctx.fillStyle = '#f5842c';
    ctx.beginPath();
    ctx.ellipse(192, 232, 46, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(192, 228, 30, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    // Matching Iconic Black Velvet Peci perched neatly on top!
    ctx.fillStyle = '#1b1d24';
    ctx.beginPath();
    ctx.roundRect(122, 68, 140, 74, [18, 18, 6, 6]);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(140, 88);
    ctx.lineTo(244, 88);
    ctx.stroke();
  }

  // Classic Gold Brass Nameplate Plaque along the bottom!
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 6;
  ctx.fillStyle = '#f2c75c';
  ctx.beginPath();
  ctx.roundRect(42, 396, 300, 62, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2c211b';
  ctx.textAlign = 'center';
  ctx.font = '800 28px "Fredoka", "Nunito", sans-serif';
  ctx.fillText(role === 'president' ? 'PRESIDEN' : 'WAKIL', 192, 427);
  ctx.font = '700 17px "Fredoka", "Nunito", sans-serif';
  ctx.fillStyle = '#5c3c24';
  ctx.fillText(role === 'president' ? '"JANJI 100%*"' : '"SIAAP BOSS!"', 192, 449);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSatireEmblemTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich warm dark-wood backing plaque
  ctx.fillStyle = '#3a271c';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle gold inner border
  ctx.strokeStyle = '#e5b852';
  ctx.lineWidth = 10;
  ctx.strokeRect(12, 12, 232, 232);

  // Stylized Golden Heraldic Wings (classic classroom emblem silhouette!)
  ctx.fillStyle = '#f2c75c';
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 5;
  for (const sx of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(128 + sx * 24, 118);
    ctx.quadraticCurveTo(128 + sx * 96, 56, 128 + sx * 102, 108);
    ctx.quadraticCurveTo(128 + sx * 98, 152, 128 + sx * 42, 162);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Center Heraldic Shield
  ctx.fillStyle = '#b93132';
  ctx.beginPath();
  ctx.moveTo(92, 72);
  ctx.lineTo(164, 72);
  ctx.lineTo(164, 134);
  ctx.quadraticCurveTo(128, 174, 92, 134);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Golden Atom + Coffee Star inside Shield!
  ctx.strokeStyle = '#fff5cc';
  ctx.lineWidth = 4;
  for (const rot of [0, Math.PI / 3, -Math.PI / 3]) {
    ctx.save();
    ctx.translate(128, 116);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(128, 116, 6, 0, Math.PI * 2);
  ctx.fill();

  // Golden Banner Ribbon Underneath: "KOPI & LOGIKA"
  ctx.fillStyle = '#fff5dc';
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(34, 186, 188, 36, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2c211b';
  ctx.textAlign = 'center';
  ctx.font = '800 19px "Fredoka", "Nunito", sans-serif';
  ctx.fillText('KOPI & LOGIKA', 128, 211);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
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
  // Interior right-wall faces away from the outside sun, so it stays in clean ambient shade without back-projected window-frame artifacts.
  const wallRightBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.4, 2.2), wallMat));
  wallRightBack.position.set(4.5, 1.35, -1.65);
  group.add(wallRightBack);

  const wallRightFront = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.4, 3.0), wallMat));
  wallRightFront.position.set(4.5, 1.35, 2.55);
  group.add(wallRightFront);

  const wallRightSill = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 2.03, 1.6), wallMat));
  wallRightSill.position.set(4.5, -0.335, 0.25);
  group.add(wallRightSill);

  const wallRightTop = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.73, 1.6), wallMat));
  wallRightTop.position.set(4.5, 3.185, 0.25);
  group.add(wallRightTop);

  // Dark Antique Wood Wainscoting Trim along both corner walls
  const wainscotMat = toonMat(0x6d472c);
  const wBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(8.4, 1.6, 0.08), wainscotMat));
  wBack.position.set(0.3, -0.55, -2.5);
  wBack.receiveShadow = true;
  group.add(wBack);

  const wRight = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 6.6), wainscotMat));
  wRight.position.set(4.35, -0.55, 0.65);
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
  frameTop.receiveShadow = true;
  const frameBot = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 1.98), winFrameMat));
  frameBot.position.set(4.42, 0.64, 0.25);
  frameBot.castShadow = true;
  frameBot.receiveShadow = true;
  const frameL = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.76, 0.14), winFrameMat));
  frameL.position.set(4.48, 1.5, -0.6);
  frameL.receiveShadow = true;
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
    for (const bar of [topBar, botBar, midBar, side1, side2]) {
      bar.castShadow = true;
      bar.receiveShadow = true;
    }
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
    drw.castShadow = true;
    drw.receiveShadow = true;
    deskGroup.add(drw);

    const knob = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), brassMat), 1.25);
    knob.position.set(-2.02, dy, 0.88);
    knob.castShadow = true;
    deskGroup.add(knob);
  }

  // Front Desk Apron Bar (leaves legroom on the right where the Scientist sits!)
  const apron = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.24, 0.14), woodBodyMat));
  apron.position.set(0.55, -0.34, 0.72);
  apron.castShadow = true;
  apron.receiveShadow = true;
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

  /* ---- Dusty Chalkboard on Back-Left Wall (Swaps Code <-> Science!) ---- */
  const chalkboard = new THREE.Group();
  const boardFrame = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.36, 0.12), winFrameMat));
  boardFrame.castShadow = true;
  boardFrame.receiveShadow = true;
  chalkboard.add(boardFrame);

  const dayChalkTex = makeChalkboardTexture('code');
  const nightChalkTex = makeChalkboardTexture('science');
  const chalkboardSlateMat = new THREE.MeshBasicMaterial({ map: dayChalkTex });
  const slate = new THREE.Mesh(new THREE.PlaneGeometry(2.08, 1.12), chalkboardSlateMat);
  slate.position.z = 0.068;
  chalkboard.add(slate);

  const ledge = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.09, 0.18), winFrameMat));
  ledge.position.set(0, -0.68, 0.08);
  ledge.castShadow = true;
  ledge.receiveShadow = true;
  chalkboard.add(ledge);

  chalkboard.position.set(-1.18, 1.24, -2.47);
  chalkboard.rotation.z = 0.025;
  tagInteractive(chalkboard, 'chalkboard');
  group.add(chalkboard);

  /* ---- Antique Wooden Wall Shelf on Back Wall (Right Side, Below Portrait Line) ---- */
  const shelfGroup = new THREE.Group();
  const plank = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.13, 0.56), winFrameMat));
  plank.castShadow = true;
  plank.receiveShadow = true;
  shelfGroup.add(plank);

  for (const bx of [-0.68, 0.68]) {
    const br = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.34, 0.36), wainscotMat));
    br.position.set(bx, -0.22, -0.06);
    br.castShadow = true;
    br.receiveShadow = true;
    shelfGroup.add(br);
  }

  // Cute Potted Sprout on Wall Shelf
  const sproutGroup = new THREE.Group();
  const potMat = toonMat(0xd47d4c);
  const pot = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.28, 14), potMat), 1.12);
  pot.position.y = 0.14;
  pot.castShadow = true;
  pot.receiveShadow = true;
  sproutGroup.add(pot);

  const rim = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.2, 0.07, 14), potMat), 1.12);
  rim.position.y = 0.28;
  rim.castShadow = true;
  rim.receiveShadow = true;
  sproutGroup.add(rim);

  const leafMat = toonMat(0x64cf92);
  const stem = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 0.22, 8), leafMat), 1.3);
  stem.position.y = 0.38;
  stem.castShadow = true;
  sproutGroup.add(stem);

  const leafL = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), leafMat), 1.15);
  leafL.scale.set(1.2, 0.55, 0.8);
  leafL.position.set(-0.1, 0.48, 0);
  leafL.rotation.z = 0.45;
  leafL.castShadow = true;
  sproutGroup.add(leafL);

  const leafR = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.105, 12, 10), leafMat), 1.15);
  leafR.scale.set(1.2, 0.55, 0.8);
  leafR.position.set(0.1, 0.5, 0);
  leafR.rotation.z = -0.45;
  leafR.castShadow = true;
  sproutGroup.add(leafR);

  sproutGroup.position.set(-0.62, 0.065, 0.04);
  tagInteractive(sproutGroup, 'sprout');
  shelfGroup.add(sproutGroup);

  // Cute Toon Apothecary Bottles & Hourglass on Shelf
  const b1 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.4, 14), toonMat(0xe59c43)), 1.12);
  b1.position.set(0.02, 0.26, 0);
  b1.castShadow = true;
  b1.receiveShadow = true;
  const b2 = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.32, 14), toonMat(0x70bfb4)), 1.12);
  b2.position.set(0.42, 0.22, 0.04);
  b2.castShadow = true;
  b2.receiveShadow = true;
  const b3 = addInkHull(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.22), toonMat(0xc9645b)), 1.1);
  b3.position.set(0.76, 0.23, 0.02);
  b3.castShadow = true;
  b3.receiveShadow = true;
  shelfGroup.add(b1, b2, b3);

  shelfGroup.position.set(2.95, 1.12, -2.26);
  group.add(shelfGroup);

  /* ---- Classic Indonesian Classroom Wall Satire: President + Gold Crest + VP Portraits (Hung Highest, Above All Other Wall Decor!) ---- */
  const portraitsGroup = new THREE.Group();
  const frameWoodMat = toonMat(0x5d3921);
  const frameGoldMat = toonMat(0xe5b852);
  const presTex = makeSatirePortraitTexture('president');
  const vpTex = makeSatirePortraitTexture('vice');
  const emblemTex = makeSatireEmblemTexture();

  const buildFramedPortrait = (tex: THREE.CanvasTexture, tiltZ: number) => {
    const fGroup = new THREE.Group();
    const outer = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.74, 0.065), frameWoodMat));
    outer.castShadow = true;
    fGroup.add(outer);

    const goldTrim = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.66), frameGoldMat);
    goldTrim.position.z = 0.034;
    fGroup.add(goldTrim);

    const art = new THREE.Mesh(
      new THREE.PlaneGeometry(0.46, 0.62),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    art.position.z = 0.038;
    fGroup.add(art);

    // Tiny brass nail above the frame
    const nail = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), frameGoldMat), 1.3);
    nail.position.set(0, 0.43, 0.01);
    fGroup.add(nail);

    fGroup.rotation.z = tiltZ;
    return fGroup;
  };

  // Left: President Meow ("JANJI 100%*") — hung proudly above the chalkboard & shelf!
  const presidentFrame = buildFramedPortrait(presTex, -0.032);
  presidentFrame.position.set(-1.8, 2.4, -2.5);
  portraitsGroup.add(presidentFrame);

  // Center (Slightly Higher — Classic Official Wall Layout!): Golden "KOPI & LOGIKA" Crest
  const emblemPlaque = new THREE.Group();
  const emblemBox = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.4, 0.055), frameGoldMat));
  emblemBox.castShadow = true;
  emblemPlaque.add(emblemBox);
  const emblemFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.34),
    new THREE.MeshBasicMaterial({ map: emblemTex })
  );
  emblemFace.position.z = 0.032;
  emblemPlaque.add(emblemFace);
  emblemPlaque.position.set(-1.18, 2.64, -2.5);
  portraitsGroup.add(emblemPlaque);

  // Right: Vice President Quack ("SIAAP BOSS!")
  const vpFrame = buildFramedPortrait(vpTex, 0.026);
  vpFrame.position.set(-0.56, 2.4, -2.5);
  portraitsGroup.add(vpFrame);

  tagInteractive(portraitsGroup, 'portraits');
  group.add(portraitsGroup);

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

  /* ---- Daytime Floor Corner Prop (Cozy Potted Floor Plant + Coding Books Stack by Sunlit Window!) ---- */
  const dayWindowPlantGroup = new THREE.Group();
  dayWindowPlantGroup.position.set(3.52, -1.35, 0.42);

  // Stack of 2 Thick Colorful Dev Books under the sunny window
  const devBook1 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.16, 0.52), toonMat(0x4a7ab5)));
  devBook1.position.set(-0.22, 0.08, 0.22);
  devBook1.rotation.y = 0.22;
  devBook1.castShadow = true;
  devBook1.receiveShadow = true;
  dayWindowPlantGroup.add(devBook1);

  const devBook2 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.14, 0.46), toonMat(0xe5a24c)));
  devBook2.position.set(-0.2, 0.23, 0.2);
  devBook2.rotation.y = -0.14;
  devBook2.castShadow = true;
  devBook2.receiveShadow = true;
  dayWindowPlantGroup.add(devBook2);

  // Cute Tall Ceramic Floor Planter with Leafy Plant catching afternoon sun!
  const planterPot = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 16), toonMat(0xd98052)),
    1.08
  );
  planterPot.position.set(0.18, 0.24, -0.14);
  planterPot.castShadow = true;
  planterPot.receiveShadow = true;
  dayWindowPlantGroup.add(planterPot);

  const planterRim = addInkHull(
    new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.3, 0.09, 16), toonMat(0xe59062)),
    1.08
  );
  planterRim.position.set(0.18, 0.48, -0.14);
  planterRim.castShadow = true;
  planterRim.receiveShadow = true;
  dayWindowPlantGroup.add(planterRim);

  const leafyMat = toonMat(0x52b788);
  const leafyDarkMat = toonMat(0x3f9870);
  const leaves: [number, number, number, number, number, boolean][] = [
    [0.02, 0.86, -0.1, 0.5, 0.2, false],
    [0.34, 0.92, -0.18, -0.45, -0.25, true],
    [0.18, 1.06, -0.02, 0.1, 0.45, false],
    [0.14, 0.82, -0.32, -0.25, -0.5, true],
  ];
  leaves.forEach(([lx, ly, lz, rz, rx, dark]) => {
    const stem = addInkHull(
      new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 8), leafyDarkMat),
      1.25
    );
    stem.position.set((lx + 0.18) * 0.5, ly - 0.18, (lz - 0.14) * 0.5);
    stem.castShadow = true;
    dayWindowPlantGroup.add(stem);

    const lf = addInkHull(
      new THREE.Mesh(new THREE.SphereGeometry(0.19, 12, 10), dark ? leafyDarkMat : leafyMat),
      1.1
    );
    lf.scale.set(1.25, 0.38, 0.85);
    lf.position.set(lx, ly, lz);
    lf.rotation.set(rx, 0.3, rz);
    lf.castShadow = true;
    lf.receiveShadow = true;
    dayWindowPlantGroup.add(lf);
  });

  tagInteractive(dayWindowPlantGroup, 'windowPlant');
  group.add(dayWindowPlantGroup);

  return {
    group,
    wallMat,
    dayWallTex,
    nightWallTex,
    windowSkyMat,
    daySkyTex,
    nightSkyTex,
    chalkboard,
    chalkboardSlateMat,
    dayChalkTex,
    nightChalkTex,
    sproutGroup,
    portraitsGroup,
    presidentFrame,
    vpFrame,
    telescopeGroup,
    telescopeTubePivot,
    telescopeStars,
    dayWindowPlantGroup,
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
  pullChainGroup: THREE.Group;
  pullWeight: THREE.Mesh;
  pullHintGroup: THREE.Group;
  pullHintRing: THREE.Mesh;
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
  // Ceiling lamp sits well above the window opening, so daytime window light shouldn't cast a floating shade shadow onto the wall
  shade.castShadow = false;
  pivot.add(shade);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.032, 10, 28), brassMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = -1.72;
  pivot.add(rim);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfff2ba });
  const bulb = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), bulbMat), 1.08);
  bulb.position.y = -1.68;
  pivot.add(bulb);

  // Brass Pull-Chain hanging on the right (interactive tug + bob cue!)
  const pullChainGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), brassMat);
    bead.position.set(0.3, -1.78 - i * 0.085, 0.12);
    pullChainGroup.add(bead);
  }
  const pullWeight = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.08, 6, 10), brassMat), 1.18);
  pullWeight.position.set(0.3, -2.36, 0.12);
  pullChainGroup.add(pullWeight);

  // Subtle pulsing cartoon halo ring + tiny twinkling sparkle around pull-weight until first pull
  const pullHintGroup = new THREE.Group();
  pullHintGroup.position.set(0.3, -2.36, 0.12);

  const pullHintRing = new THREE.Mesh(
    new THREE.RingGeometry(0.09, 0.135, 20),
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  pullHintRing.rotation.y = -0.68; // angled cleanly toward isometric camera
  pullHintGroup.add(pullHintRing);

  const hintSpark = addInkHull(
    new THREE.Mesh(
      new THREE.OctahedronGeometry(0.055, 0),
      new THREE.MeshBasicMaterial({ color: 0xfde047 })
    ),
    1.25
  );
  hintSpark.position.set(0.14, 0.09, 0.06);
  pullHintGroup.add(hintSpark);

  pullChainGroup.add(pullHintGroup);
  pivot.add(pullChainGroup);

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
  return {
    pivot,
    bulbMat,
    beamMesh,
    spotLight,
    spotTarget,
    pullChainGroup,
    pullWeight,
    pullHintGroup,
    pullHintRing,
  };
}

/* -------------------------------------------------------------------------- */
/* 3. Cute 2D-Toon Curious Learner Mascot Sitting on Round Wooden Stool       */
/*    Casual knit sweater, jeans, sneakers, round glasses & pencil behind ear */
/* -------------------------------------------------------------------------- */

export const SCIENTIST_SEATED_YAW = Math.PI + 1.02;

export interface Scientist3DRefs {
  root: THREE.Group;
  characterGroup: THREE.Group;
  bodyGroup: THREE.Group;
  headGroup: THREE.Group;
  waveArmPivot: THREE.Group;
  tinkerArmPivot: THREE.Group;
  walkLegLPivot: THREE.Group;
  walkLegRPivot: THREE.Group;
  eyesGroup: THREE.Group;
  casualSeatedMeshes: THREE.Object3D[];
  pajamaSeatedMeshes: THREE.Object3D[];
  casualStandingMeshes: THREE.Object3D[];
  pajamaStandingMeshes: THREE.Object3D[];
  casualTorsoMeshes: THREE.Object3D[];
  pajamaTorsoMeshes: THREE.Object3D[];
}

export function createSeatedScientist3D(): Scientist3DRefs {
  const root = new THREE.Group();
  // Exact match to the circle in user's sketch: lower-right front side of the diagonal desk!
  // Kept unrotated so characterGroup walks cleanly in world-aligned floor coordinates!
  root.position.set(0.7, -1.35, 1.92);

  const woodMat = toonMat(0x9a633c);
  const skinMat = toonMat(0xffd7b3);
  const hairMat = toonMat(0x4b3326);
  const sweaterMat = toonMat(0x4e9480); // Day: cozy casual sage-teal knit sweater
  const teeMat = toonMat(0xfff5e0);
  const jeansMat = toonMat(0x4a6382);
  const sneakerMat = toonMat(0xd97652);
  const soleMat = toonMat(0xfbf3e0);
  const pajamaTex = makePajamaStripeTexture();
  const pajamaMat = toonMat(0xffffff, { map: pajamaTex }); // Night: cozy striped pajamas!
  const pajamaCollarMat = toonMat(0xdfeafc);
  const slipperMat = toonMat(0xf2a6a6); // cozy night plush slippers!
  const brassMat = toonMat(0xe5b852);
  const pencilMat = toonMat(0xf6c94c);
  const eraserMat = toonMat(0xf08b95);
  const inkMat = new THREE.MeshBasicMaterial({ color: INK_HEX });
  const cheekMat = new THREE.MeshBasicMaterial({ color: 0xf28d7e });

  const casualSeatedMeshes: THREE.Object3D[] = [];
  const pajamaSeatedMeshes: THREE.Object3D[] = [];
  const casualStandingMeshes: THREE.Object3D[] = [];
  const pajamaStandingMeshes: THREE.Object3D[] = [];
  const casualTorsoMeshes: THREE.Object3D[] = [];
  const pajamaTorsoMeshes: THREE.Object3D[] = [];

  /* ---- Round Antique Wooden Lab Stool (Stays on the rug when character walks away!) ---- */
  const stoolGroup = new THREE.Group();
  const stoolSeat = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.44, 0.12, 22), woodMat), 1.07);
  stoolSeat.position.y = 0.72;
  stoolSeat.castShadow = true;
  stoolSeat.receiveShadow = true;
  stoolGroup.add(stoolSeat);

  for (let i = 0; i < 4; i++) {
    const ang = (i * Math.PI) / 2 + Math.PI / 4;
    const leg = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.036, 0.74, 10), woodMat), 1.2);
    leg.position.set(Math.cos(ang) * 0.28, 0.36, Math.sin(ang) * 0.28);
    leg.rotation.z = -Math.cos(ang) * 0.12;
    leg.rotation.x = Math.sin(ang) * 0.12;
    leg.castShadow = true;
    stoolGroup.add(leg);
  }
  const footRing = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 22), brassMat), 1.25);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = 0.28;
  footRing.castShadow = true;
  stoolGroup.add(footRing);
  root.add(stoolGroup);

  /* ---- Character Rig (Can hop off the stool, walk out of the room, and walk back!) ---- */
  const characterGroup = new THREE.Group();
  characterGroup.rotation.y = SCIENTIST_SEATED_YAW;
  root.add(characterGroup);

  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = 0.78;
  characterGroup.add(bodyGroup);

  // DAY CASUAL SEATED LEGS
  const casualSeatedLegs = new THREE.Group();
  for (const sx of [-0.18, 0.18]) {
    const thigh = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.24, 6, 10), jeansMat), 1.12);
    thigh.rotation.x = Math.PI / 2.2;
    thigh.position.set(sx, 0.08, 0.2);
    thigh.castShadow = true;
    casualSeatedLegs.add(thigh);

    const shin = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.3, 6, 10), jeansMat), 1.12);
    shin.position.set(sx, -0.2, 0.36);
    shin.castShadow = true;
    casualSeatedLegs.add(shin);

    const shoe = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), sneakerMat), 1.12);
    shoe.scale.set(0.92, 0.68, 1.38);
    shoe.position.set(sx, -0.42, 0.43);
    shoe.castShadow = true;
    casualSeatedLegs.add(shoe);

    const sole = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.04, 12), soleMat);
    sole.scale.set(0.95, 1, 1.38);
    sole.position.set(sx, -0.47, 0.43);
    casualSeatedLegs.add(sole);
  }
  bodyGroup.add(casualSeatedLegs);
  casualSeatedMeshes.push(casualSeatedLegs);

  // DAY CASUAL TORSO (Sweater, Tee Collar, Crossbody Strap)
  const casualTorso = new THREE.Group();
  const sweater = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.42, 0.86, 20), sweaterMat), 1.07);
  sweater.position.y = 0.48;
  sweater.castShadow = true;
  sweater.receiveShadow = true;
  casualTorso.add(sweater);

  const sweaterHem = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.415, 0.1, 20), toonMat(0x3e7d6a)), 1.06);
  sweaterHem.position.y = 0.08;
  sweaterHem.castShadow = true;
  casualTorso.add(sweaterHem);

  const collarRing = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.045, 8, 20), teeMat), 1.18);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.set(0, 0.9, 0.02);
  casualTorso.add(collarRing);

  const strap = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.032, 8, 24), toonMat(0xb67646));
  strap.position.set(0.02, 0.52, 0.01);
  strap.rotation.y = 0.25;
  strap.rotation.z = -0.68;
  strap.scale.set(0.95, 1.18, 0.88);
  casualTorso.add(strap);
  bodyGroup.add(casualTorso);
  casualTorsoMeshes.push(casualTorso);

  // NIGHT PAJAMA SEATED LEGS
  const pajamaSeatedLegs = new THREE.Group();
  pajamaSeatedLegs.visible = false;
  for (const sx of [-0.18, 0.18]) {
    const pThigh = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.24, 6, 10), pajamaMat), 1.12);
    pThigh.rotation.x = Math.PI / 2.2;
    pThigh.position.set(sx, 0.08, 0.2);
    pThigh.castShadow = true;
    pajamaSeatedLegs.add(pThigh);

    const pShin = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.3, 6, 10), pajamaMat), 1.12);
    pShin.position.set(sx, -0.2, 0.36);
    pShin.castShadow = true;
    pajamaSeatedLegs.add(pShin);

    const slipper = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.125, 12, 10), slipperMat), 1.12);
    slipper.scale.set(0.96, 0.72, 1.42);
    slipper.position.set(sx, -0.43, 0.43);
    slipper.castShadow = true;
    pajamaSeatedLegs.add(slipper);
  }
  bodyGroup.add(pajamaSeatedLegs);
  pajamaSeatedMeshes.push(pajamaSeatedLegs);

  // NIGHT PAJAMA TORSO (Striped Pajama Top + Collar + Wooden Buttons)
  const pajamaTorso = new THREE.Group();
  pajamaTorso.visible = false;
  const pjTop = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.88, 20), pajamaMat), 1.07);
  pjTop.position.y = 0.48;
  pjTop.castShadow = true;
  pjTop.receiveShadow = true;
  pajamaTorso.add(pjTop);

  // Pajama Piping Collar + Cute Wooden Buttons
  const pjCollar = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.052, 8, 20), pajamaCollarMat), 1.15);
  pjCollar.rotation.x = Math.PI / 2;
  pjCollar.position.set(0, 0.9, 0.03);
  pajamaTorso.add(pjCollar);

  for (const by of [0.72, 0.54, 0.36]) {
    const btn = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), teeMat), 1.25);
    btn.position.set(0, by, 0.4);
    pajamaTorso.add(btn);
  }
  bodyGroup.add(pajamaTorso);
  pajamaTorsoMeshes.push(pajamaTorso);

  // ARTICULATED WALKING LEGS (Left & Right hip pivots — shown while walking out & back!)
  const buildWalkLeg = (hipX: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(hipX, 0.06, 0.02);

    const casualLeg = new THREE.Group();
    casualLeg.visible = false;
    const cLegMesh = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.28, 6, 10), jeansMat), 1.12);
    cLegMesh.position.set(0, -0.24, 0);
    cLegMesh.castShadow = true;
    casualLeg.add(cLegMesh);

    const cShoe = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.118, 12, 10), sneakerMat), 1.12);
    cShoe.scale.set(0.92, 0.68, 1.38);
    cShoe.position.set(0, -0.45, 0.06);
    cShoe.castShadow = true;
    casualLeg.add(cShoe);

    const cSole = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.11, 0.04, 12), soleMat);
    cSole.scale.set(0.95, 1, 1.38);
    cSole.position.set(0, -0.5, 0.06);
    casualLeg.add(cSole);

    pivot.add(casualLeg);
    casualStandingMeshes.push(casualLeg);

    const pajamaLeg = new THREE.Group();
    pajamaLeg.visible = false;
    const pLegMesh = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.106, 0.28, 6, 10), pajamaMat), 1.12);
    pLegMesh.position.set(0, -0.24, 0);
    pLegMesh.castShadow = true;
    pajamaLeg.add(pLegMesh);

    const pSlipper = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.124, 12, 10), slipperMat), 1.12);
    pSlipper.scale.set(0.96, 0.72, 1.42);
    pSlipper.position.set(0, -0.46, 0.06);
    pSlipper.castShadow = true;
    pajamaLeg.add(pSlipper);

    pivot.add(pajamaLeg);
    pajamaStandingMeshes.push(pajamaLeg);

    bodyGroup.add(pivot);
    return pivot;
  };

  const walkLegLPivot = buildWalkLeg(-0.17);
  const walkLegRPivot = buildWalkLeg(0.17);

  // Right Arm (switches sleeve cleanly between Day Sweater & Night Pajama!)
  const tinkerArmPivot = new THREE.Group();
  tinkerArmPivot.position.set(0.38, 0.78, 0.04);
  const armRCasual = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 12), sweaterMat), 1.12);
  armRCasual.position.set(0.06, -0.1, 0.24);
  armRCasual.rotation.x = Math.PI / 2.6;
  armRCasual.castShadow = true;
  tinkerArmPivot.add(armRCasual);
  casualTorsoMeshes.push(armRCasual);

  const armRPajama = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 12), pajamaMat), 1.12);
  armRPajama.position.set(0.06, -0.1, 0.24);
  armRPajama.rotation.x = Math.PI / 2.6;
  armRPajama.castShadow = true;
  armRPajama.visible = false;
  tinkerArmPivot.add(armRPajama);
  pajamaTorsoMeshes.push(armRPajama);

  const handR = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), skinMat), 1.14);
  handR.position.set(0.06, -0.15, 0.47);
  handR.castShadow = true;
  tinkerArmPivot.add(handR);
  bodyGroup.add(tinkerArmPivot);

  // Left Arm (switches sleeve cleanly between Day Sweater & Night Pajama!)
  const waveArmPivot = new THREE.Group();
  waveArmPivot.position.set(-0.38, 0.78, 0.02);
  const armLCasual = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.34, 6, 12), sweaterMat), 1.12);
  armLCasual.position.set(-0.18, 0.14, 0.08);
  armLCasual.rotation.z = 0.88;
  armLCasual.castShadow = true;
  waveArmPivot.add(armLCasual);
  casualTorsoMeshes.push(armLCasual);

  const armLPajama = addInkHull(new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 12), pajamaMat), 1.12);
  armLPajama.position.set(-0.18, 0.14, 0.08);
  armLPajama.rotation.z = 0.88;
  armLPajama.castShadow = true;
  armLPajama.visible = false;
  waveArmPivot.add(armLPajama);
  pajamaTorsoMeshes.push(armLPajama);

  const handL = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.115, 12, 10), skinMat), 1.14);
  handL.position.set(-0.37, 0.33, 0.14);
  handL.castShadow = true;
  waveArmPivot.add(handL);
  bodyGroup.add(waveArmPivot);

  // Neck
  const neck = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.14, 0.18, 14), skinMat), 1.12);
  neck.position.y = 0.98;
  neck.castShadow = true;
  bodyGroup.add(neck);

  /* ---- Articulated Cute Cartoon Head (Round Glasses + Yellow Pencil Behind Ear!) ---- */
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

  // Cute Yellow Wooden Pencil tucked behind Camera-Facing Ear (classic "loves to learn & take notes" detail!)
  const pencilGroup = new THREE.Group();
  pencilGroup.position.set(0.46, 0.08, 0.04);
  pencilGroup.rotation.x = Math.PI / 2 - 0.35;
  pencilGroup.rotation.z = -0.12;
  const pencilBody = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.34, 8), pencilMat), 1.24);
  pencilGroup.add(pencilBody);
  const pencilEraser = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.07, 8), eraserMat), 1.24);
  pencilEraser.position.y = -0.19;
  pencilGroup.add(pencilEraser);
  const pencilTip = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.09, 8), skinMat), 1.24);
  pencilTip.position.y = 0.21;
  pencilGroup.add(pencilTip);
  headGroup.add(pencilGroup);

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

  // Signature Round Vintage Glasses (Kept!)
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

  // Rosy Cheeks & Happy Curious Smile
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

  return {
    root,
    characterGroup,
    bodyGroup,
    headGroup,
    waveArmPivot,
    tinkerArmPivot,
    walkLegLPivot,
    walkLegRPivot,
    eyesGroup,
    casualSeatedMeshes,
    pajamaSeatedMeshes,
    casualStandingMeshes,
    pajamaStandingMeshes,
    casualTorsoMeshes,
    pajamaTorsoMeshes,
  };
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

/* -------------------------------------------------------------------------- */
/* 5. DAYTIME PROGRAMMER DESK TOOLS (Swap seamlessly onto the SAME old desk!) */
/* -------------------------------------------------------------------------- */

export interface ProgrammerDeskRefs {
  monitorGroup: THREE.Group;
  monitorScreenMat: THREE.MeshBasicMaterial;
  codeThemeTextures: THREE.CanvasTexture[];
  laptopGroup: THREE.Group;
  laptopLid: THREE.Group;
  duckGroup: THREE.Group;
  duckBody: THREE.Group;
  duckSparkles: THREE.Group;
  coffeeMailGroup: THREE.Group;
  steamPuffs: { mesh: THREE.Mesh; phase: number; baseX: number; baseZ: number }[];
}

export function createProgrammerDesk3D(): ProgrammerDeskRefs {
  const metalMat = toonMat(0xd5cfc2);
  const darkCaseMat = toonMat(0x2f3542);
  const creamCaseMat = toonMat(0xf5ecd8);
  const keycapMint = toonMat(0x7fd1a8);
  const keycapAmber = toonMat(0xf5cb69);

  /* ---- A. Glowing Code Monitor on Stand (Left-Outer: x = -2.05, z = -0.12) ---- */
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(-2.05, 0, -0.14);
  monitorGroup.rotation.y = 0.28;

  // Stand Base + Neck
  const monBase = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.46), metalMat));
  monBase.position.y = 0.035;
  monBase.castShadow = true;
  monBase.receiveShadow = true;
  monitorGroup.add(monBase);

  const monNeck = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.14), metalMat));
  monNeck.position.set(0, 0.22, -0.06);
  monNeck.castShadow = true;
  monitorGroup.add(monNeck);

  // Cute Chunky Retro-Modern Monitor Bezel
  const bezel = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.88, 0.14), creamCaseMat));
  bezel.position.set(0, 0.78, 0);
  bezel.castShadow = true;
  monitorGroup.add(bezel);

  const codeThemeTextures = CODE_THEMES_3D.map((_, idx) => makeCodeScreenTexture(idx));
  const monitorScreenMat = new THREE.MeshBasicMaterial({ map: codeThemeTextures[0] });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.14, 0.7), monitorScreenMat);
  screenPlane.position.set(0, 0.79, 0.076);
  monitorGroup.add(screenPlane);

  // Cute Little Mechanical Keyboard in front of Monitor
  const kbBase = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.07, 0.34), creamCaseMat));
  kbBase.position.set(0.02, 0.04, 0.44);
  kbBase.rotation.x = 0.08;
  kbBase.castShadow = true;
  monitorGroup.add(kbBase);

  const kbKeys = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.04, 0.24), darkCaseMat));
  kbKeys.position.set(0.02, 0.08, 0.44);
  kbKeys.rotation.x = 0.08;
  monitorGroup.add(kbKeys);

  // Tiny Pastel Accent Keycaps (Esc & Enter!)
  const escKey = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.045, 0.07), keycapAmber));
  escKey.position.set(-0.3, 0.095, 0.37);
  const enterKey = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.07), keycapMint));
  enterKey.position.set(0.3, 0.095, 0.46);
  monitorGroup.add(escKey, enterKey);

  tagInteractive(monitorGroup, 'experiments');

  /* ---- B. Open Cartoon Laptop + Pastel Sticky Notes (Left-Inner: x = -0.78, z = 0.26) ---- */
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.76, 0, 0.28);
  laptopGroup.rotation.y = 0.08;

  // Laptop Base Deck
  const lapBase = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.06, 0.62), metalMat));
  lapBase.position.y = 0.03;
  lapBase.castShadow = true;
  lapBase.receiveShadow = true;
  laptopGroup.add(lapBase);

  const lapKb = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.015, 0.32), darkCaseMat));
  lapKb.position.set(0, 0.065, -0.04);
  laptopGroup.add(lapKb);

  // Articulated Open Laptop Screen Lid (gently bobs on hover!)
  const laptopLid = new THREE.Group();
  laptopLid.position.set(0, 0.06, -0.29);
  laptopLid.rotation.x = -0.24;

  const lidBack = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.58, 0.05), metalMat));
  lidBack.position.set(0, 0.29, 0);
  lidBack.castShadow = true;
  laptopLid.add(lidBack);

  const lapScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.48),
    new THREE.MeshBasicMaterial({ map: codeThemeTextures[1] })
  );
  lapScreen.position.set(0, 0.29, 0.029);
  laptopLid.add(lapScreen);
  laptopGroup.add(laptopLid);

  // Cute Yellow Sticky Note Stack beside Laptop
  const sticky1 = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.24), toonMat(0xfde047)));
  sticky1.position.set(0.56, 0.02, 0.14);
  sticky1.rotation.y = -0.22;
  sticky1.castShadow = true;
  sticky1.receiveShadow = true;
  laptopGroup.add(sticky1);

  tagInteractive(laptopGroup, 'notes');

  /* ---- C. Cute Programmer's Debugging Rubber Duck + Mini Side Tablet (Center-Right: x = 0.62, z = -0.45) ---- */
  const duckGroup = new THREE.Group();
  duckGroup.position.set(0.62, 0, -0.45);
  duckGroup.rotation.y = 0.45;

  // Mini Vertical Tablet / Debug Console Stand behind Duck
  const tabStand = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.34), darkCaseMat));
  tabStand.position.set(-0.18, 0.03, -0.14);
  tabStand.castShadow = true;
  duckGroup.add(tabStand);

  const tablet = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.68, 0.06), darkCaseMat));
  tablet.position.set(-0.18, 0.4, -0.18);
  tablet.rotation.x = -0.14;
  tablet.castShadow = true;
  duckGroup.add(tablet);

  const tabScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.4, 0.58),
    new THREE.MeshBasicMaterial({ map: codeThemeTextures[2] })
  );
  tabScreen.position.set(-0.18, 0.4, -0.145);
  tabScreen.rotation.x = -0.14;
  duckGroup.add(tabScreen);

  // Adorable Chunky Yellow Rubber Duck Buddy sitting in front of Tablet (facing camera so orange beak pops!)
  const duckBody = new THREE.Group();
  duckBody.position.set(0.18, 0, 0.14);
  duckBody.rotation.y = -2.15;
  const duckYellow = toonMat(0xfcd34d);
  const duckOrange = toonMat(0xf97316);
  const inkMat = new THREE.MeshBasicMaterial({ color: INK_HEX });

  const dTorso = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), duckYellow), 1.09);
  dTorso.scale.set(1.15, 0.85, 0.92);
  dTorso.position.set(0, 0.18, 0);
  dTorso.castShadow = true;
  duckBody.add(dTorso);

  const dHead = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 14), duckYellow), 1.1);
  dHead.position.set(0.1, 0.42, 0);
  dHead.castShadow = true;
  duckBody.add(dHead);

  const dBeak = addInkHull(new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.14, 10), duckOrange), 1.16);
  dBeak.rotation.z = -Math.PI / 2;
  dBeak.position.set(0.28, 0.4, 0);
  dBeak.castShadow = true;
  duckBody.add(dBeak);

  // Cute Duck Eyes
  for (const sz of [-0.075, 0.075]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), inkMat);
    eye.position.set(0.22, 0.46, sz);
    duckBody.add(eye);
  }
  duckGroup.add(duckBody);

  // Cute Floating Code/Debug Sparkles above Rubber Duck!
  const duckSparkles = new THREE.Group();
  duckSparkles.position.set(0.18, 0.78, 0.14);
  const spMint = new THREE.MeshBasicMaterial({ color: 0x4ade80 });
  const spSky = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  [
    [-0.12, 0.08, 0, 0.055, spMint],
    [0.14, 0.16, 0.05, 0.048, spSky],
  ].forEach(([sx, sy, sz, r, mat]) => {
    const sp = addInkHull(
      new THREE.Mesh(new THREE.OctahedronGeometry(r as number, 0), mat as THREE.Material),
      1.26
    );
    sp.position.set(sx as number, sy as number, sz as number);
    duckSparkles.add(sp);
  });
  duckGroup.add(duckSparkles);

  tagInteractive(duckGroup, 'duck');

  /* ---- D. Steaming Coffee Mug & Cozy Mail Envelope Tray (Right-Outer: x = 1.92, z = -0.78) ---- */
  const coffeeMailGroup = new THREE.Group();
  coffeeMailGroup.position.set(1.92, 0, -0.78);

  // Ceramic Programmer Coffee Mug
  const mugMat = toonMat(0xe57a65);
  const mugBody = addInkHull(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.36, 16), mugMat), 1.09);
  mugBody.position.set(-0.14, 0.18, 0.08);
  mugBody.castShadow = true;
  coffeeMailGroup.add(mugBody);

  const mugCoffee = new THREE.Mesh(new THREE.CircleGeometry(0.175, 16), toonMat(0x4a2f22));
  mugCoffee.rotation.x = -Math.PI / 2;
  mugCoffee.position.set(-0.14, 0.365, 0.08);
  coffeeMailGroup.add(mugCoffee);

  const mugHandle = addInkHull(new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.032, 8, 16, Math.PI), mugMat), 1.2);
  mugHandle.rotation.z = -Math.PI / 2;
  mugHandle.position.set(0.05, 0.18, 0.08);
  mugHandle.castShadow = true;
  coffeeMailGroup.add(mugHandle);

  // Cute Rising Cartoon Steam Puffs above Coffee Mug!
  const steamPuffs: ProgrammerDeskRefs['steamPuffs'] = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xfffdf5, transparent: true, opacity: 0.72 });
  for (let i = 0; i < 4; i++) {
    const mesh = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.048, 10, 8), steamMat), 1.15);
    const baseX = -0.14 + (i % 2 === 0 ? -0.04 : 0.04);
    const baseZ = 0.08;
    mesh.position.set(baseX, 0.45 + i * 0.14, baseZ);
    coffeeMailGroup.add(mesh);
    steamPuffs.push({ mesh, phase: i * 0.9, baseX, baseZ });
  }

  // Cute Upright Cream Mail Envelope with Red Heart Seal beside Coffee Mug
  const envelope = addInkEdges(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.06), creamCaseMat));
  envelope.position.set(0.24, 0.18, -0.14);
  envelope.rotation.y = -0.35;
  envelope.rotation.z = -0.08;
  envelope.castShadow = true;
  coffeeMailGroup.add(envelope);

  const envSeal = addInkHull(new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), toonMat(0xe55b69)), 1.2);
  envSeal.position.set(0.22, 0.18, -0.1);
  coffeeMailGroup.add(envSeal);

  tagInteractive(coffeeMailGroup, 'contact');

  return {
    monitorGroup,
    monitorScreenMat,
    codeThemeTextures,
    laptopGroup,
    laptopLid,
    duckGroup,
    duckBody,
    duckSparkles,
    coffeeMailGroup,
    steamPuffs,
  };
}
