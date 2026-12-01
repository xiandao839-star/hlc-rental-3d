import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import type { MachineType } from '../data/hlcData';

export type CameraPreset = 'overview' | 'hydraulics' | 'basket';

export interface ThreeControlState {
  machineType: MachineType;
  sBoomAngle: number; // 5..72 deg
  sBoomExtend: number; // 0..100 %
  sBoomRotate: number; // 0..360 deg
  zLowerAngle: number; // 15..78 deg
  zUpperAngle: number; // -20..70 deg
  zRotate: number; // 0..360 deg
  scissorHeight: number; // 2..16 m
  autoOrbit: boolean;
}

interface ThreeStageProps {
  controls: ThreeControlState;
  cameraPreset?: CameraPreset;
  onCalculatedHeight?: (heightMeters: number) => void;
  resetCameraSignal?: number;
}

// Create lightweight procedural textures once (zero network overhead, ultra-fast GPU)
function useIndustrialTextures() {
  return useMemo(() => {
    // 1. Soft radial contact shadow texture (replaces expensive real-time ContactShadows)
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 256;
    sCanvas.height = 256;
    const sCtx = sCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 18, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.72)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.36)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(sCanvas);

    // 2. Yellow-Black Industrial Safety Hazard Chevron Stripe
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 256;
    cCanvas.height = 64;
    const cCtx = cCanvas.getContext('2d');
    if (cCtx) {
      cCtx.fillStyle = '#F59E0B';
      cCtx.fillRect(0, 0, 256, 64);
      cCtx.fillStyle = '#0F172A';
      for (let x = -64; x < 320; x += 36) {
        cCtx.beginPath();
        cCtx.moveTo(x, 64);
        cCtx.lineTo(x + 18, 64);
        cCtx.lineTo(x + 42, 0);
        cCtx.lineTo(x + 24, 0);
        cCtx.closePath();
        cCtx.fill();
      }
    }
    const chevronTex = new THREE.CanvasTexture(cCanvas);
    chevronTex.wrapS = THREE.RepeatWrapping;
    chevronTex.wrapT = THREE.ClampToEdgeWrapping;
    chevronTex.repeat.set(2, 1);

    // 3. HLC RENTAL Side Decal Texture
    const dCanvas = document.createElement('canvas');
    dCanvas.width = 512;
    dCanvas.height = 160;
    const dCtx = dCanvas.getContext('2d');
    if (dCtx) {
      dCtx.fillStyle = '#0B192C';
      dCtx.fillRect(0, 0, 512, 160);
      dCtx.strokeStyle = '#0EA5E9';
      dCtx.lineWidth = 4;
      dCtx.strokeRect(4, 4, 504, 152);

      // Stylized H L C RENTAL
      dCtx.font = '800 66px sans-serif';
      dCtx.fillStyle = '#0066FF';
      dCtx.fillText('H', 26, 94);
      dCtx.fillStyle = '#EF4444';
      dCtx.fillText('L', 78, 94);
      dCtx.fillStyle = '#0EA5E9';
      dCtx.fillText('C', 122, 94);

      dCtx.fillStyle = '#FFFFFF';
      dCtx.font = '700 44px sans-serif';
      dCtx.fillText('RENTAL', 190, 90);

      // Safety yellow accent line & hotline
      dCtx.fillStyle = '#F59E0B';
      dCtx.fillRect(26, 112, 460, 6);
      dCtx.font = '600 22px monospace';
      dCtx.fillStyle = '#CBD5E1';
      dCtx.fillText('0984 437 839 · DA NANG', 26, 144);
    }
    const hlcDecalTex = new THREE.CanvasTexture(dCanvas);

    return { shadowTex, chevronTex, hlcDecalTex };
  }, []);
}

// Shared PBR Mechanical Materials
function useMechanicalMaterials(textures: ReturnType<typeof useIndustrialTextures>) {
  return useMemo(() => {
    const matHlcBlue = new THREE.MeshStandardMaterial({
      color: 0x0066ff,
      metalness: 0.5,
      roughness: 0.3,
    });
    const matCyan = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.45,
      roughness: 0.32,
    });
    const matRed = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.42,
      roughness: 0.32,
    });
    const matYellow = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.35,
      roughness: 0.36,
    });
    const matDarkSteel = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.78,
      roughness: 0.38,
    });
    const matCastIron = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.68,
      roughness: 0.55,
    });
    const matChrome = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.96,
      roughness: 0.08,
    });
    const matTire = new THREE.MeshStandardMaterial({
      color: 0x111827,
      metalness: 0.08,
      roughness: 0.9,
    });
    const matNonMarkingTire = new THREE.MeshStandardMaterial({
      color: 0x64748b,
      metalness: 0.08,
      roughness: 0.82,
    });
    const matHose = new THREE.MeshStandardMaterial({
      color: 0x090d16,
      metalness: 0.15,
      roughness: 0.75,
    });
    const matChevron = new THREE.MeshStandardMaterial({
      map: textures.chevronTex,
      roughness: 0.4,
      metalness: 0.2,
    });
    const matDecal = new THREE.MeshStandardMaterial({
      map: textures.hlcDecalTex,
      roughness: 0.35,
      metalness: 0.25,
    });
    const matBeacon = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.4,
      roughness: 0.2,
    });

    return {
      matHlcBlue,
      matCyan,
      matRed,
      matYellow,
      matDarkSteel,
      matCastIron,
      matChrome,
      matTire,
      matNonMarkingTire,
      matHose,
      matChevron,
      matDecal,
      matBeacon,
    };
  }, [textures]);
}

