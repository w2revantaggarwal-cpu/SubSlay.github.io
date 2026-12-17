import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { useReducedMotion } from '@/src/hooks';
import { soundEngine } from '@/src/utils/sound';

interface Hero3DCanvasProps {
  scrollProgress: number; // 0..1
  slainCount: number;
  activeChapterIdx?: number;
  onBlockInteract?: (colorName: string) => void;
}

interface BlockSpec {
  kind: 'arc' | 'bar' | 'disc' | 'pillar';
  color: number;
  name: string;
  scatterPos: [number, number, number];
  scatterRot: [number, number, number];
  totemPos: [number, number, number];
  totemRot: [number, number, number];
  scale: number;
  roughness: number;
  metalness: number;
}

const _vec3 = new THREE.Vector3();
const _targetPos = new THREE.Vector3();
const _pointerNdc = new THREE.Vector2();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createArcGeometry(innerR: number, outerR: number, angleSpan: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, outerR, 0, angleSpan, false);
  shape.lineTo(Math.cos(angleSpan) * innerR, Math.sin(angleSpan) * innerR);
  shape.absarc(0, 0, innerR, angleSpan, 0, true);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 24,
  });
  geo.center();
  return geo;
}

function createRoundedBarGeometry(w: number, h: number, depth: number): THREE.ExtrudeGeometry {
  const r = Math.min(w, h) * 0.16;
  const hw = w / 2;
  const hh = h / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

const CHAPTER_ACCENTS = [0xd9381e, 0x1e5bff, 0xe3a018, 0x10d48e] as const;

const BLOCK_SPECS: BlockSpec[] = [
  // Primary Crimson Drain Arcs & Discs (Der Baukasten signature terracotta/vermilion)
  {
    kind: 'arc',
    color: 0xd9381e,
    name: 'Crimson Drain Arc',
    scatterPos: [-1.8, 0.86, 0.45],
    scatterRot: [0.55, -0.45, 0.85],
    totemPos: [-0.28, 0.84, 0.1],
    totemRot: [0.1, 0.25, Math.PI * 0.65],
    scale: 1.02,
    roughness: 0.52,
    metalness: 0.08,
  },
  {
    kind: 'disc',
    color: 0xd9381e,
    name: 'Crimson Target Disc',
    scatterPos: [-2.15, -0.78, -0.15],
    scatterRot: [0.25, 0.4, 0],
    totemPos: [0, 0.0, 0.34],
    totemRot: [0.1, 0.2, 0],
    scale: 0.88,
    roughness: 0.46,
    metalness: 0.12,
  },
  {
    kind: 'arc',
    color: 0xd9381e,
    name: 'Vermilion Outer Ring',
    scatterPos: [1.75, 0.42, -0.35],
    scatterRot: [-0.45, 0.65, -0.55],
    totemPos: [0.26, -0.62, 0.15],
    totemRot: [-0.1, -0.2, -Math.PI * 0.35],
    scale: 0.82,
    roughness: 0.55,
    metalness: 0.05,
  },
  // Cobalt Audit Blocks
  {
    kind: 'arc',
    color: 0x1e5bff,
    name: 'Cobalt Ledger Arch',
    scatterPos: [1.05, 1.08, 0.3],
    scatterRot: [0.4, 0.35, -0.25],
    totemPos: [0.12, 1.18, -0.1],
    totemRot: [0.05, -0.15, Math.PI * 0.15],
    scale: 1.0,
    roughness: 0.44,
    metalness: 0.16,
  },
  {
    kind: 'bar',
    color: 0x1e5bff,
    name: 'Cobalt Column',
    scatterPos: [2.15, -0.68, 0.35],
    scatterRot: [0.2, -0.6, 0.75],
    totemPos: [-0.52, -0.32, -0.15],
    totemRot: [0, 0.2, 0],
    scale: 0.94,
    roughness: 0.38,
    metalness: 0.22,
  },
  // Ochre Trial Pillars
  {
    kind: 'pillar',
    color: 0xe3a018,
    name: 'Ochre Trial Pillar',
    scatterPos: [-0.95, -0.82, 0.65],
    scatterRot: [0.3, 0.2, -0.45],
    totemPos: [0.54, 0.22, 0.05],
    totemRot: [0, -0.15, 0.15],
    scale: 0.96,
    roughness: 0.48,
    metalness: 0.15,
  },
  {
    kind: 'arc',
    color: 0xe3a018,
    name: 'Ochre Bridge',
    scatterPos: [0.95, -0.92, -0.25],
    scatterRot: [-0.35, -0.4, 1.1],
    totemPos: [-0.24, -1.08, 0.2],
    totemRot: [0.1, 0.1, Math.PI * 0.9],
    scale: 0.76,
    roughness: 0.5,
    metalness: 0.1,
  },
  // Emerald Recovery Tiles
  {
    kind: 'arc',
    color: 0x0b8f63,
    name: 'Emerald Shield Arc',
    scatterPos: [-1.95, 0.08, -0.55],
    scatterRot: [0.65, 0.5, 0.4],
    totemPos: [-0.1, 0.36, -0.25],
    totemRot: [-0.08, 0.3, -Math.PI * 0.8],
    scale: 1.08,
    roughness: 0.42,
    metalness: 0.18,
  },
  {
    kind: 'bar',
    color: 0x10d48e,
    name: 'Jade Vault Slab',
    scatterPos: [-0.1, 1.24, -0.58],
    scatterRot: [-0.25, 0.55, 1.2],
    totemPos: [0.05, -0.86, -0.1],
    totemRot: [0, 0, Math.PI / 2],
    scale: 0.88,
    roughness: 0.36,
    metalness: 0.24,
  },
];

export const Hero3DCanvas: React.FC<Hero3DCanvasProps> = ({
  scrollProgress,
  slainCount,
  activeChapterIdx = 0,
  onBlockInteract,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const scrollRef = useRef(scrollProgress);
  const slainRef = useRef(slainCount);
  const chapterRef = useRef(activeChapterIdx);
  const callbackRef = useRef(onBlockInteract);

  scrollRef.current = scrollProgress;
  slainRef.current = slainCount;
  chapterRef.current = activeChapterIdx;
  callbackRef.current = onBlockInteract;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const width = window.innerWidth || container.clientWidth;
    const height = window.innerHeight || container.clientHeight;
    const initialAspect = width / Math.max(1, height);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x000000);
    scene.fog = new THREE.FogExp2(0x000000, 0.032);

    const camera = new THREE.PerspectiveCamera(42, initialAspect, 0.1, 60);
    const getCameraZ = (aspect: number) => (aspect < 0.85 ? 11.4 : 7.5);
    camera.position.set(0, 0.1, getCameraZ(initialAspect));

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
      preserveDrawingBuffer: isSoftwareGl,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.28;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Warm Key + Cool Cobalt Fill + Vermilion Rim Studio Lighting
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x1e1b24, 1.15);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e0, 2.9);
    keyLight.position.set(4.5, 6.2, 5.8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x3b6eff, 2.1);
    rimLight.position.set(-5.5, -2.0, 3.5);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xff453a, 2.2, 16);
    accentPoint.position.set(-2.5, 1.8, 3.8);
    scene.add(accentPoint);

    // Master Sculpture Group (shifts cleanly left into Totem Assembly box on scroll)
    const sculptureGroup = new THREE.Group();
    scene.add(sculptureGroup);

    // Orbyte-Inspired Central Metallic Core Sphere + Architectural Edge Cage + Twin Rings
    const coreGroup = new THREE.Group();
    const coreGeo = new THREE.IcosahedronGeometry(0.95, 2);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b4358,
      emissive: 0x121828,
      emissiveIntensity: 0.5,
      roughness: 0.24,
      metalness: 0.88,
      clearcoat: 0.9,
      clearcoatRoughness: 0.14,
      flatShading: true,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    const wireGeo = new THREE.EdgesGeometry(coreGeo);
    const wireMat = new THREE.LineBasicMaterial({
      color: 0x85a6ff,
      transparent: true,
      opacity: 0.48,
    });
    const coreWire = new THREE.LineSegments(wireGeo, wireMat);
    coreWire.scale.setScalar(1.006);
    coreGroup.add(coreWire);

    const ringGeo = new THREE.TorusGeometry(1.42, 0.02, 12, 72);
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xf4f3ee,
      emissive: 0xf4f3ee,
      emissiveIntensity: 0.2,
      roughness: 0.28,
      metalness: 0.8,
      transparent: true,
      opacity: 0.65,
    });
    const coreRing = new THREE.Mesh(ringGeo, ringMat);
    coreRing.rotation.set(Math.PI * 0.38, Math.PI * 0.15, 0);
    coreGroup.add(coreRing);

    const ring2Geo = new THREE.TorusGeometry(1.66, 0.014, 10, 72);
    const ring2Mat = new THREE.MeshStandardMaterial({
      color: 0xff453a,
      emissive: 0xff453a,
      emissiveIntensity: 0.35,
      roughness: 0.35,
      metalness: 0.6,
      transparent: true,
      opacity: 0.55,
    });
    const coreRing2 = new THREE.Mesh(ring2Geo, ring2Mat);
    coreRing2.rotation.set(-Math.PI * 0.28, Math.PI * 0.32, 0.4);
    coreGroup.add(coreRing2);

    sculptureGroup.add(coreGroup);

    // Procedural Geometries shared & disposed cleanly
    const arcGeo = createArcGeometry(0.42, 0.72, Math.PI * 0.72, 0.26);
    const barGeo = createRoundedBarGeometry(0.32, 1.15, 0.26);
    const pillarGeo = new THREE.CylinderGeometry(0.16, 0.16, 1.25, 24);
    const discGeo = new THREE.CylinderGeometry(0.44, 0.44, 0.24, 32);
    discGeo.rotateX(Math.PI / 2);

    const disposables: { dispose: () => void }[] = [
      coreGeo,
      coreMat,
      wireGeo,
      wireMat,
      ringGeo,
      ringMat,
      ring2Geo,
      ring2Mat,
      arcGeo,
      barGeo,
      pillarGeo,
      discGeo,
      envTarget,
    ];

    interface AnimatedBlock {
      mesh: THREE.Mesh;
      spec: BlockSpec;
      pulse: number;
      phase: number;
    }

    const blocks: AnimatedBlock[] = BLOCK_SPECS.map((spec, idx) => {
      const geo =
        spec.kind === 'arc'
          ? arcGeo
          : spec.kind === 'bar'
            ? barGeo
            : spec.kind === 'pillar'
              ? pillarGeo
              : discGeo;

      const mat = new THREE.MeshStandardMaterial({
        color: spec.color,
        emissive: spec.color,
        emissiveIntensity: 0.14,
        roughness: spec.roughness,
        metalness: spec.metalness,
      });
      disposables.push(mat);

      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...spec.scatterPos);
      mesh.rotation.set(...spec.scatterRot);
      mesh.scale.setScalar(spec.scale);
      mesh.userData = { blockIdx: idx, name: spec.name };
      sculptureGroup.add(mesh);

      return {
        mesh,
        spec,
        pulse: 0,
        phase: idx * 0.9,
      };
    });

    // Instanced Celestial Starfield (Orbyte Studio atmosphere)
    const starCount = 120;
    const starGeo = new THREE.BoxGeometry(0.036, 0.036, 0.036);
    const starMat = new THREE.MeshBasicMaterial({
      color: 0xf4f3ee,
      transparent: true,
      opacity: 0.72,
    });
    disposables.push(starGeo, starMat);
    const stars = new THREE.InstancedMesh(starGeo, starMat, starCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < starCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const radius = 3.2 + Math.random() * 8.5;
      dummy.position.set(
        Math.cos(theta) * radius,
        (Math.random() - 0.5) * 8.5,
        -2.5 - Math.random() * 8
      );
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
      const s = 0.55 + Math.random() * 1.1;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.instanceMatrix.needsUpdate = true;
    stars.computeBoundingSphere();
    scene.add(stars);

    // Interactive Pointer, Drag-to-Orbit & Raycaster
    let targetPtrX = 0;
    let targetPtrY = 0;
    let curPtrX = 0;
    let curPtrY = 0;
    let isDragging = false;
    let lastDragX = 0;
    let lastDragY = 0;
    let dragDistance = 0;
    let dragRotY = 0;
    let dragRotX = 0;
    let dragVelY = 0;
    let dragVelX = 0;
    let coreBurst = 0;
    let lastTrackedChapter = chapterRef.current;
    const raycaster = new THREE.Raycaster();
    const targetAccentColor = new THREE.Color(0xff453a);

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      targetPtrX = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      targetPtrY = -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

      if (isDragging) {
        const dx = e.clientX - lastDragX;
        const dy = e.clientY - lastDragY;
        lastDragX = e.clientX;
        lastDragY = e.clientY;
        dragDistance += Math.hypot(dx, dy);
        const rotStepY = dx * 0.008;
        const rotStepX = dy * 0.006;
        dragRotY += rotStepY;
        dragRotX = THREE.MathUtils.clamp(dragRotX + rotStepX, -0.75, 0.75);
        dragVelY = rotStepY * 0.85;
        dragVelX = rotStepX * 0.7;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastDragX = e.clientX;
      lastDragY = e.clientY;
      dragDistance = 0;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!isDragging) return;
      isDragging = false;

      if (dragDistance < 6) {
        const rect = renderer.domElement.getBoundingClientRect();
        _pointerNdc.set(
          ((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1,
          -(((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1)
        );
        raycaster.setFromCamera(_pointerNdc, camera);
        const blockMeshes = blocks.map((b) => b.mesh);
        const hits = raycaster.intersectObjects([...blockMeshes, coreMesh], false);
        if (hits.length > 0) {
          const hitObj = hits[0].object;
          if (hitObj === coreMesh) {
            coreBurst = 1;
            soundEngine.playPing();
            callbackRef.current?.('Vampire Core · Sync');
          } else {
            const idx = hitObj.userData.blockIdx as number;
            const hitBlock = blocks[idx];
            if (hitBlock) {
              hitBlock.pulse = 1;
              soundEngine.playPing();
              callbackRef.current?.(hitBlock.spec.name);
            }
          }
        }
      }
    };

    const updateSceneState = (dt: number, elapsed: number, instant = false) => {
      const sp = scrollRef.current; // 0 (hero) -> 1 (lower sections)
      const assembleT = THREE.MathUtils.smoothstep(sp, 0.08, 0.36);

      // Pulse the 3D Totem whenever the user slides between Chapters 01..04
      if (chapterRef.current !== lastTrackedChapter) {
        lastTrackedChapter = chapterRef.current;
        coreBurst = Math.max(coreBurst, 0.72);
        blocks.forEach((b, i) => {
          b.pulse = Math.max(b.pulse, i % 4 === lastTrackedChapter ? 0.95 : 0.35);
        });
      }

      if (instant) {
        curPtrX = targetPtrX;
        curPtrY = targetPtrY;
      } else {
        curPtrX = THREE.MathUtils.damp(curPtrX, targetPtrX, 5, dt);
        curPtrY = THREE.MathUtils.damp(curPtrY, targetPtrY, 5, dt);
      }

      if (!isDragging && !instant) {
        dragRotY += dragVelY;
        dragRotX = THREE.MathUtils.clamp(dragRotX + dragVelX, -0.75, 0.75);
        dragVelY *= Math.exp(-5 * dt);
        dragVelX *= Math.exp(-5 * dt);
        dragRotX = THREE.MathUtils.damp(dragRotX, 0, 1.5, dt);
      }

      const isMobileAspect = camera.aspect < 0.85;
      const heroBaseY = isMobileAspect ? 0.36 : 0.22;

      // Align Totem directly to the center of #totem-stage-box when Section 02 enters viewport
      let targetGroupX = 0;
      let targetGroupY = heroBaseY + curPtrY * 0.12;
      let totemStageScaleFactor = 1;
      let stageOpacity = 1;

      const stageEl = document.getElementById('totem-stage-box');
      if (stageEl && sp > 0.08) {
        const vw = window.innerWidth || 1440;
        const vh = window.innerHeight || 900;
        const rect = stageEl.getBoundingClientRect();
        const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * camera.position.z;
        const halfW = halfH * camera.aspect;

        const stageCenterX = rect.left + rect.width * 0.5;
        const stageCenterY = rect.top + rect.height * 0.5;
        const stageNdcX = (stageCenterX / Math.max(1, vw)) * 2 - 1;
        const stageNdcY = -((stageCenterY / Math.max(1, vh)) * 2 - 1);

        const stageWorldX = stageNdcX * halfW;
        const stageWorldY = stageNdcY * halfH;
        const lockBlend = THREE.MathUtils.smoothstep(sp, 0.14, 0.36);

        targetGroupX = THREE.MathUtils.lerp(0, stageWorldX, lockBlend);
        targetGroupY = THREE.MathUtils.lerp(heroBaseY + curPtrY * 0.12, stageWorldY + curPtrY * 0.05, lockBlend);

        // Fit Totem comfortably inside the stage box dimensions
        const boxHeightWorld = (rect.height / Math.max(1, vh)) * (halfH * 2);
        const boxWidthWorld = (rect.width / Math.max(1, vw)) * (halfW * 2);
        const minFit = Math.min(boxWidthWorld, boxHeightWorld);
        totemStageScaleFactor = THREE.MathUtils.clamp(minFit / 3.4, 0.45, 0.88);

        // Dim stars/geometry gracefully if scrolled well below Section 02 into opaque Section 03/04
        if (rect.bottom < 0) {
          stageOpacity = Math.max(0, 1 + rect.bottom / 260);
        }
      }

      const heroScale = isMobileAspect ? 0.88 : 0.96;
      const targetScale =
        THREE.MathUtils.lerp(heroScale, totemStageScaleFactor, assembleT) *
        (0.4 + 0.6 * stageOpacity);

      // Chapter-reactive accent lighting when scrolled into Sections 02+
      const chapIdx = chapterRef.current % CHAPTER_ACCENTS.length;
      const chapColor = CHAPTER_ACCENTS[chapIdx] ?? 0xff453a;
      targetAccentColor.setHex(sp > 0.16 ? chapColor : 0xff453a);
      accentPoint.color.lerp(targetAccentColor, instant ? 1 : 1 - Math.exp(-4 * dt));
      starMat.opacity = 0.72 * stageOpacity;

      if (instant) {
        sculptureGroup.position.x = targetGroupX;
        sculptureGroup.position.y = targetGroupY;
        sculptureGroup.scale.setScalar(targetScale);
      } else {
        sculptureGroup.position.x = THREE.MathUtils.damp(sculptureGroup.position.x, targetGroupX, 7.5, dt);
        sculptureGroup.position.y = THREE.MathUtils.damp(sculptureGroup.position.y, targetGroupY, 7.5, dt);
        sculptureGroup.scale.setScalar(
          THREE.MathUtils.damp(sculptureGroup.scale.x, targetScale, 6.5, dt)
        );
      }

      sculptureGroup.rotation.y = THREE.MathUtils.damp(
        sculptureGroup.rotation.y,
        dragRotY + curPtrX * 0.3 + chapIdx * 0.45 + (reducedMotion ? 0 : elapsed * 0.14),
        6,
        dt
      );
      sculptureGroup.rotation.x = THREE.MathUtils.damp(
        sculptureGroup.rotation.x,
        dragRotX - curPtrY * 0.16,
        6,
        dt
      );

      if (coreBurst > 0.001 && !instant) {
        coreBurst = THREE.MathUtils.damp(coreBurst, 0, 4.5, dt);
      }
      const corePulse = (1 - Math.min(slainRef.current, 3) * 0.065) * (1 + coreBurst * 0.14);
      coreGroup.scale.setScalar(
        instant ? corePulse : THREE.MathUtils.damp(coreGroup.scale.x, corePulse, 7, dt)
      );
      coreWire.material.opacity = 0.48 + coreBurst * 0.45;
      ringMat.emissiveIntensity = 0.2 + coreBurst * 0.7;
      ring2Mat.emissiveIntensity = 0.35 + coreBurst * 0.85;

      if (!reducedMotion && !instant) {
        coreMesh.rotation.y += dt * (0.35 + coreBurst * 1.4);
        coreWire.rotation.y = coreMesh.rotation.y;
        coreRing.rotation.z -= dt * (0.22 + coreBurst * 1.2);
        coreRing2.rotation.x += dt * (0.18 + coreBurst * 1.1);
        stars.rotation.y += dt * 0.018;
      }

      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        const floatY = reducedMotion ? 0 : Math.sin(elapsed * 0.9 + b.phase) * 0.12 * (1 - assembleT * 0.7);
        const floatX = reducedMotion ? 0 : Math.cos(elapsed * 0.65 + b.phase) * 0.07 * (1 - assembleT * 0.7);

        _targetPos.set(
          THREE.MathUtils.lerp(b.spec.scatterPos[0], b.spec.totemPos[0], assembleT) + floatX,
          THREE.MathUtils.lerp(b.spec.scatterPos[1], b.spec.totemPos[1], assembleT) + floatY,
          THREE.MathUtils.lerp(b.spec.scatterPos[2], b.spec.totemPos[2], assembleT)
        );
        if (instant) {
          b.mesh.position.copy(_targetPos);
        } else {
          b.mesh.position.lerp(_targetPos, 1 - Math.exp(-6 * dt));
        }

        const rx = THREE.MathUtils.lerp(b.spec.scatterRot[0], b.spec.totemRot[0], assembleT) + b.pulse * 1.4;
        const ry = THREE.MathUtils.lerp(b.spec.scatterRot[1], b.spec.totemRot[1], assembleT) + b.pulse * 1.8;
        const rz = THREE.MathUtils.lerp(b.spec.scatterRot[2], b.spec.totemRot[2], assembleT);

        if (instant) {
          b.mesh.rotation.set(rx, ry, rz);
        } else {
          b.mesh.rotation.x = THREE.MathUtils.damp(b.mesh.rotation.x, rx, 6, dt);
          b.mesh.rotation.y = THREE.MathUtils.damp(b.mesh.rotation.y, ry, 6, dt);
          b.mesh.rotation.z = THREE.MathUtils.damp(b.mesh.rotation.z, rz, 6, dt);
        }

        if (b.pulse > 0.001 && !instant) {
          b.pulse = THREE.MathUtils.damp(b.pulse, 0, 5, dt);
        }
        const targetBlockScale = b.spec.scale * (1 + b.pulse * 0.25 + coreBurst * 0.08);
        b.mesh.scale.setScalar(
          instant ? targetBlockScale : THREE.MathUtils.damp(b.mesh.scale.x, targetBlockScale, 8, dt)
        );
      }
    };

    const startTime = performance.now();

    const onResize = () => {
      if (!container) return;
      const w = window.innerWidth || container.clientWidth;
      const h = window.innerHeight || container.clientHeight;
      const nextAspect = w / Math.max(1, h);
      camera.aspect = nextAspect;
      camera.position.z = getCameraZ(nextAspect);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      updateSceneState(0.016, (performance.now() - startTime) / 1000, true);
      renderer.render(scene, camera);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('resize', onResize);

    // Paced Animation Loop (Software-WebGL Safe via afterDraw)
    let frameId = 0;
    let disposed = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 8);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 8);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const elapsed = (now - startTime) / 1000;

      updateSceneState(dt, elapsed, false);
      renderer.render(scene, camera);

      if (!reducedMotion && !document.hidden) {
        if (isSoftwareGl) {
          afterDraw(tick);
        } else {
          frameId = window.requestAnimationFrame(tick);
        }
      }
    };

    // Synchronous initial paint so first screenshot/frame is never empty
    updateSceneState(0.016, 0, true);
    renderer.render(scene, camera);

    if (!reducedMotion) {
      frameId = window.requestAnimationFrame(tick);
    }

    const onVisibility = () => {
      if (!document.hidden && !reducedMotion && !disposed) {
        window.cancelAnimationFrame(frameId);
        window.clearTimeout(frameId);
        frameId = window.requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion]);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="fixed inset-0 z-0 pointer-events-auto cursor-grab active:cursor-grabbing"
      aria-hidden="true"
    />
  );
};
