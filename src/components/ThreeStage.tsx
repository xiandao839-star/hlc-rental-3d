import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, OrbitControls } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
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

// Shared PBR Materials for Industrial Mechanical Realism
function useMechanicalMaterials() {
  return useMemo(() => {
    const matHlcBlue = new THREE.MeshStandardMaterial({
      color: 0x0066ff,
      metalness: 0.55,
      roughness: 0.28,
      envMapIntensity: 1.3,
    });
    const matCyan = new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      metalness: 0.5,
      roughness: 0.3,
      envMapIntensity: 1.25,
    });
    const matRed = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      metalness: 0.45,
      roughness: 0.3,
      envMapIntensity: 1.2,
    });
    const matYellow = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.38,
      roughness: 0.34,
      envMapIntensity: 1.15,
    });
    const matDarkSteel = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.78,
      roughness: 0.38,
      envMapIntensity: 1.25,
    });
    const matChrome = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.96,
      roughness: 0.07,
      envMapIntensity: 1.7,
    });
    const matTire = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.08,
      roughness: 0.88,
    });
    const matNonMarkingTire = new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.08,
      roughness: 0.78,
    });
    const matBeacon = new THREE.MeshStandardMaterial({
      color: new THREE.Color(2.2, 1.4, 0.1),
      emissive: new THREE.Color(2.4, 1.45, 0.05),
      emissiveIntensity: 1.8,
      roughness: 0.15,
      toneMapped: false,
    });
    return {
      matHlcBlue,
      matCyan,
      matRed,
      matYellow,
      matDarkSteel,
      matChrome,
      matTire,
      matNonMarkingTire,
      matBeacon,
    };
  }, []);
}

const WheelMesh: React.FC<{
  position: [number, number, number];
  radius: number;
  width: number;
  tireMat: THREE.Material;
  hubMat: THREE.Material;
  darkSteelMat: THREE.Material;
}> = ({ position, radius, width, tireMat, hubMat, darkSteelMat }) => (
  <group position={position}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow material={tireMat}>
      <cylinderGeometry args={[radius, radius, width, 24]} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={hubMat}>
      <cylinderGeometry args={[radius * 0.56, radius * 0.56, width + 0.04, 16]} />
    </mesh>
    <mesh rotation={[Math.PI / 2, 0, 0]} material={darkSteelMat}>
      <cylinderGeometry args={[radius * 0.22, radius * 0.22, width + 0.08, 12]} />
    </mesh>
  </group>
);