// Detailed Industrial Wheel: Torus tread ribs, cast rim, 6 lug bolts, axle & mudguard fender
const IndustrialWheel: React.FC<{
  position: [number, number, number];
  radius: number;
  width: number;
  tireMat: THREE.Material;
  rimMat: THREE.Material;
  steelMat: THREE.Material;
  chromeMat: THREE.Material;
  hasFender?: boolean;
}> = ({ position, radius, width, tireMat, rimMat, steelMat, chromeMat, hasFender = true }) => {
  const boltAngles = [0, 1, 2, 3, 4, 5];
  const boltDist = radius * 0.34;
  const sideSign = position[2] >= 0 ? 1 : -1;

  return (
    <group position={position}>
      {/* Main Tire Carcass */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={tireMat}>
        <cylinderGeometry args={[radius, radius, width, 20]} />
      </mesh>
      {/* Torus Tread Shoulders */}
      <mesh position={[0, 0, width * 0.32]} material={tireMat}>
        <torusGeometry args={[radius * 0.92, width * 0.18, 8, 20]} />
      </mesh>
      <mesh position={[0, 0, -width * 0.32]} material={tireMat}>
        <torusGeometry args={[radius * 0.92, width * 0.18, 8, 20]} />
      </mesh>
      {/* Tire Tread Lugs (8 ribs) */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * radius, Math.sin(a) * radius, 0]}
            rotation={[0, 0, a]}
            material={tireMat}
          >
            <boxGeometry args={[0.06, 0.08, width * 0.92]} />
          </mesh>
        );
      })}
      {/* Cast Steel Rim */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={rimMat}>
        <cylinderGeometry args={[radius * 0.56, radius * 0.56, width + 0.04, 16]} />
      </mesh>
      {/* Center Hub */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={steelMat}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, width + 0.1, 12]} />
      </mesh>
      {/* 6 Wheel Lug Bolts */}
      {boltAngles.map((i) => {
        const a = (i * Math.PI) / 3;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * boltDist, Math.sin(a) * boltDist, sideSign * (width * 0.54)]}
            rotation={[Math.PI / 2, 0, 0]}
            material={chromeMat}
          >
            <cylinderGeometry args={[0.025, 0.025, 0.04, 6]} />
          </mesh>
        );
      })}
      {/* Steel Mudguard Fender */}
      {hasFender && (
        <mesh position={[0, radius * 0.46, 0]} rotation={[0, 0, 0]} material={steelMat}>
          <cylinderGeometry
            args={[radius * 1.12, radius * 1.12, width * 1.15, 14, 1, true, -Math.PI * 0.42, Math.PI * 0.84]}
          />
        </mesh>
      )}
    </group>
  );
};

