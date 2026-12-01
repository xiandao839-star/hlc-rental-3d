import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { MachineType } from '../data/hlcData';

export interface ThreeControlState {
  machineType: MachineType;
  // S-Boom controls
  sBoomAngle: number; // 5..72 deg
  sBoomExtend: number; // 0..100 %
  sBoomRotate: number; // 0..360 deg
  // Z-Boom controls
  zLowerAngle: number; // 15..78 deg
  zUpperAngle: number; // -20..70 deg (world pitch of upper arm)
  zRotate: number; // 0..360 deg
  // Scissor controls
  scissorHeight: number; // 2..16 m working height
  autoOrbit: boolean;
}

interface ThreeStageProps {
  controls: ThreeControlState;
  onCalculatedHeight?: (heightMeters: number) => void;
  resetCameraSignal?: number;
}

export const ThreeStage: React.FC<ThreeStageProps> = ({
  controls,
  onCalculatedHeight,
  resetCameraSignal = 0,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<ThreeControlState>(controls);
  controlsRef.current = controls;

  const onCalculatedHeightRef = useRef(onCalculatedHeight);
  onCalculatedHeightRef.current = onCalculatedHeight;

  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const orbitRef = useRef<OrbitControls | null>(null);

  // Reset camera when requested or machine changes
  useEffect(() => {
    if (!cameraRef.current || !orbitRef.current) return;
    const cam = cameraRef.current;
    const orbit = orbitRef.current;
    if (controls.machineType === 'scissor') {
      cam.position.set(8.5, 6.2, 9.5);
      orbit.target.set(0, 2.8, 0);
    } else if (controls.machineType === 'z-boom') {
      cam.position.set(11.5, 7.5, 12.5);
      orbit.target.set(1.2, 3.6, 0);
    } else {
      cam.position.set(13.5, 8.2, 13.5);
      orbit.target.set(1.5, 4.2, 0);
    }
    orbit.update();
  }, [controls.machineType, resetCameraSignal]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 600;

    // Scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060d1a);
    scene.fog = new THREE.FogExp2(0x060d1a, 0.016);

    // Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 180);
    camera.position.set(13.5, 8.2, 13.5);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    // OrbitControls
    const orbit = new OrbitControls(camera, renderer.domElement);
    orbit.enableDamping = true;
    orbit.dampingFactor = 0.06;
    orbit.maxPolarAngle = Math.PI / 2 - 0.03;
    orbit.minDistance = 4.5;
    orbit.maxDistance = 38;
    orbit.target.set(1.5, 4.0, 0);
    orbitRef.current = orbit;

    // Lighting (Industrial Cyber-Precision)
    const hemiLight = new THREE.HemisphereLight(0x7dd3fc, 0x0b192c, 0.95);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 2.1);
    dirLight.position.set(14, 24, 14);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.camera.near = 2;
    dirLight.shadow.camera.far = 65;
    const d = 16;
    dirLight.shadow.camera.left = -d;
    dirLight.shadow.camera.right = d;
    dirLight.shadow.camera.top = d;
    dirLight.shadow.camera.bottom = -d;
    scene.add(dirLight);

    const blueRimLight = new THREE.PointLight(0x0066ff, 3.2, 32);
    blueRimLight.position.set(-10, 8, -10);
    scene.add(blueRimLight);

    const amberAccentLight = new THREE.PointLight(0xf59e0b, 1.8, 22);
    amberAccentLight.position.set(8, 3, 9);
    scene.add(amberAccentLight);

    // Workshop Ground & Glowing Coordinate Grid
    const groundGeo = new THREE.PlaneGeometry(120, 120);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x071122,
      roughness: 0.85,
      metalness: 0.2,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    const primaryGrid = new THREE.GridHelper(60, 60, 0x0ea5e9, 0x0f2744);
    primaryGrid.position.y = 0.01;
    (primaryGrid.material as THREE.Material).transparent = true;
    (primaryGrid.material as THREE.Material).opacity = 0.45;
    scene.add(primaryGrid);

    const fineGrid = new THREE.GridHelper(20, 40, 0x0066ff, 0x0b1e38);
    fineGrid.position.y = 0.015;
    (fineGrid.material as THREE.Material).transparent = true;
    (fineGrid.material as THREE.Material).opacity = 0.35;
    scene.add(fineGrid);

    // Safety Pad Ring
    const outerRing = new THREE.Mesh(
      new THREE.RingGeometry(3.2, 3.32, 64),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, side: THREE.DoubleSide, transparent: true, opacity: 0.75 })
    );
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = 0.025;
    scene.add(outerRing);

    const innerRing = new THREE.Mesh(
      new THREE.RingGeometry(2.4, 2.46, 64),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })
    );
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.y = 0.025;
    scene.add(innerRing);

    // Shared Industrial Materials
    const matHlcBlue = new THREE.MeshStandardMaterial({ color: 0x0066ff, metalness: 0.45, roughness: 0.32 });
    const matCyan = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, metalness: 0.4, roughness: 0.35 });
    const matRed = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.32 });
    const matYellow = new THREE.MeshStandardMaterial({ color: 0xf59e0b, metalness: 0.35, roughness: 0.36 });
    const matDarkSteel = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.72, roughness: 0.42 });
    const matChrome = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.94, roughness: 0.08 });
    const matTire = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.1, roughness: 0.88 });
    const matNonMarkingTire = new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.1, roughness: 0.78 });
    const matBeacon = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.6,
      roughness: 0.2,
    });

    // Helper: Build Heavy-Duty Wheel
    const createWheel = (radius: number, width: number, tireMat: THREE.Material, hubMat: THREE.Material) => {
      const wheelGroup = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), tireMat);
      tire.rotation.x = Math.PI / 2;
      tire.castShadow = true;
      tire.receiveShadow = true;
      wheelGroup.add(tire);

      const rim = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.56, radius * 0.56, width + 0.04, 16), hubMat);
      rim.rotation.x = Math.PI / 2;
      wheelGroup.add(rim);

      const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.22, radius * 0.22, width + 0.08, 12), matDarkSteel);
      cap.rotation.x = Math.PI / 2;
      wheelGroup.add(cap);
      return wheelGroup;
    };

    // Helper: Build Safety Basket (Giỏ nâng an toàn)
    const createSafetyBasket = (w: number, d: number, h: number) => {
      const basket = new THREE.Group();
      // Floor
      const floor = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), matDarkSteel);
      floor.castShadow = true;
      basket.add(floor);

      // Toe-board
      const toeMat = matYellow;
      const toeF = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, 0.04), toeMat);
      toeF.position.set(0, 0.12, d / 2 - 0.02);
      const toeB = toeF.clone();
      toeB.position.z = -d / 2 + 0.02;
      const toeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.16, d), toeMat);
      toeL.position.set(-w / 2 + 0.02, 0.12, 0);
      const toeR = toeL.clone();
      toeR.position.x = w / 2 - 0.02;
      basket.add(toeF, toeB, toeL, toeR);

      // Corner Posts & Guardrails
      const railMat = matYellow;
      const postGeo = new THREE.CylinderGeometry(0.028, 0.028, h, 8);
      const corners = [
        [-w / 2 + 0.04, -d / 2 + 0.04],
        [w / 2 - 0.04, -d / 2 + 0.04],
        [-w / 2 + 0.04, d / 2 - 0.04],
        [w / 2 - 0.04, d / 2 - 0.04],
      ];
      corners.forEach(([cx, cz]) => {
        const post = new THREE.Mesh(postGeo, railMat);
        post.position.set(cx, h / 2 + 0.05, cz);
        post.castShadow = true;
        basket.add(post);
      });

      // Top & Mid Rails
      [h, h * 0.55].forEach((ry) => {
        const railF = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, w, 8), railMat);
        railF.rotation.z = Math.PI / 2;
        railF.position.set(0, ry + 0.05, d / 2 - 0.04);
        const railB = railF.clone();
        railB.position.z = -d / 2 + 0.04;

        const railL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, d, 8), railMat);
        railL.rotation.x = Math.PI / 2;
        railL.position.set(-w / 2 + 0.04, ry + 0.05, 0);
        const railR = railL.clone();
        railR.position.x = w / 2 - 0.04;

        basket.add(railF, railB, railL, railR);
      });

      // Control Console Box inside basket
      const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.24), matHlcBlue);
      consoleBox.position.set(w / 2 - 0.22, h * 0.85, 0);
      basket.add(consoleBox);

      return basket;
    };

    const beacons: THREE.Mesh[] = [];

    // =========================================================================
    // 1. S-BOOM LIFT (Cần thẳng 26m–45m)
    // =========================================================================
    const sBoomRoot = new THREE.Group();
    scene.add(sBoomRoot);

    // Chassis
    const sChassis = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.45, 2.2), matDarkSteel);
    sChassis.position.y = 0.65;
    sChassis.castShadow = true;
    sBoomRoot.add(sChassis);

    // 4 Heavy-Duty Off-road Wheels
    [
      [-1.35, 0.55, 1.25],
      [1.35, 0.55, 1.25],
      [-1.35, 0.55, -1.25],
      [1.35, 0.55, -1.25],
    ].forEach(([wx, wy, wz]) => {
      const wheel = createWheel(0.55, 0.42, matTire, matYellow);
      wheel.position.set(wx, wy, wz);
      sBoomRoot.add(wheel);
    });

    // Slew Ring
    const sSlew = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.9, 0.25, 24), matDarkSteel);
    sSlew.position.y = 0.98;
    sBoomRoot.add(sSlew);

    // Turntable
    const sTurntable = new THREE.Group();
    sTurntable.position.y = 1.1;
    sBoomRoot.add(sTurntable);

    const sBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.95, 2.0), matHlcBlue);
    sBody.position.set(-0.3, 0.5, 0);
    sBody.castShadow = true;
    sTurntable.add(sBody);

    // Red HLC Accent Stripe on engine cowling
    const sStripe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 2.04), matRed);
    sStripe.position.set(-0.3, 0.72, 0);
    sTurntable.add(sStripe);

    // Counterweight
    const sCounterweight = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.85, 2.05), matDarkSteel);
    sCounterweight.position.set(-1.55, 0.48, 0);
    sCounterweight.castShadow = true;
    sTurntable.add(sCounterweight);

    // Warning Beacon
    const sBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.18, 12), matBeacon);
    sBeacon.position.set(-1.2, 1.06, 0.7);
    sTurntable.add(sBeacon);
    beacons.push(sBeacon);

    // Boom Pivot
    const sBoomPivot = new THREE.Group();
    sBoomPivot.position.set(-0.6, 0.95, 0);
    sTurntable.add(sBoomPivot);

    // Base Boom Section (length 5.2)
    const sBaseBoomLen = 5.2;
    const sBaseBoom = new THREE.Mesh(new THREE.BoxGeometry(sBaseBoomLen, 0.42, 0.42), matHlcBlue);
    sBaseBoom.position.set(sBaseBoomLen / 2, 0, 0);
    sBaseBoom.castShadow = true;
    sBoomPivot.add(sBaseBoom);

    // Hydraulic Lift Cylinder (connecting turntable to boom)
    const sCylBody = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.2, 12), matDarkSteel);
    sCylBody.rotation.z = -Math.PI / 2.6;
    sCylBody.position.set(1.2, -0.35, 0);
    sBoomPivot.add(sCylBody);

    const sCylRod = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.0, 12), matChrome);
    sCylRod.rotation.z = -Math.PI / 2.6;
    sCylRod.position.set(1.8, -0.15, 0);
    sBoomPivot.add(sCylRod);

    // Telescopic Inner Boom (slides out along X)
    const sTeleGroup = new THREE.Group();
    sBoomPivot.add(sTeleGroup);

    const sTeleBoomLen = 4.6;
    const sTeleBoom = new THREE.Mesh(new THREE.BoxGeometry(sTeleBoomLen, 0.3, 0.3), matChrome);
    sTeleBoom.position.set(sBaseBoomLen - sTeleBoomLen / 2 + 0.3, 0, 0);
    sTeleBoom.castShadow = true;
    sTeleGroup.add(sTeleBoom);

    // Jib + Self-Leveling Basket at tip of telescopic boom
    const sTipGroup = new THREE.Group();
    sTipGroup.position.set(sBaseBoomLen + 0.45, 0, 0);
    sTeleGroup.add(sTipGroup);

    const sJib = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.16), matRed);
    sJib.position.set(0.45, 0.05, 0);
    sTipGroup.add(sJib);

    const sBasket = createSafetyBasket(1.5, 0.95, 1.05);
    sBasket.position.set(1.2, 0.05, 0);
    sTipGroup.add(sBasket);

    // =========================================================================
    // 2. Z-BOOM LIFT (Gấp khúc 16m–24m) + Obstacle Reference
    // =========================================================================
    const zBoomRoot = new THREE.Group();
    scene.add(zBoomRoot);

    const zChassis = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.4, 1.95), matDarkSteel);
    zChassis.position.y = 0.58;
    zChassis.castShadow = true;
    zBoomRoot.add(zChassis);

    [
      [-1.05, 0.46, 1.08],
      [1.05, 0.46, 1.08],
      [-1.05, 0.46, -1.08],
      [1.05, 0.46, -1.08],
    ].forEach(([wx, wy, wz]) => {
      const wheel = createWheel(0.46, 0.36, matTire, matRed);
      wheel.position.set(wx, wy, wz);
      zBoomRoot.add(wheel);
    });

    const zTurntable = new THREE.Group();
    zTurntable.position.y = 0.9;
    zBoomRoot.add(zTurntable);

    const zBody = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.85, 1.75), matHlcBlue);
    zBody.position.set(-0.2, 0.45, 0);
    zBody.castShadow = true;
    zTurntable.add(zBody);

    const zBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.16, 12), matBeacon);
    zBeacon.position.set(-0.9, 0.96, 0.6);
    zTurntable.add(zBeacon);
    beacons.push(zBeacon);

    // Lower Z-Arm Pivot
    const zLowerPivot = new THREE.Group();
    zLowerPivot.position.set(-0.4, 0.75, 0);
    zTurntable.add(zLowerPivot);

    const zLowerLen = 4.2;
    const zLowerArm = new THREE.Mesh(new THREE.BoxGeometry(zLowerLen, 0.32, 0.32), matHlcBlue);
    zLowerArm.position.set(zLowerLen / 2, 0, 0);
    zLowerArm.castShadow = true;
    zLowerPivot.add(zLowerArm);

    const zKnuckle = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.44, 16), matRed);
    zKnuckle.rotation.x = Math.PI / 2;
    zKnuckle.position.set(zLowerLen, 0, 0);
    zLowerPivot.add(zKnuckle);

    // Upper Z-Arm Pivot
    const zUpperPivot = new THREE.Group();
    zUpperPivot.position.set(zLowerLen, 0, 0);
    zLowerPivot.add(zUpperPivot);

    const zUpperLen = 4.0;
    const zUpperArm = new THREE.Mesh(new THREE.BoxGeometry(zUpperLen, 0.26, 0.26), matCyan);
    zUpperArm.position.set(zUpperLen / 2, 0, 0);
    zUpperArm.castShadow = true;
    zUpperPivot.add(zUpperArm);

    // Jib + Basket
    const zTipGroup = new THREE.Group();
    zTipGroup.position.set(zUpperLen, 0, 0);
    zUpperPivot.add(zTipGroup);

    const zJib = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.14), matRed);
    zJib.position.set(0.42, 0, 0);
    zTipGroup.add(zJib);

    const zBasket = createSafetyBasket(1.4, 0.9, 1.0);
    zBasket.position.set(1.15, 0, 0);
    zTipGroup.add(zBasket);

    // Translucent Workshop Obstacle Beam (to demonstrate Z-Boom clearance)
    const obstacleGroup = new THREE.Group();
    const pillarL = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 3.8, 0.35),
      new THREE.MeshStandardMaterial({ color: 0x0ea5e9, transparent: true, opacity: 0.22, wireframe: false })
    );
    pillarL.position.set(3.2, 1.9, -2.0);
    const pillarR = pillarL.clone();
    pillarR.position.set(3.2, 1.9, 2.0);
    const crossBeam = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, 0.45, 4.4),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.28 })
    );
    crossBeam.position.set(3.2, 3.8, 0);
    obstacleGroup.add(pillarL, pillarR, crossBeam);
    zBoomRoot.add(obstacleGroup);

    // =========================================================================
    // 3. SCISSOR LIFT (Cắt kéo 8m–16m) + Virtual Laser Height Gauge
    // =========================================================================
    const scissorRoot = new THREE.Group();
    scene.add(scissorRoot);

    const scChassis = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.38, 1.35), matHlcBlue);
    scChassis.position.y = 0.42;
    scChassis.castShadow = true;
    scissorRoot.add(scChassis);

    const scRedStripe = new THREE.Mesh(new THREE.BoxGeometry(2.64, 0.12, 1.38), matRed);
    scRedStripe.position.y = 0.48;
    scissorRoot.add(scRedStripe);

    [
      [-0.95, 0.26, 0.72],
      [0.95, 0.26, 0.72],
      [-0.95, 0.26, -0.72],
      [0.95, 0.26, -0.72],
    ].forEach(([wx, wy, wz]) => {
      const wheel = createWheel(0.26, 0.2, matNonMarkingTire, matYellow);
      wheel.position.set(wx, wy, wz);
      scissorRoot.add(wheel);
    });

    // 4-Stage X-Scissor Linkage
    const numStages = 4;
    const armLen = 2.15;
    const scissorArmPairs: {
      armA_L: THREE.Mesh;
      armB_L: THREE.Mesh;
      armA_R: THREE.Mesh;
      armB_R: THREE.Mesh;
    }[] = [];

    const armGeo = new THREE.BoxGeometry(armLen, 0.09, 0.07);
    for (let i = 0; i < numStages; i++) {
      const armA_L = new THREE.Mesh(armGeo, matDarkSteel);
      const armB_L = new THREE.Mesh(armGeo, matCyan);
      const armA_R = new THREE.Mesh(armGeo, matDarkSteel);
      const armB_R = new THREE.Mesh(armGeo, matCyan);
      armA_L.castShadow = true;
      armB_L.castShadow = true;
      armA_R.castShadow = true;
      armB_R.castShadow = true;
      scissorRoot.add(armA_L, armB_L, armA_R, armB_R);
      scissorArmPairs.push({ armA_L, armB_L, armA_R, armB_R });
    }

    // Hydraulic Cylinder inside Scissor
    const scHydRod = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 10), matChrome);
    scissorRoot.add(scHydRod);

    // Scissor Platform Basket
    const scPlatform = createSafetyBasket(2.55, 1.3, 1.1);
    scissorRoot.add(scPlatform);

    const scBeacon = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.14, 12), matBeacon);
    scBeacon.position.set(1.1, 1.2, 0.55);
    scPlatform.add(scBeacon);
    beacons.push(scBeacon);

    // Virtual Laser Height Gauge (Thước đo laser ảo)
    const laserGroup = new THREE.Group();
    scene.add(laserGroup);

    const laserMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0.85,
    });
    const laserBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 8), laserMat);
    laserGroup.add(laserBeam);

    const laserTargetRing = new THREE.Mesh(
      new THREE.RingGeometry(0.18, 0.25, 24),
      new THREE.MeshBasicMaterial({ color: 0x22d3ee, side: THREE.DoubleSide })
    );
    laserTargetRing.rotation.x = -Math.PI / 2;
    laserGroup.add(laserTargetRing);

    const laserGroundRing = new THREE.Mesh(
      new THREE.RingGeometry(0.22, 0.3, 24),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide })
    );
    laserGroundRing.rotation.x = -Math.PI / 2;
    laserGroundRing.position.y = 0.03;
    laserGroup.add(laserGroundRing);

    // Smooth Interpolation State
    const animState = {
      sAngle: controlsRef.current.sBoomAngle,
      sExtend: controlsRef.current.sBoomExtend,
      sRot: controlsRef.current.sBoomRotate,
      zLower: controlsRef.current.zLowerAngle,
      zUpper: controlsRef.current.zUpperAngle,
      zRot: controlsRef.current.zRotate,
      scHeight: controlsRef.current.scissorHeight,
    };

    let animId = 0;
    let frameCount = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();
      const target = controlsRef.current;

      // Smooth lerp for 60fps hydraulic feel
      const lerpFactor = 0.1;
      animState.sAngle += (target.sBoomAngle - animState.sAngle) * lerpFactor;
      animState.sExtend += (target.sBoomExtend - animState.sExtend) * lerpFactor;
      animState.sRot += (target.sBoomRotate - animState.sRot) * lerpFactor;
      animState.zLower += (target.zLowerAngle - animState.zLower) * lerpFactor;
      animState.zUpper += (target.zUpperAngle - animState.zUpper) * lerpFactor;
      animState.zRot += (target.zRotate - animState.zRot) * lerpFactor;
      animState.scHeight += (target.scissorHeight - animState.scHeight) * lerpFactor;

      // Toggle visibility
      sBoomRoot.visible = target.machineType === 's-boom';
      zBoomRoot.visible = target.machineType === 'z-boom';
      scissorRoot.visible = target.machineType === 'scissor';

      // Pulse warning beacons
      const pulse = 1.1 + Math.sin(elapsed * 5.5) * 0.85;
      beacons.forEach((b) => {
        (b.material as THREE.MeshStandardMaterial).emissiveIntensity = pulse;
      });

      let liveHeightMeters = 0;

      if (target.machineType === 's-boom') {
        sTurntable.rotation.y = THREE.MathUtils.degToRad(animState.sRot);
        const pitchRad = THREE.MathUtils.degToRad(animState.sAngle);
        sBoomPivot.rotation.z = pitchRad;
        // Self-leveling basket
        sTipGroup.rotation.z = -pitchRad;

        const extOffset = (animState.sExtend / 100) * 3.8;
        sTeleGroup.position.x = extOffset;

        // Calculate world basket height -> map to real 26m-45m scale
        const tipWorldPos = new THREE.Vector3();
        sBasket.getWorldPosition(tipWorldPos);
        liveHeightMeters = Math.max(2.5, Math.min(45, tipWorldPos.y * 3.6));

        // Position Laser Gauge under S-Boom basket
        laserGroup.position.set(tipWorldPos.x, 0, tipWorldPos.z);
        const beamH = Math.max(0.2, tipWorldPos.y);
        laserBeam.scale.set(1, beamH, 1);
        laserBeam.position.y = beamH / 2;
        laserTargetRing.position.y = beamH;
      } else if (target.machineType === 'z-boom') {
        zTurntable.rotation.y = THREE.MathUtils.degToRad(animState.zRot);
        const lowerRad = THREE.MathUtils.degToRad(animState.zLower);
        const upperWorldRad = THREE.MathUtils.degToRad(animState.zUpper);
        zLowerPivot.rotation.z = lowerRad;
        zUpperPivot.rotation.z = upperWorldRad - lowerRad;
        // Self-leveling basket
        zTipGroup.rotation.z = -upperWorldRad;

        const tipWorldPos = new THREE.Vector3();
        zBasket.getWorldPosition(tipWorldPos);
        liveHeightMeters = Math.max(2.0, Math.min(24, tipWorldPos.y * 2.55));

        laserGroup.position.set(tipWorldPos.x, 0, tipWorldPos.z);
        const beamH = Math.max(0.2, tipWorldPos.y);
        laserBeam.scale.set(1, beamH, 1);
        laserBeam.position.y = beamH / 2;
        laserTargetRing.position.y = beamH;
      } else {
        // Scissor Lift Kinematics (2m..16m mapped to 0.7m..6.8m 3D height)
        const normalized = Math.max(0, Math.min(1, (animState.scHeight - 2) / 14));
        const totalStackHeight = 0.8 + normalized * 5.8;
        const stageHeight = totalStackHeight / numStages;
        const sinTheta = Math.min(0.95, Math.max(0.08, stageHeight / armLen));
        const theta = Math.asin(sinTheta);

        const baseY = 0.62;
        for (let i = 0; i < numStages; i++) {
          const pair = scissorArmPairs[i];
          const cy = baseY + i * stageHeight + stageHeight / 2;
          pair.armA_L.position.set(0, cy, 0.45);
          pair.armA_L.rotation.z = theta;

          pair.armB_L.position.set(0, cy, 0.45);
          pair.armB_L.rotation.z = -theta;

          pair.armA_R.position.set(0, cy, -0.45);
          pair.armA_R.rotation.z = theta;

          pair.armB_R.position.set(0, cy, -0.45);
          pair.armB_R.rotation.z = -theta;
        }

        const platformY = baseY + totalStackHeight;
        scPlatform.position.y = platformY;

        scHydRod.scale.set(1, Math.max(0.5, totalStackHeight * 0.85), 1);
        scHydRod.position.set(0, baseY + totalStackHeight * 0.42, 0);

        liveHeightMeters = animState.scHeight;

        // Virtual laser gauge right beside the scissor platform
        laserGroup.position.set(1.75, 0, 0.78);
        laserBeam.scale.set(1, platformY, 1);
        laserBeam.position.y = platformY / 2;
        laserTargetRing.position.y = platformY;
      }

      // Report live height every 6 frames to avoid React re-render overhead
      frameCount++;
      if (frameCount % 6 === 0 && onCalculatedHeightRef.current) {
        onCalculatedHeightRef.current(Number(liveHeightMeters.toFixed(1)));
      }

      orbit.autoRotate = target.autoOrbit;
      orbit.autoRotateSpeed = 0.9;
      orbit.update();
      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      if (!container) return;
      const newW = container.clientWidth || window.innerWidth;
      const newH = container.clientHeight || 600;
      camera.aspect = newW / newH;
      camera.updateProjectionMatrix();
      renderer.setSize(newW, newH);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animId);
      orbit.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      aria-label="Sân khấu Three.js 3D tương tác thiết bị nâng người HLC Rental"
    />
  );
};
