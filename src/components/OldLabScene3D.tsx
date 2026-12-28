import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  POTION_COLORS_3D,
  createDeskApparatus3D,
  createOldLabDiorama,
  createProgrammerDesk3D,
  createSeatedScientist3D,
  createVintageLamp3D,
  makeDustSpriteTexture,
} from '../lib/three/labBuilders';

export type LabActionId =
  | 'scientist'
  | 'experiments'
  | 'notes'
  | 'microscope'
  | 'duck'
  | 'contact'
  | 'lamp'
  | 'chalkboard'
  | 'sprout'
  | 'telescope'
  | 'windowPlant';

interface OldLabScene3DProps {
  isNight: boolean;
  hasPulledLamp: boolean;
  microscopeLit: boolean;
  flavorIndex: number;
  codeThemeIndex: number;
  noteCount: number;
  lampImpulseSeq: number;
  scientistExcited: boolean;
  onAction: (id: LabActionId) => void;
  onQuickDeskAction: () => void;
}

// 3D anchor points for the crisp 2D cartoon pill labels on the diagonal desk & stool
const ANCHOR_CONFIG: { id: string; worldPos: THREE.Vector3 }[] = [
  { id: 'experiments', worldPos: new THREE.Vector3(-2.32, -0.26, 0.72) },
  { id: 'quickAction', worldPos: new THREE.Vector3(-1.55, 1.44, -0.14) },
  { id: 'notes', worldPos: new THREE.Vector3(-0.68, -0.14, 0.88) },
  { id: 'scientist', worldPos: new THREE.Vector3(0.42, -1.35, 2.28) },
  { id: 'curiosityTool', worldPos: new THREE.Vector3(0.66, -0.08, 0.24) },
  { id: 'contact', worldPos: new THREE.Vector3(1.95, 1.46, -0.78) },
  { id: 'telescopePeek', worldPos: new THREE.Vector3(3.38, 0.32, 0.62) },
];