// Detailed Platform Basket: 2-tier tubular rails, toe-board, entry gate, joystick box & E-stop
const MechanicalBasket: React.FC<{
  w: number;
  d: number;
  h: number;
  mats: ReturnType<typeof useMechanicalMaterials>;
}> = ({ w, d, h, mats }) => {
  const corners: [number, number][] = [
    [-w / 2 + 0.04, -d / 2 + 0.04],
    [w / 2 - 0.04, -d / 2 + 0.04],
    [-w / 2 + 0.04, d / 2 - 0.04],
    [w / 2 - 0.04, d / 2 - 0.04],
  ];

  return (
    <group>
      {/* Non-slip Steel Floor */}
      <mesh material={mats.matDarkSteel}>
        <boxGeometry args={[w, 0.09, d]} />
      </mesh>
      {/* Yellow Safety Toe-board */}
      <mesh position={[0, 0.12, d / 2 - 0.02]} material={mats.matYellow}>
        <boxGeometry args={[w, 0.16, 0.035]} />
      </mesh>
      <mesh position={[0, 0.12, -d / 2 + 0.02]} material={mats.matYellow}>
        <boxGeometry args={[w, 0.16, 0.035]} />
      </mesh>
      <mesh position={[-w / 2 + 0.02, 0.12, 0]} material={mats.matYellow}>
        <boxGeometry args={[0.035, 0.16, d]} />
      </mesh>
      <mesh position={[w / 2 - 0.02, 0.12, 0]} material={mats.matYellow}>
        <boxGeometry args={[0.035, 0.16, d]} />
      </mesh>

      {/* Corner & Mid Stanchions */}
      {corners.map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, h / 2 + 0.04, cz]} material={mats.matYellow}>
          <cylinderGeometry args={[0.026, 0.026, h, 8]} />
        </mesh>
      ))}
      {/* Entry Gate Frame on Front (+Z) */}
      <mesh position={[-0.28, h / 2 + 0.04, d / 2 - 0.04]} material={mats.matYellow}>
        <cylinderGeometry args={[0.022, 0.022, h, 8]} />
      </mesh>
      <mesh position={[0.28, h / 2 + 0.04, d / 2 - 0.04]} material={mats.matYellow}>
        <cylinderGeometry args={[0.022, 0.022, h, 8]} />
      </mesh>
      {/* Swing Gate Latch Bar (Red Accent) */}
      <mesh position={[0, h * 0.72, d / 2 - 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matRed}>
        <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
      </mesh>

      {/* 2-Tier Tubular Guardrails */}
      {[h, h * 0.55].map((ry, idx) => (
        <group key={idx}>
          <mesh position={[0, ry + 0.04, d / 2 - 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
            <cylinderGeometry args={[0.024, 0.024, w, 8]} />
          </mesh>
          <mesh position={[0, ry + 0.04, -d / 2 + 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
            <cylinderGeometry args={[0.024, 0.024, w, 8]} />
          </mesh>
          <mesh position={[-w / 2 + 0.04, ry + 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.024, 0.024, d, 8]} />
          </mesh>
          <mesh position={[w / 2 - 0.04, ry + 0.04, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.024, 0.024, d, 8]} />
          </mesh>
        </group>
      ))}

      {/* Upper Operator Control Console + Joystick + Red E-Stop */}
      <group position={[w / 2 - 0.22, h * 0.92, 0]}>
        <mesh material={mats.matDarkSteel}>
          <boxGeometry args={[0.32, 0.16, 0.42]} />
        </mesh>
        <mesh position={[0, 0.1, 0]} material={mats.matHlcBlue}>
          <boxGeometry args={[0.28, 0.04, 0.36]} />
        </mesh>
        {/* Joystick Lever */}
        <mesh position={[0, 0.18, -0.08]} material={mats.matChrome}>
          <cylinderGeometry args={[0.015, 0.015, 0.14, 8]} />
        </mesh>
        <mesh position={[0, 0.25, -0.08]} material={mats.matCastIron}>
          <sphereGeometry args={[0.032, 10, 10]} />
        </mesh>
        {/* Red Emergency Stop Mushroom Button */}
        <mesh position={[0.06, 0.14, 0.1]} material={mats.matRed}>
          <cylinderGeometry args={[0.035, 0.03, 0.04, 10]} />
        </mesh>
      </group>
    </group>
  );
};

// Lightweight Concrete Workshop Floor + Static Gradient Contact Shadow
const WorkshopFloor: React.FC<{ shadowTex: THREE.CanvasTexture }> = ({ shadowTex }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[110, 110]} />
      <meshStandardMaterial color={0x0b1220} roughness={0.88} metalness={0.12} />
    </mesh>

    <gridHelper args={[56, 56, 0x0ea5e9, 0x111f38]} position={[0, 0.008, 0]} />

    {/* Static Soft Shadow Plane Under Machine (Zero per-frame GPU shadow cost) */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <planeGeometry args={[7.5, 6.2]} />
      <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
    </mesh>

    {/* Safety Yellow Bay Markings */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
      <ringGeometry args={[3.25, 3.36, 48]} />
      <meshBasicMaterial color={0xf59e0b} transparent opacity={0.8} side={THREE.DoubleSide} />
    </mesh>
    {[
      [0, 0.013, 4.4, 9.2, 0.08],
      [0, 0.013, -4.4, 9.2, 0.08],
      [4.6, 0.013, 0, 0.08, 8.8],
      [-4.6, 0.013, 0, 0.08, 8.8],
    ].map(([x, y, z, w, d], i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial color={0xf59e0b} transparent opacity={0.45} />
      </mesh>
    ))}
  </group>
);

interface SceneContentProps {
  controls: ThreeControlState;
  cameraPreset: CameraPreset;
  onCalculatedHeight?: (h: number) => void;
  resetCameraSignal: number;
}

const SceneContent: React.FC<SceneContentProps> = ({
  controls,
  cameraPreset,
  onCalculatedHeight,
  resetCameraSignal,
}) => {
  const textures = useIndustrialTextures();
  const mats = useMechanicalMaterials(textures);
  const { camera } = useThree();
  const orbitRef = useRef<OrbitControlsImpl | null>(null);

  // S-Boom refs
  const sTurntableRef = useRef<THREE.Group>(null);
  const sBoomPivotRef = useRef<THREE.Group>(null);
  const sTeleGroupRef = useRef<THREE.Group>(null);
  const sTipGroupRef = useRef<THREE.Group>(null);
  const sBasketRef = useRef<THREE.Group>(null);
  const sCylBarrelRef = useRef<THREE.Group>(null);
  const sCylRodRef = useRef<THREE.Mesh>(null);

  // Z-Boom refs
  const zTurntableRef = useRef<THREE.Group>(null);
  const zLowerPivotRef = useRef<THREE.Group>(null);
  const zUpperPivotRef = useRef<THREE.Group>(null);
  const zTipGroupRef = useRef<THREE.Group>(null);
  const zBasketRef = useRef<THREE.Group>(null);
  const zCylBarrelRef = useRef<THREE.Group>(null);
  const zCylRodRef = useRef<THREE.Mesh>(null);

  // Scissor Lift refs
  const scPlatformRef = useRef<THREE.Group>(null);
  const scHydRodRef = useRef<THREE.Mesh>(null);
  const scArmRefs = useRef<(THREE.Mesh | null)[]>([]);
  const scPinRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Laser Gauge refs
  const laserGroupRef = useRef<THREE.Group>(null);
  const laserBeamRef = useRef<THREE.Mesh>(null);
  const laserRingRef = useRef<THREE.Mesh>(null);

  // Pre-allocated math helpers (zero allocation in useFrame)
  const tipWorldVec = useMemo(() => new THREE.Vector3(), []);
  const cylTargetVec = useMemo(() => new THREE.Vector3(), []);

  const animState = useRef({
    sAngle: controls.sBoomAngle,
    sExtend: controls.sBoomExtend,
    sRot: controls.sBoomRotate,
    zLower: controls.zLowerAngle,
    zUpper: controls.zUpperAngle,
    zRot: controls.zRotate,
    scHeight: controls.scissorHeight,
    camTransitioning: false,
    targetCamPos: new THREE.Vector3(12.2, 7.2, 12.2),
    targetOrbit: new THREE.Vector3(1.2, 3.6, 0),
  });

  const frameCount = useRef(0);

  useEffect(() => {
    const st = animState.current;
    st.camTransitioning = true;

    if (cameraPreset === 'hydraulics') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(4.8, 3.0, 5.0);
        st.targetOrbit.set(0, 1.8, 0);
      } else {
        st.targetCamPos.set(5.4, 3.2, 5.8);
        st.targetOrbit.set(0.3, 1.7, 0);
      }
    } else if (cameraPreset === 'basket') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(5.2, 7.2, 5.5);
        st.targetOrbit.set(0, 4.4, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(7.8, 8.6, 7.2);
        st.targetOrbit.set(3.0, 5.0, 0);
      } else {
        st.targetCamPos.set(9.8, 10.2, 8.4);
        st.targetOrbit.set(4.2, 5.8, 0);
      }
    } else {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(7.8, 5.6, 8.6);
        st.targetOrbit.set(0, 2.6, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(10.8, 6.8, 11.4);
        st.targetOrbit.set(1.0, 3.4, 0);
      } else {
        st.targetCamPos.set(12.2, 7.4, 12.2);
        st.targetOrbit.set(1.2, 3.8, 0);
      }
    }
  }, [cameraPreset, controls.machineType, resetCameraSignal]);

  const numStages = 4;
  const armLen = 2.15;

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    const st = animState.current;
    const lerp = 0.12;

    st.sAngle += (controls.sBoomAngle - st.sAngle) * lerp;
    st.sExtend += (controls.sBoomExtend - st.sExtend) * lerp;
    st.sRot += (controls.sBoomRotate - st.sRot) * lerp;
    st.zLower += (controls.zLowerAngle - st.zLower) * lerp;
    st.zUpper += (controls.zUpperAngle - st.zUpper) * lerp;
    st.zRot += (controls.zRotate - st.zRot) * lerp;
    st.scHeight += (controls.scissorHeight - st.scHeight) * lerp;

    // Pulse warning beacon
    mats.matBeacon.emissiveIntensity = 1.0 + Math.sin(elapsed * 6.0) * 0.7;

    let liveHeightMeters = 0;

    if (controls.machineType === 's-boom') {
      if (sTurntableRef.current) sTurntableRef.current.rotation.y = THREE.MathUtils.degToRad(st.sRot);
      const pitchRad = THREE.MathUtils.degToRad(st.sAngle);
      if (sBoomPivotRef.current) sBoomPivotRef.current.rotation.z = pitchRad;
      if (sTipGroupRef.current) sTipGroupRef.current.rotation.z = -pitchRad;
      if (sTeleGroupRef.current) sTeleGroupRef.current.position.x = (st.sExtend / 100) * 3.8;

      // Real-time Hydraulic Lift Cylinder kinematics (Turntable lug [0.45, 0.55] -> Boom lug at r=2.15 from pivot [-0.75, 0.98])
      if (sCylBarrelRef.current && sCylRodRef.current) {
        const lugX = -0.75 + Math.cos(pitchRad) * 2.25;
        const lugY = 0.98 + Math.sin(pitchRad) * 2.25;
        const dx = lugX - 0.45;
        const dy = lugY - 0.55;
        const dist = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        sCylBarrelRef.current.rotation.z = angle;
        const rodLen = Math.max(0.4, dist - 0.9);
        sCylRodRef.current.scale.set(1, rodLen, 1);
        sCylRodRef.current.position.set(0.9 + rodLen * 0.45, 0, 0);
      }

      if (sBasketRef.current && laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        sBasketRef.current.getWorldPosition(tipWorldVec);
        liveHeightMeters = Math.max(2.5, Math.min(45, tipWorldVec.y * 3.6));
        laserGroupRef.current.position.set(tipWorldVec.x, 0, tipWorldVec.z);
        const beamH = Math.max(0.2, tipWorldVec.y);
        laserBeamRef.current.scale.set(1, beamH, 1);
        laserBeamRef.current.position.y = beamH / 2;
        laserRingRef.current.position.y = beamH;
      }
    } else if (controls.machineType === 'z-boom') {
      if (zTurntableRef.current) zTurntableRef.current.rotation.y = THREE.MathUtils.degToRad(st.zRot);
      const lowerRad = THREE.MathUtils.degToRad(st.zLower);
      const upperWorldRad = THREE.MathUtils.degToRad(st.zUpper);
      if (zLowerPivotRef.current) zLowerPivotRef.current.rotation.z = lowerRad;
      if (zUpperPivotRef.current) zUpperPivotRef.current.rotation.z = upperWorldRad - lowerRad;
      if (zTipGroupRef.current) zTipGroupRef.current.rotation.z = -upperWorldRad;

      // Dynamic Z-Boom Lower Hydraulic Cylinder
      if (zCylBarrelRef.current && zCylRodRef.current) {
        cylTargetVec.set(-0.45 + Math.cos(lowerRad) * 1.95, 0.78 + Math.sin(lowerRad) * 1.95, 0);
        const dx = cylTargetVec.x - 0.35;
        const dy = cylTargetVec.y - 0.48;
        const dist = Math.hypot(dx, dy);
        zCylBarrelRef.current.rotation.z = Math.atan2(dy, dx);
        const rodLen = Math.max(0.35, dist - 0.75);
        zCylRodRef.current.scale.set(1, rodLen, 1);
        zCylRodRef.current.position.set(0.75 + rodLen * 0.45, 0, 0);
      }

      if (zBasketRef.current && laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        zBasketRef.current.getWorldPosition(tipWorldVec);
        liveHeightMeters = Math.max(2.0, Math.min(24, tipWorldVec.y * 2.55));
        laserGroupRef.current.position.set(tipWorldVec.x, 0, tipWorldVec.z);
        const beamH = Math.max(0.2, tipWorldVec.y);
        laserBeamRef.current.scale.set(1, beamH, 1);
        laserBeamRef.current.position.y = beamH / 2;
        laserRingRef.current.position.y = beamH;
      }
    } else {
      // True 4-stage X-Scissor kinematics + central pivot pins
      const normalized = Math.max(0, Math.min(1, (st.scHeight - 2) / 14));
      const totalStackHeight = 0.8 + normalized * 5.6;
      const stageHeight = totalStackHeight / numStages;
      const sinTheta = Math.min(0.95, Math.max(0.08, stageHeight / armLen));
      const theta = Math.asin(sinTheta);
      const baseY = 0.62;

      for (let i = 0; i < numStages; i++) {
        const cy = baseY + i * stageHeight + stageHeight / 2;
        const aL = scArmRefs.current[i * 4];
        const bL = scArmRefs.current[i * 4 + 1];
        const aR = scArmRefs.current[i * 4 + 2];
        const bR = scArmRefs.current[i * 4 + 3];
        const pin = scPinRefs.current[i];

        if (aL) {
          aL.position.set(0, cy, 0.46);
          aL.rotation.z = theta;
        }
        if (bL) {
          bL.position.set(0, cy, 0.42);
          bL.rotation.z = -theta;
        }
        if (aR) {
          aR.position.set(0, cy, -0.46);
          aR.rotation.z = theta;
        }
        if (bR) {
          bR.position.set(0, cy, -0.42);
          bR.rotation.z = -theta;
        }
        if (pin) {
          pin.position.set(0, cy, 0);
        }
      }

      const platformY = baseY + totalStackHeight;
      if (scPlatformRef.current) scPlatformRef.current.position.y = platformY;
      if (scHydRodRef.current) {
        scHydRodRef.current.scale.set(1, Math.max(0.5, totalStackHeight * 0.86), 1);
        scHydRodRef.current.position.set(0, baseY + totalStackHeight * 0.42, 0);
      }

      liveHeightMeters = st.scHeight;
      if (laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        laserGroupRef.current.position.set(1.72, 0, 0.78);
        laserBeamRef.current.scale.set(1, platformY, 1);
        laserBeamRef.current.position.y = platformY / 2;
        laserRingRef.current.position.y = platformY;
      }
    }

    if (st.camTransitioning && orbitRef.current) {
      camera.position.lerp(st.targetCamPos, 0.08);
      orbitRef.current.target.lerp(st.targetOrbit, 0.08);
      if (
        camera.position.distanceTo(st.targetCamPos) < 0.08 &&
        orbitRef.current.target.distanceTo(st.targetOrbit) < 0.08
      ) {
        st.camTransitioning = false;
      }
    }

    frameCount.current++;
    if (frameCount.current % 6 === 0 && onCalculatedHeight) {
      onCalculatedHeight(Number(liveHeightMeters.toFixed(1)));
    }
  });

  const sBaseBoomLen = 5.2;
  const sTeleBoomLen = 4.6;
  const zLowerLen = 4.2;
  const zUpperLen = 4.0;

  return (
    <>
      <color attach="background" args={['#070D17']} />
      <fogExp2 attach="fog" args={['#070D17', 0.015]} />

      {/* Lightweight Single-Frame Warehouse Environment for Realistic Metal Reflections */}
      <Environment preset="warehouse" resolution={128} frames={1} />
      <hemisphereLight args={[0x93c5fd, 0x0b1220, 0.7]} />
      <directionalLight position={[12, 20, 12]} intensity={1.75} />
      <directionalLight position={[-10, 8, -10]} intensity={0.65} color={0x38bdf8} />

      <WorkshopFloor shadowTex={textures.shadowTex} />

      {/* ================================================================= */}
      {/* 1. S-BOOM LIFT (26m–45m) — Full Mechanical Detailing */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 's-boom'}>
        {/* Heavy Welded Chassis + Axles */}
        <mesh position={[0, 0.65, 0]} material={mats.matDarkSteel}>
          <boxGeometry args={[3.4, 0.42, 2.05]} />
        </mesh>
        <mesh position={[-1.35, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.14, 0.14, 2.5, 10]} />
        </mesh>
        <mesh position={[1.35, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.14, 0.14, 2.5, 10]} />
        </mesh>
        {/* Front & Rear Yellow-Black Hazard Bumpers */}
        <mesh position={[1.72, 0.65, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.06, 0.34, 1.98]} />
        </mesh>
        <mesh position={[-1.72, 0.65, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.06, 0.34, 1.98]} />
        </mesh>

        {/* 4 Heavy-Duty Off-road Wheels with Treads, Bolts & Fenders */}
        {(
          [
            [-1.35, 0.55, 1.25],
            [1.35, 0.55, 1.25],
            [-1.35, 0.55, -1.25],
            [1.35, 0.55, -1.25],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <IndustrialWheel
            key={i}
            position={pos}
            radius={0.55}
            width={0.42}
            tireMat={mats.matTire}
            rimMat={mats.matYellow}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
          />
        ))}

        {/* Slew Bearing Ring */}
        <mesh position={[0, 0.96, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.88, 0.92, 0.24, 20]} />
        </mesh>

        {/* Turntable Assembly */}
        <group ref={sTurntableRef} position={[0, 1.08, 0]}>
          {/* Main Engine Cowling */}
          <mesh position={[-0.2, 0.5, 0]} material={mats.matHlcBlue}>
            <boxGeometry args={[2.55, 0.94, 1.96]} />
          </mesh>
          {/* Curved Cast Iron Counterweight at Rear */}
          <mesh position={[-1.45, 0.48, 0]} material={mats.matCastIron}>
            <cylinderGeometry args={[0.98, 0.98, 0.9, 18, 1, false, Math.PI * 0.5, Math.PI]} />
          </mesh>
          {/* Rear Safety Chevron Strip on Counterweight */}
          <mesh position={[-2.38, 0.36, 0]} material={mats.matChevron}>
            <boxGeometry args={[0.06, 0.22, 1.15]} />
          </mesh>
          {/* HLC RENTAL Side Decals */}
          <mesh position={[-0.2, 0.54, 0.99]} material={mats.matDecal}>
            <planeGeometry args={[1.65, 0.52]} />
          </mesh>
          <mesh position={[-0.2, 0.54, -0.99]} rotation={[0, Math.PI, 0]} material={mats.matDecal}>
            <planeGeometry args={[1.65, 0.52]} />
          </mesh>
          {/* Engine Cooling Louver Slats */}
          {[0.25, 0.37, 0.49, 0.61].map((ly, idx) => (
            <mesh key={idx} position={[0.85, ly, 0.99]} material={mats.matCastIron}>
              <boxGeometry args={[0.38, 0.04, 0.03]} />
            </mesh>
          ))}
          {/* Hydraulic Oil Tank & Cap */}
          <mesh position={[0.72, 0.42, -1.04]} material={mats.matDarkSteel}>
            <boxGeometry args={[0.68, 0.58, 0.26]} />
          </mesh>
          <mesh position={[0.72, 0.74, -1.04]} material={mats.matRed}>
            <cylinderGeometry args={[0.06, 0.06, 0.08, 10]} />
          </mesh>
          {/* Rooftop Warning Beacon */}
          <mesh position={[-1.25, 1.06, 0.68]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.08, 0.1, 0.18, 12]} />
          </mesh>

          {/* Dynamic Articulated Hydraulic Lift Cylinder (Tracks Boom Pitch!) */}
          <group ref={sCylBarrelRef} position={[0.45, 0.55, 0]}>
            <mesh position={[0.75, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matDarkSteel}>
              <cylinderGeometry args={[0.11, 0.11, 1.5, 12]} />
            </mesh>
            <mesh ref={sCylRodRef} position={[1.4, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matChrome}>
              <cylinderGeometry args={[0.065, 0.065, 1, 12]} />
            </mesh>
          </group>

          {/* Boom Pivot */}
          <group ref={sBoomPivotRef} position={[-0.75, 0.98, 0]}>
            {/* Base Boom */}
            <mesh position={[sBaseBoomLen / 2, 0, 0]} material={mats.matHlcBlue}>
              <boxGeometry args={[sBaseBoomLen, 0.44, 0.42]} />
            </mesh>
            {/* Reinforcement Collars / Ribs */}
            {[1.0, 2.5, 4.0, 5.1].map((rx, idx) => (
              <mesh key={idx} position={[rx, 0, 0]} material={mats.matDarkSteel}>
                <boxGeometry args={[0.16, 0.49, 0.48]} />
              </mesh>
            ))}
            {/* Black Hydraulic Hose / Cable Track along Boom */}
            <mesh position={[sBaseBoomLen / 2, 0.26, 0.18]} material={mats.matHose}>
              <boxGeometry args={[sBaseBoomLen * 0.95, 0.09, 0.09]} />
            </mesh>

            {/* Telescopic Inner Boom Section */}
            <group ref={sTeleGroupRef}>
              <mesh position={[sBaseBoomLen - sTeleBoomLen / 2 + 0.3, 0, 0]} material={mats.matChrome}>
                <boxGeometry args={[sTeleBoomLen, 0.31, 0.3]} />
              </mesh>
              <mesh position={[sBaseBoomLen + 0.28, 0, 0]} material={mats.matRed}>
                <boxGeometry args={[0.18, 0.36, 0.36]} />
              </mesh>
              {/* Jib & Self-Leveling Safety Basket */}
              <group ref={sTipGroupRef} position={[sBaseBoomLen + 0.45, 0, 0]}>
                <mesh position={[0.45, 0.05, 0]} material={mats.matRed}>
                  <boxGeometry args={[1.1, 0.16, 0.16]} />
                </mesh>
                <group ref={sBasketRef} position={[1.2, 0.05, 0]}>
                  <MechanicalBasket w={1.55} d={0.95} h={1.08} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 2. Z-BOOM LIFT (16m–24m) — Articulated Knuckle + Hydraulics */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 'z-boom'}>
        <mesh position={[0, 0.58, 0]} material={mats.matDarkSteel}>
          <boxGeometry args={[2.8, 0.4, 1.85]} />
        </mesh>
        <mesh position={[1.42, 0.58, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.05, 0.32, 1.78]} />
        </mesh>
        <mesh position={[-1.42, 0.58, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.05, 0.32, 1.78]} />
        </mesh>
        {(
          [
            [-1.05, 0.46, 1.08],
            [1.05, 0.46, 1.08],
            [-1.05, 0.46, -1.08],
            [1.05, 0.46, -1.08],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <IndustrialWheel
            key={i}
            position={pos}
            radius={0.46}
            width={0.36}
            tireMat={mats.matTire}
            rimMat={mats.matRed}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
          />
        ))}

        <group ref={zTurntableRef} position={[0, 0.88, 0]}>
          <mesh position={[-0.15, 0.46, 0]} material={mats.matHlcBlue}>
            <boxGeometry args={[2.05, 0.86, 1.74]} />
          </mesh>
          {/* Curved Rear Counterweight */}
          <mesh position={[-1.1, 0.44, 0]} material={mats.matCastIron}>
            <cylinderGeometry args={[0.86, 0.86, 0.82, 16, 1, false, Math.PI * 0.5, Math.PI]} />
          </mesh>
          {/* HLC RENTAL Side Decals */}
          <mesh position={[-0.15, 0.48, 0.88]} material={mats.matDecal}>
            <planeGeometry args={[1.45, 0.46]} />
          </mesh>
          <mesh position={[-0.15, 0.48, -0.88]} rotation={[0, Math.PI, 0]} material={mats.matDecal}>
            <planeGeometry args={[1.45, 0.46]} />
          </mesh>
          <mesh position={[-0.95, 0.98, 0.58]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.075, 0.095, 0.16, 12]} />
          </mesh>

          {/* Dynamic Lower Lift Cylinder */}
          <group ref={zCylBarrelRef} position={[0.35, 0.48, 0]}>
            <mesh position={[0.62, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matDarkSteel}>
              <cylinderGeometry args={[0.095, 0.095, 1.25, 10]} />
            </mesh>
            <mesh ref={zCylRodRef} position={[1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matChrome}>
              <cylinderGeometry args={[0.055, 0.055, 1, 10]} />
            </mesh>
          </group>

          {/* Lower Z-Arm */}
          <group ref={zLowerPivotRef} position={[-0.45, 0.78, 0]}>
            <mesh position={[zLowerLen / 2, 0, 0]} material={mats.matHlcBlue}>
              <boxGeometry args={[zLowerLen, 0.34, 0.32]} />
            </mesh>
            <mesh position={[zLowerLen / 2, 0.21, 0.14]} material={mats.matHose}>
              <boxGeometry args={[zLowerLen * 0.92, 0.07, 0.07]} />
            </mesh>
            <mesh position={[zLowerLen, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matRed}>
              <cylinderGeometry args={[0.25, 0.25, 0.46, 14]} />
            </mesh>

            {/* Upper Z-Arm */}
            <group ref={zUpperPivotRef} position={[zLowerLen, 0, 0]}>
              <mesh position={[zUpperLen / 2, 0, 0]} material={mats.matCyan}>
                <boxGeometry args={[zUpperLen, 0.27, 0.26]} />
              </mesh>
              <mesh position={[zUpperLen / 2, 0.17, 0.11]} material={mats.matHose}>
                <boxGeometry args={[zUpperLen * 0.92, 0.06, 0.06]} />
              </mesh>
              <group ref={zTipGroupRef} position={[zUpperLen, 0, 0]}>
                <mesh position={[0.42, 0, 0]} material={mats.matRed}>
                  <boxGeometry args={[0.95, 0.14, 0.14]} />
                </mesh>
                <group ref={zBasketRef} position={[1.15, 0, 0]}>
                  <MechanicalBasket w={1.42} d={0.9} h={1.02} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>

        {/* Translucent Obstacle Beam Reference */}
        <group>
          <mesh position={[3.2, 1.9, -2.0]}>
            <boxGeometry args={[0.32, 3.8, 0.32]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.22} />
          </mesh>
          <mesh position={[3.2, 1.9, 2.0]}>
            <boxGeometry args={[0.32, 3.8, 0.32]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.22} />
          </mesh>
          <mesh position={[3.2, 3.8, 0]}>
            <boxGeometry args={[0.42, 0.42, 4.4]} />
            <meshStandardMaterial color={0xf59e0b} transparent opacity={0.28} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 3. SCISSOR LIFT (8m–16m) — Mechanical X-Scissor Linkage */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 'scissor'}>
        {/* Electric Chassis + Battery Tray + Pothole Guards */}
        <mesh position={[0, 0.44, 0]} material={mats.matHlcBlue}>
          <boxGeometry args={[2.62, 0.42, 1.36]} />
        </mesh>
        <mesh position={[0, 0.24, 0.69]} material={mats.matChevron}>
          <boxGeometry args={[1.45, 0.12, 0.04]} />
        </mesh>
        <mesh position={[0, 0.24, -0.69]} material={mats.matChevron}>
          <boxGeometry args={[1.45, 0.12, 0.04]} />
        </mesh>
        {/* HLC RENTAL Side Decals */}
        <mesh position={[0, 0.46, 0.69]} material={mats.matDecal}>
          <planeGeometry args={[1.2, 0.34]} />
        </mesh>
        <mesh position={[0, 0.46, -0.69]} rotation={[0, Math.PI, 0]} material={mats.matDecal}>
          <planeGeometry args={[1.2, 0.34]} />
        </mesh>

        {/* Non-Marking Solid Wheels */}
        {(
          [
            [-0.95, 0.26, 0.72],
            [0.95, 0.26, 0.72],
            [-0.95, 0.26, -0.72],
            [0.95, 0.26, -0.72],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <IndustrialWheel
            key={i}
            position={pos}
            radius={0.26}
            width={0.2}
            tireMat={mats.matNonMarkingTire}
            rimMat={mats.matYellow}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
            hasFender={false}
          />
        ))}

        {/* 4-Stage Mechanical X-Scissor Arms + Central Pivot Pins */}
        {Array.from({ length: numStages }).map((_, i) => (
          <React.Fragment key={i}>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4] = el;
              }}
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.095, 0.065]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 1] = el;
              }}
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.095, 0.065]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 2] = el;
              }}
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.095, 0.065]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 3] = el;
              }}
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.095, 0.065]} />
            </mesh>
            {/* Cross-Joint Mechanical Pivot Pin */}
            <mesh
              ref={(el) => {
                scPinRefs.current[i] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.matChrome}
            >
              <cylinderGeometry args={[0.045, 0.045, 1.06, 10]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Central Chrome Hydraulic Lift Cylinder */}
        <mesh ref={scHydRodRef} material={mats.matChrome}>
          <cylinderGeometry args={[0.065, 0.065, 1, 10]} />
        </mesh>

        {/* Extendable Scissor Platform */}
        <group ref={scPlatformRef}>
          <MechanicalBasket w={2.58} d={1.32} h={1.12} mats={mats} />
          <mesh position={[1.1, 1.22, 0.56]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.065, 0.08, 0.14, 10]} />
          </mesh>
        </group>
      </group>

      {/* LASER HEIGHT GAUGE (Lightweight, crisp without Bloom) */}
      <group ref={laserGroupRef}>
        <mesh ref={laserBeamRef}>
          <cylinderGeometry args={[0.022, 0.022, 1, 8]} />
          <meshBasicMaterial color={0x22d3ee} transparent opacity={0.9} />
        </mesh>
        <mesh ref={laserRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.16, 0.24, 20]} />
          <meshBasicMaterial color={0x22d3ee} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <ringGeometry args={[0.2, 0.28, 20]} />
          <meshBasicMaterial color={0x0ea5e9} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <OrbitControls
        ref={orbitRef}
        enableDamping
        dampingFactor={0.07}
        maxPolarAngle={Math.PI / 2 - 0.04}
        minDistance={4.2}
        maxDistance={36}
        autoRotate={controls.autoOrbit}
        autoRotateSpeed={0.9}
        onStart={() => {
          animState.current.camTransitioning = false;
        }}
      />
    </>
  );
};

export const ThreeStage: React.FC<ThreeStageProps> = ({
  controls,
  cameraPreset = 'overview',
  onCalculatedHeight,
  resetCameraSignal = 0,
}) => {
  const enableAntialias =
    typeof window !== 'undefined' ? window.devicePixelRatio <= 1 : true;

  return (
    <div
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label="Sân khấu Three.js 3D tương tác thiết bị nâng người HLC Rental"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [12.2, 7.4, 12.2], fov: 44, near: 0.1, far: 160 }}
        gl={{
          antialias: enableAntialias,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.1,
        }}
      >
        <SceneContent
          controls={controls}
          cameraPreset={cameraPreset}
          onCalculatedHeight={onCalculatedHeight}
          resetCameraSignal={resetCameraSignal}
        />
      </Canvas>
    </div>
  );
};
