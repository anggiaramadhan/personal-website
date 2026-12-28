import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  POTION_COLORS_3D,
  createDeskApparatus3D,
  createOldLabDiorama,
  createSeatedScientist3D,
  createVintageLamp3D,
  makeDustSpriteTexture,
} from '../lib/three/labBuilders';

export type LabActionId =
  | 'scientist'
  | 'experiments'
  | 'notes'
  | 'microscope'
  | 'contact'
  | 'lamp'
  | 'chalkboard'
  | 'sprout'
  | 'telescope';

interface OldLabScene3DProps {
  isNight: boolean;
  microscopeLit: boolean;
  flavorIndex: number;
  noteCount: number;
  lampImpulseSeq: number;
  scientistExcited: boolean;
  onAction: (id: LabActionId) => void;
  onMixPotion: () => void;
}

// 3D anchor points for the crisp 2D cartoon pill labels on the diagonal desk & stool
const ANCHOR_CONFIG: { id: string; worldPos: THREE.Vector3 }[] = [
  { id: 'experiments', worldPos: new THREE.Vector3(-2.32, -0.26, 0.72) },
  { id: 'mix', worldPos: new THREE.Vector3(-1.55, 1.44, -0.14) },
  { id: 'notes', worldPos: new THREE.Vector3(-0.68, -0.14, 0.88) },
  { id: 'scientist', worldPos: new THREE.Vector3(0.42, -1.35, 2.28) },
  { id: 'microscope', worldPos: new THREE.Vector3(0.66, -0.08, 0.24) },
  { id: 'contact', worldPos: new THREE.Vector3(1.95, 1.46, -0.78) },
];