export const OldLabScene3D: React.FC<OldLabScene3DProps> = ({
  isNight,
  hasPulledLamp,
  microscopeLit,
  flavorIndex,
  codeThemeIndex,
  noteCount,
  lampImpulseSeq,
  scientistExcited,
  onAction,
  onQuickDeskAction,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [webglError, setWebglError] = useState(false);

  const labelRefs = useRef<Record<string, HTMLElement | null>>({});

  const stateRef = useRef({
    isNight,
    hasPulledLamp,
    microscopeLit,
    flavorIndex,
    codeThemeIndex,
    scientistExcited,
    onAction,
  });
  stateRef.current = {
    isNight,
    hasPulledLamp,
    microscopeLit,
    flavorIndex,
    codeThemeIndex,
    scientistExcited,
    onAction,
  };

  const lampPhysicsRef = useRef({ angle: 0.09, velocity: 0.72 });
  const sproutBounceRef = useRef(0);
  const chalkBounceRef = useRef(0);
  const telescopeBounceRef = useRef(0);
  const plantBounceRef = useRef(0);
  const duckBounceRef = useRef(0);
  const mixBurstRef = useRef(0);
  const sciPopRef = useRef(0);
  const scopeFocusRef = useRef(0);
  const hoveredRef = useRef<string | null>(null);

  useEffect(() => {
    if (lampImpulseSeq > 0) {
      lampPhysicsRef.current.velocity += lampPhysicsRef.current.angle >= 0 ? -1.45 : 1.45;
      sciPopRef.current = 1.0;
    }
  }, [lampImpulseSeq]);

  useEffect(() => {
    mixBurstRef.current = 1.0;
  }, [flavorIndex, codeThemeIndex]);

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

    const camera = new THREE.PerspectiveCamera(27, 16 / 10, 0.1, 80);
    const baseCamPos = new THREE.Vector3(-7.6, 6.8, 8.9);
    const lookTarget = new THREE.Vector3(0.25, 0.52, 0.25);
    camera.position.copy(baseCamPos);
    camera.lookAt(lookTarget);

    // Clean Cel-Shading Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfff9ea, 0x9c6e4b, 1.32);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff4d8, 1.42);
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

    const warmPoolLight = new THREE.PointLight(0xffd278, 0.08, 8.5, 1.4);
    warmPoolLight.position.set(0.15, 1.9, 0.45);
    scene.add(warmPoolLight);

    // Build Shared Old Room, Lamp, Character, Night Science Desk, and Day Programmer Desk!
    const room = createOldLabDiorama();
    scene.add(room.group);

    const lamp = createVintageLamp3D();
    scene.add(lamp.pivot);

    const scientist = createSeatedScientist3D();
    scene.add(scientist.root);

    const scienceDesk = createDeskApparatus3D();
    scene.add(
      scienceDesk.apparatusGroup,
      scienceDesk.notesGroup,
      scienceDesk.microscopeGroup,
      scienceDesk.bottleGroup
    );

    const progDesk = createProgrammerDesk3D();
    scene.add(
      progDesk.monitorGroup,
      progDesk.laptopGroup,
      progDesk.duckGroup,
      progDesk.coffeeMailGroup
    );

    // Initial visibility matched to Day (Programmer) vs Night (Scientist)
    const initNight = stateRef.current.isNight;
    const setModeVisibility = (nightMode: boolean) => {
      scientist.casualOutfitMeshes.forEach((m) => (m.visible = !nightMode));
      scientist.pajamaOutfitMeshes.forEach((m) => (m.visible = nightMode));
      room.wallMat.map = nightMode ? room.nightWallTex : room.dayWallTex;
      room.wallMat.needsUpdate = true;
      room.windowSkyMat.map = nightMode ? room.nightSkyTex : room.daySkyTex;
      room.windowSkyMat.needsUpdate = true;
      room.chalkboardSlateMat.map = nightMode ? room.nightChalkTex : room.dayChalkTex;
      room.chalkboardSlateMat.needsUpdate = true;
    };
    setModeVisibility(initNight);

    // Floating 2D Dust Motes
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

    // Responsive Framing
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

    // Raycasting & Smooth Mouse Parallax (dynamically picks only active mode's visible props!)
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const smoothPointer = new THREE.Vector2(0, 0);

    const pickInteractive = (clientX: number, clientY: number): LabActionId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(new THREE.Vector2(nx, ny), camera);

      const roots = stateRef.current.isNight
        ? [
            scientist.root,
            lamp.pivot,
            scienceDesk.apparatusGroup,
            scienceDesk.notesGroup,
            scienceDesk.microscopeGroup,
            scienceDesk.bottleGroup,
            room.chalkboard,
            room.sproutGroup,
            room.telescopeGroup,
          ]
        : [
            scientist.root,
            lamp.pivot,
            progDesk.monitorGroup,
            progDesk.laptopGroup,
            progDesk.duckGroup,
            progDesk.coffeeMailGroup,
            room.chalkboard,
            room.sproutGroup,
            room.dayWindowPlantGroup,
          ];

      const hits = raycaster.intersectObjects(roots, true);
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
      if (hit === 'windowPlant') plantBounceRef.current = 1.0;
      if (hit === 'duck') duckBounceRef.current = 1.0;
      if (hit === 'scientist') sciPopRef.current = 1.0;
      if (hit === 'lamp') {
        lampPhysicsRef.current.velocity += lampPhysicsRef.current.angle >= 0 ? -1.55 : 1.55;
      }
      stateRef.current.onAction(hit);
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);

    // Main Render Loop
    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;
    let nightBlend = initNight ? 1 : 0;
    let dayPropScale = initNight ? 0 : 1;
    let nightPropScale = initNight ? 1 : 0;
    let scopeGlow = stateRef.current.microscopeLit ? 1 : 0;
    let lastNightFlag = initNight;
    let lastCodeTheme = stateRef.current.codeThemeIndex;
    let hintVisibility = stateRef.current.hasPulledLamp ? 0 : 1;
    const projVec = new THREE.Vector3();
    const pullWorldVec = new THREE.Vector3();

    const animate = (now: number) => {
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;

      // 14 FPS 2D cartoon animation cadence ("animated on 2s")
      const t2d = Math.floor(elapsed * 14) / 14;

      const {
        isNight: nightTarget,
        hasPulledLamp: pulledLamp,
        microscopeLit: scopeTarget,
        flavorIndex: fIdx,
        codeThemeIndex: cIdx,
        scientistExcited: excited,
      } = stateRef.current;

      // 1. Day (Programmer) <-> Night (Scientist) Mode Transition!
      const targetNight = nightTarget ? 1 : 0;
      nightBlend += (targetNight - nightBlend) * Math.min(1, dt * 5.2);

      if (nightTarget !== lastNightFlag) {
        lastNightFlag = nightTarget;
        setModeVisibility(nightTarget);
      }

      if (cIdx !== lastCodeTheme) {
        lastCodeTheme = cIdx;
        progDesk.monitorScreenMat.map =
          progDesk.codeThemeTextures[cIdx % progDesk.codeThemeTextures.length];
        progDesk.monitorScreenMat.needsUpdate = true;
      }

      // Snappy 2D cartoon pop-in / pop-out scales for Day Programmer vs Night Scientist props!
      const targetDayScale = nightTarget ? 0 : 1;
      const targetNightScale = nightTarget ? 1 : 0;
      dayPropScale += (targetDayScale - dayPropScale) * Math.min(1, dt * 10);
      nightPropScale += (targetNightScale - nightPropScale) * Math.min(1, dt * 10);

      const showDay = dayPropScale > 0.025;
      const showNight = nightPropScale > 0.025;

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

      // 3. Swinging Vintage Hanging Lamp Pendulum + Pull-Chain Affordance Cue!
      const lp = lampPhysicsRef.current;
      const lampAccel = -14.0 * Math.sin(lp.angle) - 1.35 * lp.velocity;
      lp.velocity += lampAccel * dt;
      lp.angle += lp.velocity * dt;
      lamp.pivot.rotation.z = lp.angle + Math.sin(t2d * 1.2) * 0.014;

      const lampHovered = hoveredRef.current === 'lamp';
      hintVisibility += ((pulledLamp ? 0 : 1) - hintVisibility) * Math.min(1, dt * 7);

      // Tactile pull-down tug on hover + gentle inviting bob before first pull
      const targetPullY = lampHovered ? -0.11 : !pulledLamp ? Math.sin(t2d * 3.8) * 0.04 : 0;
      lamp.pullChainGroup.position.y += (targetPullY - lamp.pullChainGroup.position.y) * Math.min(1, dt * 12);

      const targetBeadScale = lampHovered ? 1.24 : !pulledLamp ? 1 + Math.sin(t2d * 4.2) * 0.08 : 1;
      lamp.pullWeight.scale.setScalar(targetBeadScale);

      // Pulsing cartoon ring & twinkling sparkle around the pull bead until first pull
      lamp.pullHintGroup.visible = hintVisibility > 0.03;
      if (lamp.pullHintGroup.visible) {
        const pulsePhase = (elapsed * 0.85) % 1;
        const ringScale = (0.75 + pulsePhase * 1.15) * hintVisibility;
        lamp.pullHintRing.scale.setScalar(ringScale);
        (lamp.pullHintRing.material as THREE.MeshBasicMaterial).opacity =
          (1 - pulsePhase) * 0.78 * hintVisibility;
        lamp.pullHintGroup.rotation.z = Math.sin(t2d * 2.8) * 0.16;
      }

      // 4. 2D-Stepped Animation on the Seated Character (Casual Day / Pajama Night!)
      const sciHovered = hoveredRef.current === 'scientist';
      const isEngaged = sciHovered || excited;

      sciPopRef.current = Math.max(0, sciPopRef.current - dt * 2.8);
      const pop = Math.sin(sciPopRef.current * Math.PI) * 0.11;
      scientist.bodyGroup.scale.set(1 - pop * 0.6, 1 + pop, 1 - pop * 0.6);
      scientist.bodyGroup.position.y = 0.78 + Math.sin(t2d * 2.6) * 0.032;

      const targetHeadY = isEngaged ? -0.42 : -0.18 + smoothPointer.x * 0.3;
      const targetHeadX = isEngaged ? -0.14 : 0.04 - smoothPointer.y * 0.12;
      scientist.headGroup.rotation.y += (targetHeadY - scientist.headGroup.rotation.y) * Math.min(1, dt * 7);
      scientist.headGroup.rotation.x += (targetHeadX - scientist.headGroup.rotation.x) * Math.min(1, dt * 7);
      scientist.headGroup.rotation.z = Math.sin(t2d * 1.8) * 0.04;

      const blinkCycle = t2d % 3.6;
      scientist.eyesGroup.scale.y = blinkCycle > 3.45 ? 0.12 : 1.0;

      scientist.waveArmPivot.rotation.z = isEngaged
        ? Math.sin(t2d * 10.5) * 0.34
        : Math.sin(t2d * 2.2) * 0.05;
      // Faster cute typing hand motion by day, gentle stirring/tinkering by night!
      scientist.tinkerArmPivot.rotation.x = nightTarget
        ? Math.sin(t2d * 3.6) * 0.09
        : Math.sin(t2d * 8.5) * 0.075;

      // 5. NIGHT SCIENTIST DESK PROPS (Flask, Leather Notes, Microscope, Bottle, Telescope)
      scienceDesk.apparatusGroup.visible = showNight;
      scienceDesk.notesGroup.visible = showNight;
      scienceDesk.microscopeGroup.visible = showNight;
      scienceDesk.bottleGroup.visible = showNight;
      room.telescopeGroup.visible = showNight;

      if (showNight) {
        const ns = nightPropScale;
        const flavor = POTION_COLORS_3D[fIdx % POTION_COLORS_3D.length];
        scienceDesk.potionMat.color.lerp(new THREE.Color(flavor.hex), Math.min(1, dt * 7));
        scienceDesk.potionMat.emissive.lerp(new THREE.Color(flavor.emissive), Math.min(1, dt * 7));

        mixBurstRef.current = Math.max(0, mixBurstRef.current - dt * 1.5);
        const appHovered = hoveredRef.current === 'experiments';
        scienceDesk.apparatusGroup.scale.setScalar(ns);
        scienceDesk.apparatusGroup.position.y +=
          ((appHovered ? 0.11 : 0) - scienceDesk.apparatusGroup.position.y) * Math.min(1, dt * 11);

        const bubbleBoost = appHovered ? 1.8 : 1 + mixBurstRef.current * 1.6;
        for (const b of scienceDesk.bubbles) {
          const cyc = ((t2d * b.speed * bubbleBoost + b.phase) % 1.0 + 1.0) % 1.0;
          b.mesh.position.y = 0.4 + cyc * 1.12;
          b.mesh.position.x = b.baseX + Math.sin(t2d * 3.5 + b.phase) * 0.035;
          b.mesh.scale.setScalar(Math.max(0.01, Math.sin(cyc * Math.PI) * 1.05));
        }

        const notesHovered = hoveredRef.current === 'notes';
        scienceDesk.notesGroup.scale.setScalar(ns);
        scienceDesk.notesGroup.position.y +=
          ((notesHovered ? 0.11 : 0) - scienceDesk.notesGroup.position.y) * Math.min(1, dt * 11);
        scienceDesk.quillGroup.rotation.z =
          Math.sin(t2d * (notesHovered ? 7.5 : 2.2)) * (notesHovered ? 0.16 : 0.05);

        const scopeHovered = hoveredRef.current === 'microscope';
        scopeFocusRef.current = Math.max(0, scopeFocusRef.current - dt * 1.9);
        const focusPulse = Math.sin(scopeFocusRef.current * Math.PI);
        scopeGlow += ((scopeTarget ? 1 : 0) - scopeGlow) * Math.min(1, dt * 8);

        scienceDesk.microscopeGroup.position.y +=
          ((scopeHovered ? 0.1 : 0) - scienceDesk.microscopeGroup.position.y) * Math.min(1, dt * 11);
        scienceDesk.microscopeGroup.scale.set(
          ns * (1 - focusPulse * 0.08),
          ns * (1 + focusPulse * 0.1),
          ns * (1 - focusPulse * 0.08)
        );
        scienceDesk.microscopeKnob.rotation.y =
          t2d * (scopeTarget ? 1.4 : 0.2) + scopeFocusRef.current * 4.5;
        scienceDesk.microscopeBarrel.position.y =
          0.94 + Math.sin(t2d * 2.2) * (scopeTarget ? 0.025 : 0.006) + focusPulse * 0.06;
        scienceDesk.specimenGlowMat.color.copy(
          new THREE.Color(0x4a5d54).lerp(new THREE.Color(0x74f5b4), scopeGlow)
        );
        (scienceDesk.specimenBeam.material as THREE.MeshBasicMaterial).opacity = scopeGlow * 0.34;
        scienceDesk.specimenBeam.visible = scopeGlow > 0.03;
        scienceDesk.microscopeSparkles.scale.setScalar(Math.max(0.001, scopeGlow));
        scienceDesk.microscopeSparkles.visible = scopeGlow > 0.03;
        scienceDesk.microscopeSparkles.position.y = 1.48 + Math.sin(t2d * 2.8) * 0.05;
        scienceDesk.microscopeSparkles.rotation.y = t2d * 1.9;

        const bottleHovered = hoveredRef.current === 'contact';
        scienceDesk.bottleGroup.scale.setScalar(ns);
        scienceDesk.bottleGroup.position.y +=
          ((bottleHovered ? 0.11 : 0) - scienceDesk.bottleGroup.position.y) * Math.min(1, dt * 11);
        scienceDesk.bottleGroup.rotation.z = bottleHovered
          ? Math.sin(t2d * 9) * 0.09
          : Math.sin(t2d * 1.6) * 0.02;
        scienceDesk.bottleSparkles.position.y = Math.sin(t2d * 3.2) * 0.06;
        scienceDesk.bottleSparkles.rotation.y = t2d * (bottleHovered ? 3.5 : 1.2);

        const teleHovered = hoveredRef.current === 'telescope';
        telescopeBounceRef.current = Math.max(0, telescopeBounceRef.current - dt * 2.0);
        const telePop = Math.sin(telescopeBounceRef.current * Math.PI);
        room.telescopeGroup.scale.set(
          ns * (1 - telePop * 0.07),
          ns * (1 + telePop * 0.1),
          ns * (1 - telePop * 0.07)
        );
        room.telescopeTubePivot.rotation.y =
          Math.sin(t2d * (teleHovered ? 3.8 : 0.9)) * (teleHovered ? 0.14 : 0.04) +
          Math.sin(telescopeBounceRef.current * Math.PI * 2) * 0.12;
        room.telescopeTubePivot.rotation.x = Math.cos(t2d * 1.1) * 0.03;
        room.telescopeStars.scale.setScalar(1 + telePop * 0.35);
        room.telescopeStars.rotation.z = t2d * 1.8;
      }

      // 6. DAYTIME PROGRAMMER DESK PROPS (Monitor, Laptop, Rubber Duck, Coffee & Mail, Floor Plant)
      progDesk.monitorGroup.visible = showDay;
      progDesk.laptopGroup.visible = showDay;
      progDesk.duckGroup.visible = showDay;
      progDesk.coffeeMailGroup.visible = showDay;
      room.dayWindowPlantGroup.visible = showDay;

      if (showDay) {
        const ds = dayPropScale;
        const monHovered = hoveredRef.current === 'experiments';
        mixBurstRef.current = Math.max(0, mixBurstRef.current - dt * 1.8);
        const themePop = Math.sin(mixBurstRef.current * Math.PI) * 0.07;
        progDesk.monitorGroup.scale.set(ds * (1 + themePop), ds * (1 - themePop * 0.5), ds * (1 + themePop));
        progDesk.monitorGroup.position.y +=
          ((monHovered ? 0.1 : 0) - progDesk.monitorGroup.position.y) * Math.min(1, dt * 11);

        const lapHovered = hoveredRef.current === 'notes';
        progDesk.laptopGroup.scale.setScalar(ds);
        progDesk.laptopGroup.position.y +=
          ((lapHovered ? 0.1 : 0) - progDesk.laptopGroup.position.y) * Math.min(1, dt * 11);
        progDesk.laptopLid.rotation.x = -0.24 + (lapHovered ? Math.sin(t2d * 6) * 0.05 : 0);

        const duckHovered = hoveredRef.current === 'duck';
        duckBounceRef.current = Math.max(0, duckBounceRef.current - dt * 2.2);
        const dPop = Math.sin(duckBounceRef.current * Math.PI);
        progDesk.duckGroup.scale.setScalar(ds);
        progDesk.duckGroup.position.y +=
          ((duckHovered ? 0.1 : 0) - progDesk.duckGroup.position.y) * Math.min(1, dt * 11);
        progDesk.duckBody.scale.set(1 + dPop * 0.14, 1 - dPop * 0.14, 1 + dPop * 0.14);
        progDesk.duckBody.position.y = Math.abs(Math.sin(t2d * (duckHovered ? 7 : 2.2))) * (duckHovered ? 0.09 : 0.02);
        progDesk.duckSparkles.position.y = 0.78 + Math.sin(t2d * 3) * 0.05;
        progDesk.duckSparkles.rotation.y = t2d * (duckHovered ? 3.5 : 1.5);

        const mugHovered = hoveredRef.current === 'contact';
        progDesk.coffeeMailGroup.scale.setScalar(ds);
        progDesk.coffeeMailGroup.position.y +=
          ((mugHovered ? 0.1 : 0) - progDesk.coffeeMailGroup.position.y) * Math.min(1, dt * 11);
        for (const puff of progDesk.steamPuffs) {
          const cyc = ((t2d * 0.42 + puff.phase) % 1.0 + 1.0) % 1.0;
          puff.mesh.position.y = 0.44 + cyc * 0.56;
          puff.mesh.position.x = puff.baseX + Math.sin(t2d * 3 + puff.phase) * 0.04;
          puff.mesh.scale.setScalar(Math.max(0.01, Math.sin(cyc * Math.PI) * 1.05));
        }

        const plantHovered = hoveredRef.current === 'windowPlant';
        plantBounceRef.current = Math.max(0, plantBounceRef.current - dt * 2.4);
        const pPop = Math.sin(plantBounceRef.current * Math.PI);
        room.dayWindowPlantGroup.scale.set(
          ds * (1 + pPop * 0.08),
          ds * (1 - pPop * 0.07),
          ds * (1 + pPop * 0.08)
        );
        room.dayWindowPlantGroup.rotation.z =
          Math.sin(t2d * (plantHovered ? 5 : 1.5)) * (plantHovered ? 0.04 : 0.012);
      }

      // 7. Shared Shelf Sprout & Chalkboard Bounce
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
        room.chalkboard.rotation.z =
          0.025 + Math.sin(chalkBounceRef.current * Math.PI * 3) * 0.06 * chalkBounceRef.current;
      }

      // 8. Drifting Dust Motes
      const posAttr = dustGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < dustCount; i++) {
        const y = posAttr.getY(i) + dt * 0.05;
        posAttr.setY(i, y > 3.8 ? 0.2 : y);
        posAttr.setX(i, posAttr.getX(i) + Math.sin(t2d * 0.8 + dustSeeds[i]) * dt * 0.04);
      }
      posAttr.needsUpdate = true;

      renderer.render(scene, camera);

      // 9. Project 3D Desk & Mascot Anchors -> Clamped Screen-Space 2D Cartoon Pills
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
        el.style.opacity = anchor.id === 'telescopePeek' ? nightPropScale.toFixed(2) : '1';
      }

      // Track swinging brass pull-weight directly for the auto-hiding "Pull me! 🌙" cue pill!
      const lampPill = labelRefs.current.lampPull;
      if (lampPill) {
        lamp.pullWeight.getWorldPosition(pullWorldVec);
        pullWorldVec.project(camera);
        const rawX = (pullWorldVec.x * 0.5 + 0.5) * rect.width + 58;
        const rawY = (-pullWorldVec.y * 0.5 + 0.5) * rect.height + 2;
        const halfW = (lampPill.offsetWidth || 86) * 0.5;
        const sx = Math.max(halfW + 10, Math.min(rect.width - halfW - 10, rawX));
        const sy = Math.max(76, Math.min(rect.height - 96, rawY));
        lampPill.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -50%)`;
        lampPill.style.opacity = hintVisibility.toFixed(2);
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
            Use the top navigation pills to explore About, Notes, Projects, and Say Hi!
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
      {/* Auto-Hiding "Pull me! 🌙" Cue Pill right beside the brass pull-chain until first pull */}
      <button
        ref={(el) => {
          labelRefs.current.lampPull = el;
        }}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onAction('lamp');
        }}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-3 py-1 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b] sm:text-xs ${
          hasPulledLamp ? 'pointer-events-none' : ''
        }`}
        aria-hidden={hasPulledLamp}
        tabIndex={hasPulledLamp ? -1 : 0}
        title="Pull the brass chain to switch between Day Programmer & Night Scientist!"
      >
        ← Pull me! 🌙
      </button>

      {/* 1. Left-Outer Pill: Projects (Day Monitor) <-> Apparatus (Night Flask) */}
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
        {isNight ? 'Apparatus' : 'Projects 💻'}
      </button>

      {/* 2. Mini Quick Toy Pill: Theme! (Day Monitor) <-> Mix! (Night Flask) */}
      <button
        ref={(el) => {
          labelRefs.current.quickAction = el;
        }}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onQuickDeskAction();
        }}
        style={{ opacity: 0 }}
        className="cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b]"
        title={isNight ? 'Mix potion color!' : 'Switch code editor theme!'}
      >
        {isNight ? 'Mix! ✨' : 'Theme! ✨'}
      </button>

      {/* 3. Left-Inner Pill: Dev Notes (Day Laptop) <-> Notes (Night Field Journal) */}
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

      {/* 4. Mascot Pill: About Me */}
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

      {/* 5. Center-Right Curiosity Toy Pill: Debug Duck (Day) <-> Microscope (Night) */}
      <button
        ref={(el) => {
          labelRefs.current.curiosityTool = el;
        }}
        type="button"
        onClick={() => onAction(isNight ? 'microscope' : 'duck')}
        style={{ opacity: 0 }}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b] sm:px-3.5 sm:py-1 sm:text-sm ${
          hoveredId === 'microscope' || hoveredId === 'duck' ? 'scale-105' : ''
        }`}
      >
        {isNight ? (microscopeLit ? 'Microscope 🔬' : 'Focus Lens 🔬') : 'Debug 🦆'}
      </button>

      {/* 6. Right-Outer Pill: Say Hi (Coffee & Mail by Day / Bottled Letter by Night) */}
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
      {/* 7. Night-Only Telescope Planetarium Peek Pill right beside the brass eyepiece */}
      <button
        ref={(el) => {
          labelRefs.current.telescopePeek = el;
        }}
        type="button"
        onClick={() => onAction('telescope')}
        style={{ opacity: 0 }}
        aria-hidden={!isNight}
        tabIndex={isNight ? 0 : -1}
        className={`cartoon-pill absolute top-0 left-0 z-20 cursor-pointer rounded-full bg-amber-200 px-2.5 py-0.5 font-display text-[11px] font-bold whitespace-nowrap text-[#2c211b] sm:px-3 sm:py-1 sm:text-xs ${
          !isNight ? 'pointer-events-none' : hoveredId === 'telescope' ? 'scale-105' : ''
        }`}
        title="Peek through the telescope into the Mini Planetarium!"
      >
        Peek Sky 🔭
      </button>
    </div>
  );
};