const SafetyBasket: React.FC<{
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
      <mesh castShadow material={mats.matDarkSteel}>
        <boxGeometry args={[w, 0.1, d]} />
      </mesh>
      {/* Toe-boards */}
      <mesh position={[0, 0.12, d / 2 - 0.02]} material={mats.matYellow}>
        <boxGeometry args={[w, 0.16, 0.04]} />
      </mesh>
      <mesh position={[0, 0.12, -d / 2 + 0.02]} material={mats.matYellow}>
        <boxGeometry args={[w, 0.16, 0.04]} />
      </mesh>
      <mesh position={[-w / 2 + 0.02, 0.12, 0]} material={mats.matYellow}>
        <boxGeometry args={[0.04, 0.16, d]} />
      </mesh>
      <mesh position={[w / 2 - 0.02, 0.12, 0]} material={mats.matYellow}>
        <boxGeometry args={[0.04, 0.16, d]} />
      </mesh>
      {/* Corner Posts */}
      {corners.map(([cx, cz], idx) => (
        <mesh key={idx} position={[cx, h / 2 + 0.05, cz]} castShadow material={mats.matYellow}>
          <cylinderGeometry args={[0.028, 0.028, h, 8]} />
        </mesh>
      ))}
      {/* Top & Mid Rails */}
      {[h, h * 0.55].map((ry, idx) => (
        <group key={idx}>
          <mesh position={[0, ry + 0.05, d / 2 - 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
            <cylinderGeometry args={[0.025, 0.025, w, 8]} />
          </mesh>
          <mesh position={[0, ry + 0.05, -d / 2 + 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
            <cylinderGeometry args={[0.025, 0.025, w, 8]} />
          </mesh>
          <mesh position={[-w / 2 + 0.04, ry + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.025, 0.025, d, 8]} />
          </mesh>
          <mesh position={[w / 2 - 0.04, ry + 0.05, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.025, 0.025, d, 8]} />
          </mesh>
        </group>
      ))}
      {/* Control Console */}
      <mesh position={[w / 2 - 0.22, h * 0.85, 0]} material={mats.matHlcBlue}>
        <boxGeometry args={[0.32, 0.22, 0.24]} />
      </mesh>
    </group>
  );
};

// Concrete Workshop Floor + Yellow Safety Lines (#0B1220 & #F59E0B)
const WorkshopFloor: React.FC = () => {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[120, 120]} />
        <meshStandardMaterial color={0x0b1220} roughness={0.86} metalness={0.14} />
      </mesh>

      {/* Subtle Workshop Bay Grid */}
      <gridHelper args={[60, 60, 0x0ea5e9, 0x111f38]} position={[0, 0.008, 0]} />

      {/* Safety Yellow Bay Markings (#F59E0B) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[3.25, 3.38, 64]} />
        <meshBasicMaterial color={0xf59e0b} transparent opacity={0.85} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
        <ringGeometry args={[2.38, 2.45, 64]} />
        <meshBasicMaterial color={0x0ea5e9} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>

      {/* Rectangular Safety Bay Lines */}
      {[
        [0, 0.013, 4.4, 9.2, 0.09],
        [0, 0.013, -4.4, 9.2, 0.09],
        [4.6, 0.013, 0, 0.09, 8.8],
        [-4.6, 0.013, 0, 0.09, 8.8],
      ].map(([x, y, z, w, d], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
          <planeGeometry args={[w, d]} />
          <meshBasicMaterial color={0xf59e0b} transparent opacity={0.5} />
        </mesh>
      ))}
    </group>
  );
};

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
  const mats = useMechanicalMaterials();
  const { camera } = useThree();
  const orbitRef = useRef<OrbitControlsImpl | null>(null);

  // Refs for S-Boom
  const sTurntableRef = useRef<THREE.Group>(null);
  const sBoomPivotRef = useRef<THREE.Group>(null);
  const sTeleGroupRef = useRef<THREE.Group>(null);
  const sTipGroupRef = useRef<THREE.Group>(null);
  const sBasketRef = useRef<THREE.Group>(null);

  // Refs for Z-Boom
  const zTurntableRef = useRef<THREE.Group>(null);
  const zLowerPivotRef = useRef<THREE.Group>(null);
  const zUpperPivotRef = useRef<THREE.Group>(null);
  const zTipGroupRef = useRef<THREE.Group>(null);
  const zBasketRef = useRef<THREE.Group>(null);

  // Refs for Scissor Lift
  const scPlatformRef = useRef<THREE.Group>(null);
  const scHydRodRef = useRef<THREE.Mesh>(null);
  const scArmRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Refs for Laser Gauge
  const laserGroupRef = useRef<THREE.Group>(null);
  const laserBeamRef = useRef<THREE.Mesh>(null);
  const laserRingRef = useRef<THREE.Mesh>(null);

  // Smooth interpolation state
  const animState = useRef({
    sAngle: controls.sBoomAngle,
    sExtend: controls.sBoomExtend,
    sRot: controls.sBoomRotate,
    zLower: controls.zLowerAngle,
    zUpper: controls.zUpperAngle,
    zRot: controls.zRotate,
    scHeight: controls.scissorHeight,
    camTransitioning: false,
    targetCamPos: new THREE.Vector3(13.5, 8.2, 13.5),
    targetOrbit: new THREE.Vector3(1.5, 4.0, 0),
  });

  const frameCount = useRef(0);
  const tipWorldVec = useMemo(() => new THREE.Vector3(), []);

  // Trigger smooth camera preset transition
  useEffect(() => {
    const st = animState.current;
    st.camTransitioning = true;

    if (cameraPreset === 'hydraulics') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(4.8, 3.2, 5.2);
        st.targetOrbit.set(0, 1.8, 0);
      } else {
        st.targetCamPos.set(5.6, 3.6, 6.2);
        st.targetOrbit.set(0.4, 1.8, 0);
      }
    } else if (cameraPreset === 'basket') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(5.4, 7.6, 5.8);
        st.targetOrbit.set(0, 4.6, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(8.2, 9.2, 7.5);
        st.targetOrbit.set(3.2, 5.4, 0);
      } else {
        st.targetCamPos.set(10.5, 10.8, 8.8);
        st.targetOrbit.set(4.5, 6.2, 0);
      }
    } else {
      // overview
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(8.5, 6.2, 9.5);
        st.targetOrbit.set(0, 2.8, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(11.5, 7.5, 12.5);
        st.targetOrbit.set(1.2, 3.6, 0);
      } else {
        st.targetCamPos.set(13.5, 8.2, 13.5);
        st.targetOrbit.set(1.5, 4.2, 0);
      }
    }
  }, [cameraPreset, controls.machineType, resetCameraSignal]);

  const numStages = 4;
  const armLen = 2.15;

  useFrame((state) => {
    const elapsed = state.clock.getElapsedTime();
    const st = animState.current;
    const lerp = 0.1;

    st.sAngle += (controls.sBoomAngle - st.sAngle) * lerp;
    st.sExtend += (controls.sBoomExtend - st.sExtend) * lerp;
    st.sRot += (controls.sBoomRotate - st.sRot) * lerp;
    st.zLower += (controls.zLowerAngle - st.zLower) * lerp;
    st.zUpper += (controls.zUpperAngle - st.zUpper) * lerp;
    st.zRot += (controls.zRotate - st.zRot) * lerp;
    st.scHeight += (controls.scissorHeight - st.scHeight) * lerp;

    // Pulse rooftop warning beacon for Bloom
    mats.matBeacon.emissiveIntensity = 1.4 + Math.sin(elapsed * 5.5) * 0.9;

    let liveHeightMeters = 0;

    if (controls.machineType === 's-boom') {
      if (sTurntableRef.current) sTurntableRef.current.rotation.y = THREE.MathUtils.degToRad(st.sRot);
      const pitchRad = THREE.MathUtils.degToRad(st.sAngle);
      if (sBoomPivotRef.current) sBoomPivotRef.current.rotation.z = pitchRad;
      if (sTipGroupRef.current) sTipGroupRef.current.rotation.z = -pitchRad;
      if (sTeleGroupRef.current) sTeleGroupRef.current.position.x = (st.sExtend / 100) * 3.8;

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
      const normalized = Math.max(0, Math.min(1, (st.scHeight - 2) / 14));
      const totalStackHeight = 0.8 + normalized * 5.8;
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
        if (aL) {
          aL.position.set(0, cy, 0.45);
          aL.rotation.z = theta;
        }
        if (bL) {
          bL.position.set(0, cy, 0.45);
          bL.rotation.z = -theta;
        }
        if (aR) {
          aR.position.set(0, cy, -0.45);
          aR.rotation.z = theta;
        }
        if (bR) {
          bR.position.set(0, cy, -0.45);
          bR.rotation.z = -theta;
        }
      }

      const platformY = baseY + totalStackHeight;
      if (scPlatformRef.current) scPlatformRef.current.position.y = platformY;
      if (scHydRodRef.current) {
        scHydRodRef.current.scale.set(1, Math.max(0.5, totalStackHeight * 0.85), 1);
        scHydRodRef.current.position.set(0, baseY + totalStackHeight * 0.42, 0);
      }

      liveHeightMeters = st.scHeight;
      if (laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        laserGroupRef.current.position.set(1.75, 0, 0.78);
        laserBeamRef.current.scale.set(1, platformY, 1);
        laserBeamRef.current.position.y = platformY / 2;
        laserRingRef.current.position.y = platformY;
      }
    }

    // Smooth camera transition for presets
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

      {/* Warehouse Studio Lighting & Reflections */}
      <Environment preset="warehouse" />
      <hemisphereLight args={[0x7dd3fc, 0x0b1220, 0.65]} />
      <directionalLight
        position={[14, 24, 14]}
        intensity={1.9}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={65}
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
      />
      <pointLight position={[-10, 8, -10]} intensity={2.4} distance={32} color={0x0066ff} />
      <pointLight position={[8, 3, 9]} intensity={1.4} distance={22} color={0xf59e0b} />

      <WorkshopFloor />
      <ContactShadows position={[0, 0.012, 0]} opacity={0.7} scale={22} blur={1.8} far={9} />

      {/* 1. S-BOOM LIFT (26m–45m) */}
      <group visible={controls.machineType === 's-boom'}>
        <mesh position={[0, 0.65, 0]} castShadow material={mats.matDarkSteel}>
          <boxGeometry args={[3.4, 0.45, 2.2]} />
        </mesh>
        {(
          [
            [-1.35, 0.55, 1.25],
            [1.35, 0.55, 1.25],
            [-1.35, 0.55, -1.25],
            [1.35, 0.55, -1.25],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <WheelMesh
            key={i}
            position={pos}
            radius={0.55}
            width={0.42}
            tireMat={mats.matTire}
            hubMat={mats.matYellow}
            darkSteelMat={mats.matDarkSteel}
          />
        ))}
        <mesh position={[0, 0.98, 0]} material={mats.matDarkSteel}>
          <cylinderGeometry args={[0.85, 0.9, 0.25, 24]} />
        </mesh>

        <group ref={sTurntableRef} position={[0, 1.1, 0]}>
          <mesh position={[-0.3, 0.5, 0]} castShadow material={mats.matHlcBlue}>
            <boxGeometry args={[2.8, 0.95, 2.0]} />
          </mesh>
          <mesh position={[-0.3, 0.72, 0]} material={mats.matRed}>
            <boxGeometry args={[1.9, 0.16, 2.04]} />
          </mesh>
          <mesh position={[-1.55, 0.48, 0]} castShadow material={mats.matDarkSteel}>
            <boxGeometry args={[0.85, 0.85, 2.05]} />
          </mesh>
          <mesh position={[-1.2, 1.06, 0.7]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.08, 0.1, 0.18, 12]} />
          </mesh>

          <group ref={sBoomPivotRef} position={[-0.6, 0.95, 0]}>
            <mesh position={[sBaseBoomLen / 2, 0, 0]} castShadow material={mats.matHlcBlue}>
              <boxGeometry args={[sBaseBoomLen, 0.42, 0.42]} />
            </mesh>
            <mesh position={[1.2, -0.35, 0]} rotation={[0, 0, -Math.PI / 2.6]} material={mats.matDarkSteel}>
              <cylinderGeometry args={[0.11, 0.11, 2.2, 12]} />
            </mesh>
            <mesh position={[1.8, -0.15, 0]} rotation={[0, 0, -Math.PI / 2.6]} material={mats.matChrome}>
              <cylinderGeometry args={[0.065, 0.065, 2.0, 12]} />
            </mesh>

            <group ref={sTeleGroupRef}>
              <mesh
                position={[sBaseBoomLen - sTeleBoomLen / 2 + 0.3, 0, 0]}
                castShadow
                material={mats.matChrome}
              >
                <boxGeometry args={[sTeleBoomLen, 0.3, 0.3]} />
              </mesh>
              <group ref={sTipGroupRef} position={[sBaseBoomLen + 0.45, 0, 0]}>
                <mesh position={[0.45, 0.05, 0]} material={mats.matRed}>
                  <boxGeometry args={[1.1, 0.16, 0.16]} />
                </mesh>
                <group ref={sBasketRef} position={[1.2, 0.05, 0]}>
                  <SafetyBasket w={1.5} d={0.95} h={1.05} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* 2. Z-BOOM LIFT (16m–24m) */}
      <group visible={controls.machineType === 'z-boom'}>
        <mesh position={[0, 0.58, 0]} castShadow material={mats.matDarkSteel}>
          <boxGeometry args={[2.8, 0.4, 1.95]} />
        </mesh>
        {(
          [
            [-1.05, 0.46, 1.08],
            [1.05, 0.46, 1.08],
            [-1.05, 0.46, -1.08],
            [1.05, 0.46, -1.08],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <WheelMesh
            key={i}
            position={pos}
            radius={0.46}
            width={0.36}
            tireMat={mats.matTire}
            hubMat={mats.matRed}
            darkSteelMat={mats.matDarkSteel}
          />
        ))}

        <group ref={zTurntableRef} position={[0, 0.9, 0]}>
          <mesh position={[-0.2, 0.45, 0]} castShadow material={mats.matHlcBlue}>
            <boxGeometry args={[2.1, 0.85, 1.75]} />
          </mesh>
          <mesh position={[-0.9, 0.96, 0.6]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.075, 0.095, 0.16, 12]} />
          </mesh>

          <group ref={zLowerPivotRef} position={[-0.4, 0.75, 0]}>
            <mesh position={[zLowerLen / 2, 0, 0]} castShadow material={mats.matHlcBlue}>
              <boxGeometry args={[zLowerLen, 0.32, 0.32]} />
            </mesh>
            <mesh position={[zLowerLen, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matRed}>
              <cylinderGeometry args={[0.24, 0.24, 0.44, 16]} />
            </mesh>

            <group ref={zUpperPivotRef} position={[zLowerLen, 0, 0]}>
              <mesh position={[zUpperLen / 2, 0, 0]} castShadow material={mats.matCyan}>
                <boxGeometry args={[zUpperLen, 0.26, 0.26]} />
              </mesh>
              <group ref={zTipGroupRef} position={[zUpperLen, 0, 0]}>
                <mesh position={[0.42, 0, 0]} material={mats.matRed}>
                  <boxGeometry args={[0.95, 0.14, 0.14]} />
                </mesh>
                <group ref={zBasketRef} position={[1.15, 0, 0]}>
                  <SafetyBasket w={1.4} d={0.9} h={1.0} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>

        {/* Workshop Obstacle Beam for Z-Boom Clearance */}
        <group>
          <mesh position={[3.2, 1.9, -2.0]}>
            <boxGeometry args={[0.35, 3.8, 0.35]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.22} />
          </mesh>
          <mesh position={[3.2, 1.9, 2.0]}>
            <boxGeometry args={[0.35, 3.8, 0.35]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.22} />
          </mesh>
          <mesh position={[3.2, 3.8, 0]}>
            <boxGeometry args={[0.45, 0.45, 4.4]} />
            <meshStandardMaterial color={0xf59e0b} transparent opacity={0.28} />
          </mesh>
        </group>
      </group>

      {/* 3. SCISSOR LIFT (8m–16m) */}
      <group visible={controls.machineType === 'scissor'}>
        <mesh position={[0, 0.42, 0]} castShadow material={mats.matHlcBlue}>
          <boxGeometry args={[2.6, 0.38, 1.35]} />
        </mesh>
        <mesh position={[0, 0.48, 0]} material={mats.matRed}>
          <boxGeometry args={[2.64, 0.12, 1.38]} />
        </mesh>
        {(
          [
            [-0.95, 0.26, 0.72],
            [0.95, 0.26, 0.72],
            [-0.95, 0.26, -0.72],
            [0.95, 0.26, -0.72],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <WheelMesh
            key={i}
            position={pos}
            radius={0.26}
            width={0.2}
            tireMat={mats.matNonMarkingTire}
            hubMat={mats.matYellow}
            darkSteelMat={mats.matDarkSteel}
          />
        ))}

        {/* 4-Stage X-Scissor Arms */}
        {Array.from({ length: numStages }).map((_, i) => (
          <React.Fragment key={i}>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4] = el;
              }}
              castShadow
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.09, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 1] = el;
              }}
              castShadow
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.09, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 2] = el;
              }}
              castShadow
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.09, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 3] = el;
              }}
              castShadow
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.09, 0.07]} />
            </mesh>
          </React.Fragment>
        ))}

        <mesh ref={scHydRodRef} material={mats.matChrome}>
          <cylinderGeometry args={[0.06, 0.06, 1, 10]} />
        </mesh>

        <group ref={scPlatformRef}>
          <SafetyBasket w={2.55} d={1.3} h={1.1} mats={mats} />
          <mesh position={[1.1, 1.2, 0.55]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.065, 0.08, 0.14, 12]} />
          </mesh>
        </group>
      </group>

      {/* VIRTUAL LASER HEIGHT GAUGE (Bloom Emissive) */}
      <group ref={laserGroupRef}>
        <mesh ref={laserBeamRef}>
          <cylinderGeometry args={[0.025, 0.025, 1, 8]} />
          <meshBasicMaterial color={[0.2, 2.2, 2.6]} toneMapped={false} />
        </mesh>
        <mesh ref={laserRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.18, 0.26, 24]} />
          <meshBasicMaterial color={[0.2, 2.2, 2.6]} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
          <ringGeometry args={[0.22, 0.3, 24]} />
          <meshBasicMaterial color={[0.1, 1.8, 2.4]} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>

      <OrbitControls
        ref={orbitRef}
        enableDamping
        dampingFactor={0.06}
        maxPolarAngle={Math.PI / 2 - 0.03}
        minDistance={4.2}
        maxDistance={38}
        autoRotate={controls.autoOrbit}
        autoRotateSpeed={0.9}
        onStart={() => {
          animState.current.camTransitioning = false;
        }}
      />

      <EffectComposer>
        <Bloom luminanceThreshold={1} intensity={0.4} mipmapBlur />
      </EffectComposer>
    </>
  );
};

export const ThreeStage: React.FC<ThreeStageProps> = ({
  controls,
  cameraPreset = 'overview',
  onCalculatedHeight,
  resetCameraSignal = 0,
}) => {
  return (
    <div
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
      aria-label="Sân khấu Three.js 3D tương tác thiết bị nâng người HLC Rental"
    >
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [13.5, 8.2, 13.5], fov: 45, near: 0.1, far: 180 }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.12,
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