export const OldLabScene3D: React.FC<OldLabScene3DProps> = ({
  isNight,
  microscopeLit,
  flavorIndex,
  noteCount,
  lampImpulseSeq,
  scientistExcited,
  onAction,
  onMixPotion,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);

  const labelRefs = useRef<Record<string, HTMLElement | null>>({});

  const stateRef = useRef({
    isNight,
    microscopeLit,
    flavorIndex,
    scientistExcited,
    onAction,
  });
  stateRef.current = { isNight, microscopeLit, flavorIndex, scientistExcited, onAction };

  const lampPhysicsRef = useRef({ angle: 0.05, velocity: 0.42 });
  const sproutBounceRef = useRef(0);
  const chalkBounceRef = useRef(0);
  const telescopeBounceRef = useRef(0);
  const mixBurstRef = useRef(0);
  const sciPopRef = useRef(0);
  const scopeFocusRef = useRef(0);
  const hoveredRef = useRef<string | null>(null);

  useEffect(() => {
    if (lampImpulseSeq > 0) {
      lampPhysicsRef.current.velocity += lampPhysicsRef.current.angle >= 0 ? -1.45 : 1.45;
    }
  }, [lampImpulseSeq]);

  useEffect(() => {
    mixBurstRef.current = 1.0;
  }, [flavorIndex]);

  useEffect(() => {
    scopeFocusRef.current = 1.0;
  }, [microscopeLit]);

  useEffect(() => {
    if (scientistExcited) sciPopRef.current = 1.0;
  }, [scientistExcited]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Flat clean sRGB tone mapping keeps 2D cel-shaded cartoon colors vibrant & true!
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const dayBg = new THREE.Color(0xf4e7ce);
    const nightBg = new THREE.Color(0x231b19);
    scene.background = dayBg.clone();

    // Elevated 3/4 Diagonal Isometric Camera matching the user's sketch:
    // Desk runs diagonally from lower-left -> upper-right; Scientist sits at lower-right!
    const camera = new THREE.PerspectiveCamera(27, 16 / 10, 0.1, 80);
    const baseCamPos = new THREE.Vector3(-7.6, 6.8, 8.9);
    const lookTarget = new THREE.Vector3(0.25, 0.52, 0.25);
    camera.position.copy(baseCamPos);
    camera.lookAt(lookTarget);

    // Clean Cel-Shading Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfff9ea, 0x9c6e4b, 1.35);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d8, 1.55);
    sunLight.position.set(5.8, 7.5, 4.2);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(1024, 1024);
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 26;
    sunLight.shadow.camera.left = -6.5;
    sunLight.shadow.camera.right = 6.5;
    sunLight.shadow.camera.top = 6.5;
    sunLight.shadow.camera.bottom = -4.5;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    // Warm desk pool light in Night Lamp mode
    const warmPoolLight = new THREE.PointLight(0xffd278, 0.1, 8.5, 1.4);
    warmPoolLight.position.set(0.15, 1.9, 0.45);
    scene.add(warmPoolLight);

    // Build Cel-Shaded 2D-Toon Isometric Diorama
    const room = createOldLabDiorama();
    scene.add(room.group);

    const lamp = createVintageLamp3D();
    scene.add(lamp.pivot);

    const scientist = createSeatedScientist3D();
    scene.add(scientist.root);

    const desk = createDeskApparatus3D();
    scene.add(desk.apparatusGroup, desk.notesGroup, desk.microscopeGroup, desk.bottleGroup);

    // Subtle 2D-style floating dust motes
    const dustCount = 42;
    const dustPositions = new Float32Array(dustCount * 3);
    const dustSeeds = new Float32Array(dustCount);
    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 6.5;
      dustPositions[i * 3 + 1] = 0.2 + Math.random() * 3.4;
      dustPositions[i * 3 + 2] = -1.8 + Math.random() * 4.2;
      dustSeeds[i] = Math.random() * Math.PI * 2;
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.13,
      map: makeDustSpriteTexture(),
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    });
    scene.add(new THREE.Points(dustGeo, dustMat));

    // Responsive Framing (dynamically fits full diagonal desk + Scientist on phones, tablets & desktops!)
    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(1, rect.width);
      const h = Math.max(1, rect.height);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;

      const aspectRatio = w / h;
      const isPortrait = aspectRatio < 0.85;
      camera.fov = isPortrait ? 32 : 27;

      const baseDist = Math.hypot(-7.6, 6.8, 8.9);
      const desiredHalfWidth = isPortrait ? 3.55 : 4.25;
      const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
      const requiredDist = desiredHalfWidth / (tanHalfFov * Math.max(0.42, aspectRatio));
      const scaleDist = Math.max(1.0, requiredDist / baseDist);

      baseCamPos.set(-7.6 * scaleDist, 6.8 * scaleDist, 8.9 * scaleDist);
      lookTarget.set(isPortrait ? -0.12 : 0.25, isPortrait ? 0.55 : 0.52, isPortrait ? 0.3 : 0.25);
      camera.updateProjectionMatrix();
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(container);

    // Raycasting & Smooth Mouse Parallax
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);
    const interactiveRoots = [
      scientist.root,
      lamp.pivot,
      desk.apparatusGroup,
      desk.notesGroup,
      desk.microscopeGroup,
      desk.bottleGroup,
      room.chalkboard,
      room.sproutGroup,
      room.telescopeGroup,
    ];

    const pickInteractive = (clientX: number, clientY: number): LabActionId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);
      const hits = raycaster.intersectObjects(interactiveRoots, true);
      for (const hit of hits) {
        if (hit.object === lamp.beamMesh || hit.object.userData.isOutline) continue;
        const id = hit.object.userData.interactiveId as LabActionId | undefined;
        if (id) return id;
      }
      return null;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      pointerNdc.y = Math.max(-1, Math.min(1, -((e.clientY - rect.top) / rect.height) * 2 + 1));

      const hit = pickInteractive(e.clientX, e.clientY);
      if (hit !== hoveredRef.current) {
        hoveredRef.current = hit;
        setHoveredId(hit);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const hit = pickInteractive(e.clientX, e.clientY);
      if (!hit) return;
      if (hit === 'sprout') sproutBounceRef.current = 1.0;
      if (hit === 'chalkboard') chalkBounceRef.current = 1.0;
      if (hit === 'telescope') telescopeBounceRef.current = 1.0;
      if (hit === 'scientist') sciPopRef.current = 1.0;
      if (hit === 'lamp') {
        lampPhysicsRef.current.velocity += lampPhysicsRef.current.angle >= 0 ? -1.55 : 1.55;
      }
      stateRef.current.onAction(hit);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Main Render Loop (Smooth camera + 2D "on-2s" stepped cel animation!)
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let nightBlend = stateRef.current.isNight ? 1 : 0;
    let scopeGlow = stateRef.current.microscopeLit ? 1 : 0;
    let lastWallNight = false;
    const projVec = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // 14 FPS quantized 2D cartoon animation beat ("animated on 2s" feel!)
      const t2d = Math.floor(elapsed * 14) / 14;

      const {
        isNight: nightTarget,
        microscopeLit: scopeTarget,
        flavorIndex: fIdx,
        scientistExcited: excited,
      } = stateRef.current;

      // 1. Day <-> Cozy Night Lamp Transition
      const targetNight = nightTarget ? 1 : 0;
      nightBlend += (targetNight - nightBlend) * Math.min(1, dt * 4.5);

      if (nightTarget !== lastWallNight) {
        lastWallNight = nightTarget;
        room.wallMat.map = nightTarget ? room.nightWallTex : room.dayWallTex;
        room.wallMat.needsUpdate = true;
        room.windowSkyMat.map = nightTarget ? room.nightSkyTex : room.daySkyTex;
        room.windowSkyMat.needsUpdate = true;
      }

      const bgColor = dayBg.clone().lerp(nightBg, nightBlend);
      scene.background = bgColor;

      hemiLight.intensity = THREE.MathUtils.lerp(1.32, 0.4, nightBlend);
      sunLight.intensity = THREE.MathUtils.lerp(1.42, 0.12, nightBlend);
      lamp.spotLight.intensity = THREE.MathUtils.lerp(0.0, 9.8, nightBlend);
      lamp.bulbMat.color.copy(
        new THREE.Color(0xf6ebc6).lerp(new THREE.Color(0xfff1a6), nightBlend)
      );
      (lamp.beamMesh.material as THREE.MeshBasicMaterial).opacity = THREE.MathUtils.lerp(
        0.0,
        0.13,
        nightBlend
      );
      warmPoolLight.intensity = THREE.MathUtils.lerp(0.08, 0.9, nightBlend);
      dustMat.opacity = THREE.MathUtils.lerp(0.32, 0.8, nightBlend);

      // 2. Subtle Isometric Camera Parallax
      smoothPointer.x += (pointerNdc.x - smoothPointer.x) * Math.min(1, dt * 5);
      smoothPointer.y += (pointerNdc.y - smoothPointer.y) * Math.min(1, dt * 5);
      camera.position.x = baseCamPos.x + smoothPointer.x * 0.38;
      camera.position.y = baseCamPos.y + smoothPointer.y * 0.22;
      camera.position.z = baseCamPos.z - smoothPointer.x * 0.22;
      camera.lookAt(lookTarget);

      // 3. Swinging Vintage Hanging Lamp Pendulum
      const lp = lampPhysicsRef.current;
      const lampAccel = -14.0 * Math.sin(lp.angle) - 1.35 * lp.velocity;
      lp.velocity += lampAccel * dt;
      lp.angle += lp.velocity * dt;
      lamp.pivot.rotation.z = lp.angle + Math.sin(t2d * 1.2) * 0.014;

      // 4. 2D-Style Stepped Animation on the Seated Cartoon Scientist!
      const sciHovered = hoveredRef.current === 'scientist';
      const isEngaged = sciHovered || excited;

      // Cute 2D squash-and-stretch pop when excited/clicked
      sciPopRef.current = Math.max(0, sciPopRef.current - dt * 2.8);
      const pop = Math.sin(sciPopRef.current * Math.PI) * 0.1;
      scientist.bodyGroup.scale.set(1 - pop * 0.6, 1 + pop, 1 - pop * 0.6);
      scientist.bodyGroup.position.y = 0.78 + Math.sin(t2d * 2.6) * 0.032;

      // Head turns happily toward the viewer when engaged, or glances between desk & viewer!
      const targetHeadY = isEngaged ? -0.42 : -0.18 + smoothPointer.x * 0.3;
      const targetHeadX = isEngaged ? -0.14 : 0.04 - smoothPointer.y * 0.12;
      scientist.headGroup.rotation.y += (targetHeadY - scientist.headGroup.rotation.y) * Math.min(1, dt * 7);
      scientist.headGroup.rotation.x += (targetHeadX - scientist.headGroup.rotation.x) * Math.min(1, dt * 7);
      scientist.headGroup.rotation.z = Math.sin(t2d * 1.8) * 0.04;

      // Snappy 2D Cartoon Blink
      const blinkCycle = t2d % 3.6;
      scientist.eyesGroup.scale.y = blinkCycle > 3.45 ? 0.12 : 1.0;

      // Left hand waves happily on hover/click; right hand gently tinkers on the desk!
      scientist.waveArmPivot.rotation.z = isEngaged
        ? Math.sin(t2d * 10.5) * 0.34
        : Math.sin(t2d * 2.2) * 0.05;
      scientist.tinkerArmPivot.rotation.x = Math.sin(t2d * 3.8) * 0.09;

      // 5. Bubbling Flask Apparatus (2D-stepped bubble rise + color swap!)
      const flavor = POTION_COLORS_3D[fIdx % POTION_COLORS_3D.length];
      desk.potionMat.color.lerp(new THREE.Color(flavor.hex), Math.min(1, dt * 7));
      desk.potionMat.emissive.lerp(new THREE.Color(flavor.emissive), Math.min(1, dt * 7));

      mixBurstRef.current = Math.max(0, mixBurstRef.current - dt * 1.5);
      const appHovered = hoveredRef.current === 'experiments';
      desk.apparatusGroup.position.y += ((appHovered ? 0.11 : 0) - desk.apparatusGroup.position.y) * Math.min(1, dt * 11);

      const bubbleBoost = appHovered ? 1.8 : 1 + mixBurstRef.current * 1.6;
      for (const b of desk.bubbles) {
        const cyc = ((t2d * b.speed * bubbleBoost + b.phase) % 1.0 + 1.0) % 1.0;
        b.mesh.position.y = 0.4 + cyc * 1.12;
        b.mesh.position.x = b.baseX + Math.sin(t2d * 3.5 + b.phase) * 0.035;
        const sc = Math.sin(cyc * Math.PI) * 1.05;
        b.mesh.scale.setScalar(Math.max(0.01, sc));
      }

      // 6. Weathered Field Notes & Bobbing Feather Quill
      const notesHovered = hoveredRef.current === 'notes';
      desk.notesGroup.position.y += ((notesHovered ? 0.11 : 0) - desk.notesGroup.position.y) * Math.min(1, dt * 11);
      desk.quillGroup.rotation.z = Math.sin(t2d * (notesHovered ? 7.5 : 2.2)) * (notesHovered ? 0.16 : 0.05);

      // 7. Antique Brass Microscope (Focus Dial Spin, Barrel Slide & Glowing Specimen!)
      const scopeHovered = hoveredRef.current === 'microscope';
      scopeFocusRef.current = Math.max(0, scopeFocusRef.current - dt * 1.9);
      const focusPulse = Math.sin(scopeFocusRef.current * Math.PI);
      const targetGlow = scopeTarget ? 1 : 0;
      scopeGlow += (targetGlow - scopeGlow) * Math.min(1, dt * 8);

      // Cute 2D squash-and-stretch pop on tap + hover lift
      desk.microscopeGroup.position.y +=
        ((scopeHovered ? 0.1 : 0) - desk.microscopeGroup.position.y) * Math.min(1, dt * 11);
      desk.microscopeGroup.scale.set(
        1 - focusPulse * 0.08,
        1 + focusPulse * 0.1,
        1 - focusPulse * 0.08
      );
      // Spin brass focus knob & gently slide optical barrel when focusing
      desk.microscopeKnob.rotation.y = t2d * (scopeTarget ? 1.4 : 0.2) + scopeFocusRef.current * 4.5;
      desk.microscopeBarrel.position.y =
        0.94 + Math.sin(t2d * 2.2) * (scopeTarget ? 0.025 : 0.006) + focusPulse * 0.06;

      desk.specimenGlowMat.color.copy(
        new THREE.Color(0x4a5d54).lerp(new THREE.Color(0x74f5b4), scopeGlow)
      );
      (desk.specimenBeam.material as THREE.MeshBasicMaterial).opacity = scopeGlow * 0.34;
      desk.specimenBeam.visible = scopeGlow > 0.03;

      desk.microscopeSparkles.scale.setScalar(Math.max(0.001, scopeGlow));
      desk.microscopeSparkles.visible = scopeGlow > 0.03;
      desk.microscopeSparkles.position.y = 1.48 + Math.sin(t2d * 2.8) * 0.05;
      desk.microscopeSparkles.rotation.y = t2d * 1.9;
      desk.microscopeSparkles.children.forEach((sp, idx) => {
        sp.rotation.x = t2d * 2.2 + idx;
      });

      // 8. Corked Message Bottle + Sparkles
      const bottleHovered = hoveredRef.current === 'contact';
      desk.bottleGroup.position.y += ((bottleHovered ? 0.11 : 0) - desk.bottleGroup.position.y) * Math.min(1, dt * 11);
      desk.bottleGroup.rotation.z = bottleHovered ? Math.sin(t2d * 9) * 0.09 : Math.sin(t2d * 1.6) * 0.02;
      desk.bottleSparkles.position.y = Math.sin(t2d * 3.2) * 0.06;
      desk.bottleSparkles.rotation.y = t2d * (bottleHovered ? 3.5 : 1.2);

      // 9. Sprout & Chalkboard Playful 2D Bounce
      if (sproutBounceRef.current > 0) {
        sproutBounceRef.current = Math.max(0, sproutBounceRef.current - dt * 2.5);
        const s = sproutBounceRef.current;
        room.sproutGroup.rotation.z = Math.sin(s * Math.PI * 4) * 0.28 * s;
        room.sproutGroup.scale.set(1 + s * 0.16, 1 - s * 0.14, 1 + s * 0.16);
      } else {
        room.sproutGroup.rotation.z = Math.sin(t2d * 2) * 0.035;
        room.sproutGroup.scale.set(1, 1, 1);
      }

      if (chalkBounceRef.current > 0) {
        chalkBounceRef.current = Math.max(0, chalkBounceRef.current - dt * 2.6);
        room.chalkboard.rotation.z = 0.025 + Math.sin(chalkBounceRef.current * Math.PI * 3) * 0.06 * chalkBounceRef.current;
      }

      // Little Brass Telescope aimed at the Window (gentle sky-scan & star sparkles!)
      const teleHovered = hoveredRef.current === 'telescope';
      telescopeBounceRef.current = Math.max(0, telescopeBounceRef.current - dt * 2.0);
      const telePop = Math.sin(telescopeBounceRef.current * Math.PI);
      room.telescopeGroup.scale.set(
        1 - telePop * 0.07,
        1 + telePop * 0.1,
        1 - telePop * 0.07
      );
      room.telescopeTubePivot.rotation.y =
        Math.sin(t2d * (teleHovered ? 3.8 : 0.9)) * (teleHovered ? 0.14 : 0.04) +
        Math.sin(telescopeBounceRef.current * Math.PI * 2) * 0.12;
      room.telescopeTubePivot.rotation.x = Math.cos(t2d * 1.1) * 0.03;

      const starScale = nightBlend > 0.3 || teleHovered || telescopeBounceRef.current > 0.05 ? 1 : 0.45;
      room.telescopeStars.scale.setScalar(starScale + telePop * 0.35);
      room.telescopeStars.rotation.z = t2d * 1.8;
      room.telescopeStars.children.forEach((st, idx) => {
        st.rotation.y = t2d * 2.4 + idx;
      });

      // 10. Drifting 2D Dust Motes
      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const y = posAttr.getY(i) + dt * 0.05;
        posAttr.setY(i, y > 3.8 ? 0.2 : y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(t2d * 0.8 + dustSeeds[i]) * dt * 0.04);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);

      // 11. Project 3D Desk & Scientist Anchors -> Screen-Space 2D Cartoon Pills (clamped inside viewport!)
      const rect = renderer.domElement.getBoundingClientRect();
      for (const anchor of ANCHOR_CONFIG) {
        const el = labelRefs.current[anchor.id];
        if (!el) continue;
        projVec.copy(anchor.worldPos).project(camera);
        const rawX = (projVec.x * 0.5 + 0.5) * rect.width;
        const rawY = (-projVec.y * 0.5 + 0.5) * rect.height;
        const halfW = (el.offsetWidth || 84) * 0.5;
        const sx = Math.max(halfW + 10, Math.min(rect.width - halfW - 10, rawX));
        const sy = Math.max(76, Math.min(rect.height - 86, rawY));
        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        el.style.opacity = '1';
      }

      rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglError) {
    return (
      <div className="flex h-full w-full items-center justify-center p-8 text-center">
        <div className="cartoon-card max-w-md rounded-3xl p-6">
          <p className="font-display text-lg font-bold">WebGL is unavailable in this browser.</p>
          <p className="mt-2 text-sm text-[var(--lab-ink-muted)]">
            Use the top navigation pills to explore About, Notes, Apparatus, and Say Hi!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ cursor: hoveredId ? 'pointer' : 'default' }}
      className="relative h-full w-full overflow-hidden select-none"
    >
      {/* 3D-Projected Crisp Cartoon Desk & Scientist Label Pills */}
      <button
        ref={(el) => {
          labelRefs.current.experiments = el;
        }}
        type="button"
        onClick={() => onAction('experiments')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap sm:px-3.5 sm:py-1 sm:text-sm ${
          hoveredId === 'experiments' ? 'scale-105 bg-amber-200 text-[#2c211b]' : ''
        }`}
      >
        Apparatus
      </button>

      <button
        ref={(el) => {
          labelRefs.current.mix = el;
        }}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onMixPotion();
        }}
        style={{ opacity: 0 }}
        className="cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b]"
        title="Mix potion color!"
      >
        Mix! ✨
      </button>

      <button
        ref={(el) => {
          labelRefs.current.notes = el;
        }}
        type="button"
        onClick={() => onAction('notes')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap sm:px-3.5 sm:py-1 sm:text-sm ${
          hoveredId === 'notes' ? 'scale-105 bg-amber-200 text-[#2c211b]' : ''
        }`}
      >
        Notes ({noteCount})
      </button>

      <button
        ref={(el) => {
          labelRefs.current.scientist = el;
        }}
        type="button"
        onClick={() => onAction('scientist')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-100 px-4 py-1 font-display text-xs font-bold whitespace-nowrap text-[#2c211b] sm:text-sm ${
          hoveredId === 'scientist' ? 'scale-105 bg-amber-200' : ''
        }`}
      >
        About Me 👋
      </button>

      <button
        ref={(el) => {
          labelRefs.current.microscope = el;
        }}
        type="button"
        onClick={() => onAction('microscope')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b] sm:px-3.5 sm:py-1 sm:text-sm ${
          hoveredId === 'microscope' ? 'scale-105' : ''
        }`}
      >
        {microscopeLit ? 'Microscope 🔬' : 'Focus Lens 🔬'}
      </button>

      <button
        ref={(el) => {
          labelRefs.current.contact = el;
        }}
        type="button"
        onClick={() => onAction('contact')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full px-3.5 py-1 font-display text-xs font-bold whitespace-nowrap sm:text-sm ${
          hoveredId === 'contact' ? 'scale-105 bg-amber-200 text-[#2c211b]' : ''
        }`}
      >
        Say Hi! 💌
      </button>
    </div>
  );
};
