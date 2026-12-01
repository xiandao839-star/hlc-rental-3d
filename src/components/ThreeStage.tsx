import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, OrbitControls, RoundedBox } from '@react-three/drei';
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

// ============================================================================
// 1. PROCEDURAL PBR TEXTURES (Diamond Plate Bump/Roughness, Tire V-Tread Bump,
//    Perforated Kick-Plate, 1024x512 HLC Decals & Cooling Grille)
// ============================================================================
function useIndustrialPBRTextures() {
  return useMemo(() => {
    const makeTex = (canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, isSRGB = true) => {
      const tex = new THREE.CanvasTexture(canvas);
      if (isSRGB) tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      if (repeatX !== 1 || repeatY !== 1) {
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        tex.repeat.set(repeatX, repeatY);
      }
      return tex;
    };

    // A. Soft Static Contact Shadow under wheels
    const sCanvas = document.createElement('canvas');
    sCanvas.width = 256;
    sCanvas.height = 256;
    const sCtx = sCanvas.getContext('2d');
    if (sCtx) {
      const grad = sCtx.createRadialGradient(128, 128, 22, 128, 128, 124);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.42)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      sCtx.fillStyle = grad;
      sCtx.fillRect(0, 0, 256, 256);
    }
    const shadowTex = new THREE.CanvasTexture(sCanvas);

    // B. Diamond Plate (Thép lá me chống trượt) — BumpMap & RoughnessMap
    const dpCanvas = document.createElement('canvas');
    dpCanvas.width = 512;
    dpCanvas.height = 512;
    const dpCtx = dpCanvas.getContext('2d');
    if (dpCtx) {
      dpCtx.fillStyle = '#383838';
      dpCtx.fillRect(0, 0, 512, 512);
      dpCtx.fillStyle = '#E8E8E8';
      for (let y = 0; y < 512; y += 32) {
        for (let x = 0; x < 512; x += 32) {
          dpCtx.save();
          dpCtx.translate(x + 16, y + 16);
          dpCtx.rotate(((x / 32 + y / 32) % 2 === 0 ? 45 : -45) * (Math.PI / 180));
          dpCtx.beginPath();
          dpCtx.ellipse(0, 0, 11, 3.8, 0, 0, Math.PI * 2);
          dpCtx.fill();
          dpCtx.restore();
        }
      }
    }
    const diamondBumpTex = makeTex(dpCanvas, 4, 3, false);

    // C. Deep Off-Road Tire V-Tread BumpMap
    const tCanvas = document.createElement('canvas');
    tCanvas.width = 512;
    tCanvas.height = 256;
    const tCtx = tCanvas.getContext('2d');
    if (tCtx) {
      tCtx.fillStyle = '#181818';
      tCtx.fillRect(0, 0, 512, 256);
      tCtx.fillStyle = '#F0F0F0';
      for (let x = -64; x < 576; x += 44) {
        // Left chevron bar
        tCtx.beginPath();
        tCtx.moveTo(x, 8);
        tCtx.lineTo(x + 22, 8);
        tCtx.lineTo(x + 42, 122);
        tCtx.lineTo(x + 20, 122);
        tCtx.closePath();
        tCtx.fill();
        // Right chevron bar (staggered V-tread)
        tCtx.beginPath();
        tCtx.moveTo(x + 22, 248);
        tCtx.lineTo(x + 44, 248);
        tCtx.lineTo(x + 64, 134);
        tCtx.lineTo(x + 42, 134);
        tCtx.closePath();
        tCtx.fill();
      }
    }
    const tireBumpTex = makeTex(tCanvas, 3, 1, false);

    // D. Yellow-Black Safety Hazard Chevron (512x128)
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 512;
    cCanvas.height = 128;
    const cCtx = cCanvas.getContext('2d');
    if (cCtx) {
      cCtx.fillStyle = '#F59E0B';
      cCtx.fillRect(0, 0, 512, 128);
      cCtx.fillStyle = '#0F172A';
      for (let x = -128; x < 640; x += 64) {
        cCtx.beginPath();
        cCtx.moveTo(x, 128);
        cCtx.lineTo(x + 32, 128);
        cCtx.lineTo(x + 80, 0);
        cCtx.lineTo(x + 48, 0);
        cCtx.closePath();
        cCtx.fill();
      }
    }
    const chevronTex = makeTex(cCanvas, 2, 1, true);

    // E. Perforated Yellow Kick-Plate Texture (Thành chắn chân đục lỗ)
    const kCanvas = document.createElement('canvas');
    kCanvas.width = 512;
    kCanvas.height = 128;
    const kCtx = kCanvas.getContext('2d');
    if (kCtx) {
      kCtx.fillStyle = '#F59E0B';
      kCtx.fillRect(0, 0, 512, 128);
      kCtx.fillStyle = '#1E293B';
      for (let x = 24; x < 496; x += 36) {
        kCtx.beginPath();
        kCtx.roundRect(x, 28, 18, 72, 6);
        kCtx.fill();
      }
    }
    const kickPlateTex = makeTex(kCanvas, 2, 1, true);

    // F. High-Res 1024x512 HLC RENTAL Body Decal + Cooling Louvers
    const createBodyDecal = (modelBadge: string) => {
      const dCanvas = document.createElement('canvas');
      dCanvas.width = 1024;
      dCanvas.height = 512;
      const ctx = dCanvas.getContext('2d');
      if (ctx) {
        const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
        bgGrad.addColorStop(0, '#005AE0');
        bgGrad.addColorStop(1, '#003D99');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, 1024, 512);

        ctx.fillStyle = '#081426';
        ctx.fillRect(36, 44, 650, 310);
        ctx.strokeStyle = '#0EA5E9';
        ctx.lineWidth = 6;
        ctx.strokeRect(36, 44, 650, 310);

        ctx.font = '900 132px "Be Vietnam Pro", sans-serif';
        ctx.fillStyle = '#0066FF';
        ctx.fillText('H', 66, 194);
        ctx.fillStyle = '#EF4444';
        ctx.fillText('L', 172, 194);
        ctx.fillStyle = '#0EA5E9';
        ctx.fillText('C', 256, 194);

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 76px "Be Vietnam Pro", sans-serif';
        ctx.fillText('RENTAL', 370, 186);

        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(66, 224, 588, 12);

        ctx.font = '700 40px "JetBrains Mono", monospace';
        ctx.fillStyle = '#E2E8F0';
        ctx.fillText('0984 437 839', 66, 294);

        ctx.fillStyle = '#EF4444';
        ctx.fillRect(460, 254, 194, 58);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '800 38px "JetBrains Mono", monospace';
        ctx.fillText(modelBadge, 488, 296);

        // Cooling Louver Grille
        ctx.fillStyle = '#0B1322';
        ctx.fillRect(720, 56, 264, 380);
        ctx.strokeStyle = '#334155';
        ctx.lineWidth = 4;
        ctx.strokeRect(720, 56, 264, 380);
        for (let y = 84; y <= 404; y += 28) {
          ctx.fillStyle = '#020617';
          ctx.fillRect(742, y, 220, 14);
          ctx.fillStyle = '#475569';
          ctx.fillRect(742, y + 14, 220, 3);
        }

        // Bottom Hazard Band
        ctx.fillStyle = '#F59E0B';
        ctx.fillRect(36, 404, 650, 44);
        ctx.fillStyle = '#0F172A';
        for (let x = 36; x < 686; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, 448);
          ctx.lineTo(x + 22, 448);
          ctx.lineTo(x + 42, 404);
          ctx.lineTo(x + 20, 404);
          ctx.closePath();
          ctx.fill();
        }
      }
      return makeTex(dCanvas, 1, 1, true);
    };

    // G. Boom Side Decal Texture (1024x256)
    const bCanvas = document.createElement('canvas');
    bCanvas.width = 1024;
    bCanvas.height = 256;
    const bCtx = bCanvas.getContext('2d');
    if (bCtx) {
      bCtx.fillStyle = '#005BE6';
      bCtx.fillRect(0, 0, 1024, 256);
      bCtx.fillStyle = '#081426';
      bCtx.fillRect(0, 198, 1024, 58);
      bCtx.fillStyle = '#F59E0B';
      bCtx.fillRect(0, 184, 1024, 14);

      bCtx.font = '900 108px "Be Vietnam Pro", sans-serif';
      bCtx.fillStyle = '#FFFFFF';
      bCtx.fillText('HLC', 44, 138);
      bCtx.fillStyle = '#EF4444';
      bCtx.fillText('·', 284, 138);
      bCtx.fillStyle = '#0EA5E9';
      bCtx.fillText('RENTAL', 332, 138);

      bCtx.font = '700 42px "JetBrains Mono", monospace';
      bCtx.fillStyle = '#F59E0B';
      bCtx.fillText('S-45 / Z-24 / SC-16 · 0984 437 839', 44, 240);
    }
    const boomDecalTex = makeTex(bCanvas, 1, 1, true);

    return {
      shadowTex,
      diamondBumpTex,
      tireBumpTex,
      chevronTex,
      kickPlateTex,
      decalS45: createBodyDecal('S-45'),
      decalZ24: createBodyDecal('Z-24'),
      decalSC16: createBodyDecal('SC-16'),
      boomDecalTex,
    };
  }, []);
}

// ============================================================================
// 2. POWDER-COATED PBR MATERIALS (clearcoat: 0.3, Chrome 0.96/0.06, Tire 0.88)
// ============================================================================
function useMechanicalMaterials(textures: ReturnType<typeof useIndustrialPBRTextures>) {
  return useMemo(() => {
    return {
      matHlcBlue: new THREE.MeshPhysicalMaterial({
        color: 0x0066ff,
        metalness: 0.45,
        roughness: 0.32,
        clearcoat: 0.3,
        clearcoatRoughness: 0.25,
      }),
      matCyan: new THREE.MeshPhysicalMaterial({
        color: 0x0ea5e9,
        metalness: 0.45,
        roughness: 0.32,
        clearcoat: 0.3,
        clearcoatRoughness: 0.25,
      }),
      matRed: new THREE.MeshPhysicalMaterial({
        color: 0xef4444,
        metalness: 0.42,
        roughness: 0.32,
        clearcoat: 0.3,
        clearcoatRoughness: 0.25,
      }),
      matYellow: new THREE.MeshPhysicalMaterial({
        color: 0xf59e0b,
        metalness: 0.35,
        roughness: 0.34,
        clearcoat: 0.28,
        clearcoatRoughness: 0.28,
      }),
      matDarkSteel: new THREE.MeshStandardMaterial({
        color: 0x1e293b,
        metalness: 0.82,
        roughness: 0.36,
      }),
      matCastIron: new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        metalness: 0.72,
        roughness: 0.52,
      }),
      matMatteBlack: new THREE.MeshStandardMaterial({
        color: 0x0b1120,
        metalness: 0.35,
        roughness: 0.68,
      }),
      matChrome: new THREE.MeshStandardMaterial({
        color: 0xf8fafc,
        metalness: 0.96,
        roughness: 0.06,
      }),
      matTire: new THREE.MeshStandardMaterial({
        color: 0x111827,
        metalness: 0.06,
        roughness: 0.88,
        bumpMap: textures.tireBumpTex,
        bumpScale: 0.045,
      }),
      matNonMarkingTire: new THREE.MeshStandardMaterial({
        color: 0x64748b,
        metalness: 0.08,
        roughness: 0.84,
        bumpMap: textures.tireBumpTex,
        bumpScale: 0.02,
      }),
      matDiamondPlate: new THREE.MeshStandardMaterial({
        color: 0x334155,
        metalness: 0.76,
        roughness: 0.42,
        bumpMap: textures.diamondBumpTex,
        bumpScale: 0.035,
        roughnessMap: textures.diamondBumpTex,
      }),
      matKickPlate: new THREE.MeshStandardMaterial({
        map: textures.kickPlateTex,
        metalness: 0.35,
        roughness: 0.38,
      }),
      matHose: new THREE.MeshStandardMaterial({
        color: 0x070a12,
        metalness: 0.18,
        roughness: 0.65,
      }),
      matMirror: new THREE.MeshStandardMaterial({
        color: 0xe0f2fe,
        metalness: 0.96,
        roughness: 0.04,
      }),
      matChevron: new THREE.MeshStandardMaterial({
        map: textures.chevronTex,
        roughness: 0.38,
        metalness: 0.2,
      }),
      matDecalS45: new THREE.MeshPhysicalMaterial({
        map: textures.decalS45,
        roughness: 0.3,
        metalness: 0.35,
        clearcoat: 0.25,
      }),
      matDecalZ24: new THREE.MeshPhysicalMaterial({
        map: textures.decalZ24,
        roughness: 0.3,
        metalness: 0.35,
        clearcoat: 0.25,
      }),
      matDecalSC16: new THREE.MeshPhysicalMaterial({
        map: textures.decalSC16,
        roughness: 0.3,
        metalness: 0.35,
        clearcoat: 0.25,
      }),
      matBoomDecal: new THREE.MeshPhysicalMaterial({
        map: textures.boomDecalTex,
        roughness: 0.32,
        metalness: 0.35,
        clearcoat: 0.25,
      }),
      matBeacon: new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.6,
        roughness: 0.16,
      }),
    };
  }, [textures]);
}

// ============================================================================
// 3. SCULPTED CAST GEOMETRIES (ExtrudeGeometry Counterweight & Hood, Lathe Rim)
// ============================================================================
function useSculptedGeometries() {
  return useMemo(() => {
    // 1. Cast Curved Rear Counterweight (ExtrudeGeometry with bevel)
    const cwShape = new THREE.Shape();
    cwShape.moveTo(0, -0.92);
    cwShape.lineTo(-0.45, -0.88);
    cwShape.quadraticCurveTo(-1.08, -0.68, -1.12, 0);
    cwShape.quadraticCurveTo(-1.08, 0.68, -0.45, 0.88);
    cwShape.lineTo(0, 0.92);
    cwShape.closePath();

    const counterweightGeo = new THREE.ExtrudeGeometry(cwShape, {
      depth: 0.84,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.05,
      bevelSegments: 3,
      curveSegments: 16,
    });
    counterweightGeo.rotateX(Math.PI / 2);
    counterweightGeo.translate(0, 0.42, 0);

    // 2. Sloped Chamfered Engine Hood (ExtrudeGeometry with bevel)
    const hoodShape = new THREE.Shape();
    hoodShape.moveTo(-0.92, 0);
    hoodShape.lineTo(0.92, 0);
    hoodShape.lineTo(0.76, 0.26);
    hoodShape.lineTo(-0.76, 0.26);
    hoodShape.closePath();

    const engineHoodGeo = new THREE.ExtrudeGeometry(hoodShape, {
      depth: 1.78,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
    });
    engineHoodGeo.rotateY(Math.PI / 2);
    engineHoodGeo.translate(-0.89, 0, 0);

    // 3. Pivot Ear Bracket (Tai khớp nối bằng thép dày)
    const earShape = new THREE.Shape();
    earShape.moveTo(-0.28, -0.22);
    earShape.lineTo(0.28, -0.22);
    earShape.lineTo(0.18, 0.26);
    earShape.absarc(0, 0.26, 0.18, 0, Math.PI, false);
    earShape.lineTo(-0.28, -0.22);

    const pivotEarGeo = new THREE.ExtrudeGeometry(earShape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 2,
    });
    pivotEarGeo.translate(0, 0, -0.04);

    // 4. Dished Steel Wheel Rim (LatheGeometry)
    const lathePoints = [
      new THREE.Vector2(0.06, -0.35),
      new THREE.Vector2(0.26, -0.35),
      new THREE.Vector2(0.32, -0.12),
      new THREE.Vector2(0.54, 0.24),
      new THREE.Vector2(0.59, 0.34),
      new THREE.Vector2(0.56, 0.39),
      new THREE.Vector2(0.49, 0.28),
      new THREE.Vector2(0.28, -0.06),
      new THREE.Vector2(0.06, -0.06),
    ];
    const dishedRimGeo = new THREE.LatheGeometry(lathePoints, 24);
    dishedRimGeo.rotateX(Math.PI / 2);

    return { counterweightGeo, engineHoodGeo, pivotEarGeo, dishedRimGeo };
  }, []);
}

// ============================================================================
// 4. DETAILED MECHANICAL SUB-ASSEMBLIES
// ============================================================================

// Off-Road Wheel with LatheGeometry Dished Rim, 18 InstancedMesh Tread Lugs & 8 Bolts
const DetailedWheel: React.FC<{
  position: [number, number, number];
  radius: number;
  width: number;
  tireMat: THREE.Material;
  rimMat: THREE.Material;
  steelMat: THREE.Material;
  chromeMat: THREE.Material;
  dishedRimGeo: THREE.BufferGeometry;
  hasFender?: boolean;
}> = ({
  position,
  radius,
  width,
  tireMat,
  rimMat,
  steelMat,
  chromeMat,
  dishedRimGeo,
  hasFender = true,
}) => {
  const lugCount = 18;
  const lugMeshRef = useRef<THREE.InstancedMesh>(null);
  const sideSign = position[2] >= 0 ? 1 : -1;

  useLayoutEffect(() => {
    const mesh = lugMeshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    for (let i = 0; i < lugCount; i++) {
      const a = (i / lugCount) * Math.PI * 2;
      const offsetZ = i % 2 === 0 ? width * 0.16 : -width * 0.16;
      dummy.position.set(Math.cos(a) * (radius * 0.99), Math.sin(a) * (radius * 0.99), offsetZ);
      dummy.rotation.set(0, 0, a + (i % 2 === 0 ? 0.14 : -0.14));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [radius, width]);

  const boltDist = radius * 0.36;

  return (
    <group position={position}>
      {/* Wide Rubber Tire with V-Tread BumpMap */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={tireMat}>
        <cylinderGeometry args={[radius * 0.96, radius * 0.96, width, 24]} />
      </mesh>
      <mesh position={[0, 0, width * 0.36]} material={tireMat}>
        <torusGeometry args={[radius * 0.84, width * 0.18, 10, 24]} />
      </mesh>
      <mesh position={[0, 0, -width * 0.36]} material={tireMat}>
        <torusGeometry args={[radius * 0.84, width * 0.18, 10, 24]} />
      </mesh>

      {/* 18 3D Tire Tread Lugs (InstancedMesh) */}
      <instancedMesh ref={lugMeshRef} args={[undefined, undefined, lugCount]} material={tireMat}>
        <boxGeometry args={[0.075, 0.085, width * 0.54]} />
      </instancedMesh>

      {/* LatheGeometry Dished Steel Rim */}
      <mesh
        geometry={dishedRimGeo}
        material={rimMat}
        scale={[radius, radius, sideSign * width * 1.12]}
      />
      {/* Hub Cap */}
      <mesh rotation={[Math.PI / 2, 0, 0]} material={steelMat}>
        <cylinderGeometry args={[radius * 0.22, radius * 0.24, width + 0.08, 14]} />
      </mesh>
      {/* 8 Protruding Chrome Lug Bolts */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
        const a = (i * Math.PI) / 4;
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * boltDist, Math.sin(a) * boltDist, sideSign * (width * 0.38)]}
            rotation={[Math.PI / 2, 0, 0]}
            material={chromeMat}
          >
            <cylinderGeometry args={[0.024, 0.024, 0.06, 6]} />
          </mesh>
        );
      })}
      {/* Curved Mudguard Fender */}
      {hasFender && (
        <mesh position={[0, radius * 0.36, 0]} material={steelMat}>
          <cylinderGeometry
            args={[radius * 1.14, radius * 1.14, width * 1.14, 16, 1, true, -Math.PI * 0.38, Math.PI * 0.76]}
          />
        </mesh>
      )}
    </group>
  );
};

// Detailed Platform Basket: Diamond Plate floor, perforated kick-plate, smooth corner rails, joystick & beacon
const DetailedBasket: React.FC<{
  w: number;
  d: number;
  h: number;
  mats: ReturnType<typeof useMechanicalMaterials>;
  hasExtensionDeck?: boolean;
}> = ({ w, d, h, mats, hasExtensionDeck = false }) => {
  const corners: [number, number][] = [
    [-w / 2 + 0.04, -d / 2 + 0.04],
    [w / 2 - 0.04, -d / 2 + 0.04],
    [-w / 2 + 0.04, d / 2 - 0.04],
    [w / 2 - 0.04, d / 2 - 0.04],
  ];

  return (
    <group>
      {/* Diamond Plate Anti-Slip Steel Floor */}
      <mesh material={mats.matDiamondPlate}>
        <boxGeometry args={[w, 0.09, d]} />
      </mesh>

      {/* Optional Sliding Extension Deck for Scissor Lift */}
      {hasExtensionDeck && (
        <group position={[w / 2 + 0.38, 0.02, 0]}>
          <mesh material={mats.matDiamondPlate}>
            <boxGeometry args={[0.78, 0.07, d * 0.92]} />
          </mesh>
          <mesh position={[0.38, h / 2, d * 0.44]} material={mats.matYellow}>
            <cylinderGeometry args={[0.022, 0.022, h, 8]} />
          </mesh>
          <mesh position={[0.38, h / 2, -d * 0.44]} material={mats.matYellow}>
            <cylinderGeometry args={[0.022, 0.022, h, 8]} />
          </mesh>
          {[h, h * 0.55].map((ry, i) => (
            <group key={i}>
              <mesh position={[0, ry, d * 0.44]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
                <cylinderGeometry args={[0.022, 0.022, 0.78, 8]} />
              </mesh>
              <mesh position={[0, ry, -d * 0.44]} rotation={[0, 0, Math.PI / 2]} material={mats.matYellow}>
                <cylinderGeometry args={[0.022, 0.022, 0.78, 8]} />
              </mesh>
              <mesh position={[0.38, ry, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matYellow}>
                <cylinderGeometry args={[0.022, 0.022, d * 0.88, 8]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* Perforated Yellow Kick-Plates */}
      <mesh position={[0, 0.12, d / 2 - 0.02]} material={mats.matKickPlate}>
        <boxGeometry args={[w, 0.16, 0.035]} />
      </mesh>
      <mesh position={[0, 0.12, -d / 2 + 0.02]} material={mats.matKickPlate}>
        <boxGeometry args={[w, 0.16, 0.035]} />
      </mesh>
      <mesh position={[-w / 2 + 0.02, 0.12, 0]} material={mats.matKickPlate}>
        <boxGeometry args={[0.035, 0.16, d]} />
      </mesh>
      <mesh position={[w / 2 - 0.02, 0.12, 0]} material={mats.matKickPlate}>
        <boxGeometry args={[0.035, 0.16, d]} />
      </mesh>

      {/* Corner Posts + Smooth Rounded Elbow Fittings */}
      {corners.map(([cx, cz], idx) => (
        <group key={idx}>
          <mesh position={[cx, h / 2 + 0.04, cz]} material={mats.matYellow}>
            <cylinderGeometry args={[0.026, 0.026, h, 8]} />
          </mesh>
          <mesh position={[cx, h + 0.04, cz]} material={mats.matDarkSteel}>
            <sphereGeometry args={[0.038, 10, 10]} />
          </mesh>
          <mesh position={[cx, h * 0.55 + 0.04, cz]} material={mats.matDarkSteel}>
            <sphereGeometry args={[0.035, 10, 10]} />
          </mesh>
        </group>
      ))}

      {/* Swing Entry Gate */}
      <mesh position={[-0.28, h / 2 + 0.04, d / 2 - 0.04]} material={mats.matYellow}>
        <cylinderGeometry args={[0.022, 0.022, h, 8]} />
      </mesh>
      <mesh position={[0.28, h / 2 + 0.04, d / 2 - 0.04]} material={mats.matYellow}>
        <cylinderGeometry args={[0.022, 0.022, h, 8]} />
      </mesh>
      <mesh position={[0, h * 0.72, d / 2 - 0.04]} rotation={[0, 0, Math.PI / 2]} material={mats.matRed}>
        <cylinderGeometry args={[0.022, 0.022, 0.56, 8]} />
      </mesh>

      {/* 2-Tier Tubular Steel Guardrails */}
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

      {/* Operator Control Console + Joystick + Red E-Stop */}
      <group position={[w / 2 - 0.22, h * 0.92, 0]}>
        <RoundedBox args={[0.34, 0.16, 0.44]} radius={0.03} smoothness={3} material={mats.matDarkSteel} />
        <mesh position={[0, 0.09, 0]} material={mats.matHlcBlue}>
          <boxGeometry args={[0.28, 0.03, 0.36]} />
        </mesh>
        <mesh position={[0, 0.18, -0.08]} material={mats.matChrome}>
          <cylinderGeometry args={[0.015, 0.015, 0.15, 8]} />
        </mesh>
        <mesh position={[0, 0.26, -0.08]} material={mats.matCastIron}>
          <sphereGeometry args={[0.034, 10, 10]} />
        </mesh>
        <mesh position={[0.06, 0.13, 0.1]} material={mats.matRed}>
          <cylinderGeometry args={[0.036, 0.03, 0.045, 10]} />
        </mesh>
      </group>
      {/* Amber Warning Beacon */}
      <mesh position={[-w / 2 + 0.1, h + 0.12, -d / 2 + 0.1]} material={mats.matBeacon}>
        <cylinderGeometry args={[0.055, 0.068, 0.12, 12]} />
      </mesh>
    </group>
  );
};

// Curved Hydraulic Hose Bundle (CatmullRomCurve3 + TubeGeometry)
const CurvedHydraulicHose: React.FC<{
  points: [number, number, number][];
  radius?: number;
  material: THREE.Material;
}> = ({ points, radius = 0.045, material }) => {
  const geom = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)));
    return new THREE.TubeGeometry(curve, 22, radius, 8, false);
  }, [points, radius]);

  useEffect(() => () => geom.dispose(), [geom]);
  return <mesh geometry={geom} material={material} />;
};

// Workshop Floor + Static Gradient Contact Shadow
const WorkshopFloor: React.FC<{ shadowTex: THREE.CanvasTexture }> = ({ shadowTex }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
      <planeGeometry args={[120, 120]} />
      <meshStandardMaterial color={0x0b1220} roughness={0.86} metalness={0.14} />
    </mesh>
    <gridHelper args={[60, 60, 0x0ea5e9, 0x111f38]} position={[0, 0.008, 0]} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
      <planeGeometry args={[7.8, 6.4]} />
      <meshBasicMaterial map={shadowTex} transparent depthWrite={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, 0]}>
      <ringGeometry args={[3.25, 3.36, 48]} />
      <meshBasicMaterial color={0xf59e0b} transparent opacity={0.82} side={THREE.DoubleSide} />
    </mesh>
    {[
      [0, 0.013, 4.4, 9.2, 0.08],
      [0, 0.013, -4.4, 9.2, 0.08],
      [4.6, 0.013, 0, 0.08, 8.8],
      [-4.6, 0.013, 0, 0.08, 8.8],
    ].map(([x, y, z, w, d], i) => (
      <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, y, z]}>
        <planeGeometry args={[w, d]} />
        <meshBasicMaterial color={0xf59e0b} transparent opacity={0.48} />
      </mesh>
    ))}
  </group>
);

// ============================================================================
// 5. MAIN 3D SCENE WITH EXACT KINEMATICS (Self-Leveling Basket, Pin-to-Pin Hydraulics)
// ============================================================================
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
  const textures = useIndustrialPBRTextures();
  const mats = useMechanicalMaterials(textures);
  const geos = useSculptedGeometries();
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

  // Scissor Lift refs (X-arms, center pins, stage-joint pins, diagonal hydraulic cylinder)
  const scPlatformRef = useRef<THREE.Group>(null);
  const scHydGroupRef = useRef<THREE.Group>(null);
  const scHydRodRef = useRef<THREE.Mesh>(null);
  const scArmRefs = useRef<(THREE.Mesh | null)[]>([]);
  const scCenterPinRefs = useRef<(THREE.Mesh | null)[]>([]);
  const scEdgePinRefs = useRef<(THREE.Mesh | null)[]>([]);

  // Laser Gauge refs
  const laserGroupRef = useRef<THREE.Group>(null);
  const laserBeamRef = useRef<THREE.Mesh>(null);
  const laserRingRef = useRef<THREE.Mesh>(null);

  const tipWorldVec = useMemo(() => new THREE.Vector3(), []);

  const animState = useRef({
    sAngle: controls.sBoomAngle,
    sExtend: controls.sBoomExtend,
    sRot: controls.sBoomRotate,
    zLower: controls.zLowerAngle,
    zUpper: controls.zUpperAngle,
    zRot: controls.zRotate,
    scHeight: controls.scissorHeight,
    camTransitioning: false,
    targetCamPos: new THREE.Vector3(14.2, 4.2, 16.2),
    targetOrbit: new THREE.Vector3(2.4, 4.1, 0),
  });

  const frameCount = useRef(0);

  useEffect(() => {
    const st = animState.current;
    st.camTransitioning = true;

    if (cameraPreset === 'hydraulics') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(4.6, 2.2, 4.8);
        st.targetOrbit.set(0, 1.8, 0);
      } else {
        st.targetCamPos.set(5.2, 2.3, 5.6);
        st.targetOrbit.set(0.3, 1.6, 0);
      }
    } else if (cameraPreset === 'basket') {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(5.0, 6.2, 5.4);
        st.targetOrbit.set(0, 4.4, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(7.6, 7.6, 7.2);
        st.targetOrbit.set(3.0, 5.0, 0);
      } else {
        st.targetCamPos.set(9.8, 8.8, 8.6);
        st.targetOrbit.set(4.2, 5.8, 0);
      }
    } else {
      if (controls.machineType === 'scissor') {
        st.targetCamPos.set(7.6, 2.9, 8.8);
        st.targetOrbit.set(0.2, 2.8, 0);
      } else if (controls.machineType === 'z-boom') {
        st.targetCamPos.set(11.6, 3.6, 13.0);
        st.targetOrbit.set(1.7, 3.6, 0);
      } else {
        st.targetCamPos.set(14.2, 4.2, 16.2);
        st.targetOrbit.set(2.4, 4.1, 0);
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

    mats.matBeacon.emissiveIntensity = 1.15 + Math.sin(elapsed * 6.0) * 0.75;

    let liveHeightMeters = 0;

    if (controls.machineType === 's-boom') {
      if (sTurntableRef.current) sTurntableRef.current.rotation.y = THREE.MathUtils.degToRad(st.sRot);
      const pitchRad = THREE.MathUtils.degToRad(st.sAngle);
      if (sBoomPivotRef.current) sBoomPivotRef.current.rotation.z = pitchRad;
      // Strict hydraulic self-leveling: basket stays 0° parallel to ground
      if (sTipGroupRef.current) sTipGroupRef.current.rotation.z = -pitchRad;
      if (sTeleGroupRef.current) sTeleGroupRef.current.position.x = (st.sExtend / 100) * 3.8;

      // Pin-to-pin hydraulic lift cylinder (Turntable base lug [0.55, 0.42] -> Boom underside lug local [2.25, -0.22])
      if (sCylBarrelRef.current && sCylRodRef.current) {
        const lugX = -0.75 + 2.25 * Math.cos(pitchRad) + 0.22 * Math.sin(pitchRad);
        const lugY = 0.98 + 2.25 * Math.sin(pitchRad) - 0.22 * Math.cos(pitchRad);
        const dx = lugX - 0.55;
        const dy = lugY - 0.42;
        const dist = Math.hypot(dx, dy);
        sCylBarrelRef.current.rotation.z = Math.atan2(dy, dx);
        const rodLen = Math.max(0.25, dist - 0.65);
        sCylRodRef.current.scale.set(1, rodLen, 1);
        sCylRodRef.current.position.set(0.65 + rodLen * 0.5, 0, 0);
      }

      if (sBasketRef.current && laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        sBasketRef.current.getWorldPosition(tipWorldVec);
        liveHeightMeters = Math.max(2.5, Math.min(45, tipWorldVec.y * 4.25));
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
      // Strict hydraulic self-leveling: basket stays 0° parallel to ground
      if (zTipGroupRef.current) zTipGroupRef.current.rotation.z = -upperWorldRad;

      // Pin-to-pin Z-Boom lower lift cylinder
      if (zCylBarrelRef.current && zCylRodRef.current) {
        const lugX = -0.45 + 1.95 * Math.cos(lowerRad) + 0.16 * Math.sin(lowerRad);
        const lugY = 0.78 + 1.95 * Math.sin(lowerRad) - 0.16 * Math.cos(lowerRad);
        const dx = lugX - 0.4;
        const dy = lugY - 0.42;
        const dist = Math.hypot(dx, dy);
        zCylBarrelRef.current.rotation.z = Math.atan2(dy, dx);
        const rodLen = Math.max(0.2, dist - 0.55);
        zCylRodRef.current.scale.set(1, rodLen, 1);
        zCylRodRef.current.position.set(0.55 + rodLen * 0.5, 0, 0);
      }

      if (zBasketRef.current && laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        zBasketRef.current.getWorldPosition(tipWorldVec);
        liveHeightMeters = Math.max(2.0, Math.min(24, tipWorldVec.y * 2.75));
        laserGroupRef.current.position.set(tipWorldVec.x, 0, tipWorldVec.z);
        const beamH = Math.max(0.2, tipWorldVec.y);
        laserBeamRef.current.scale.set(1, beamH, 1);
        laserBeamRef.current.position.y = beamH / 2;
        laserRingRef.current.position.y = beamH;
      }
    } else {
      // Exact 4-Stage Mechanical X-Scissor Linkage Kinematics
      const normalized = Math.max(0, Math.min(1, (st.scHeight - 2) / 14));
      const totalStackHeight = 0.8 + normalized * 5.6;
      const stageHeight = totalStackHeight / numStages;
      const sinTheta = Math.min(0.95, Math.max(0.08, stageHeight / armLen));
      const theta = Math.asin(sinTheta);
      const halfSpan = (armLen * Math.cos(theta)) / 2;
      const baseY = 0.62;

      for (let i = 0; i < numStages; i++) {
        const cy = baseY + i * stageHeight + stageHeight / 2;
        const aL = scArmRefs.current[i * 4];
        const bL = scArmRefs.current[i * 4 + 1];
        const aR = scArmRefs.current[i * 4 + 2];
        const bR = scArmRefs.current[i * 4 + 3];
        const cPin = scCenterPinRefs.current[i];

        if (aL) {
          aL.position.set(0, cy, 0.46);
          aL.rotation.z = theta;
        }
        if (bL) {
          bL.position.set(0, cy, 0.41);
          bL.rotation.z = -theta;
        }
        if (aR) {
          aR.position.set(0, cy, -0.46);
          aR.rotation.z = theta;
        }
        if (bR) {
          bR.position.set(0, cy, -0.41);
          bR.rotation.z = -theta;
        }
        if (cPin) cPin.position.set(0, cy, 0);

        // Inter-stage edge pivot pins (locks stage i to stage i+1)
        const ePinL = scEdgePinRefs.current[i * 2];
        const ePinR = scEdgePinRefs.current[i * 2 + 1];
        const jointY = baseY + (i + 1) * stageHeight;
        if (ePinL) ePinL.position.set(-halfSpan, jointY, 0);
        if (ePinR) ePinR.position.set(halfSpan, jointY, 0);
      }

      // Diagonal Hydraulic Lift Cylinder anchored between Stage 1 base and Stage 2 cross-pin
      if (scHydGroupRef.current && scHydRodRef.current) {
        const p1x = -halfSpan * 0.72;
        const p1y = baseY + stageHeight * 0.25;
        const p2x = halfSpan * 0.62;
        const p2y = baseY + stageHeight * 1.85;
        const dx = p2x - p1x;
        const dy = p2y - p1y;
        const dist = Math.hypot(dx, dy);
        scHydGroupRef.current.position.set(p1x, p1y, 0);
        scHydGroupRef.current.rotation.z = Math.atan2(dy, dx);
        const rodLen = Math.max(0.2, dist - 0.55);
        scHydRodRef.current.scale.set(1, rodLen, 1);
        scHydRodRef.current.position.set(0.55 + rodLen * 0.5, 0, 0);
      }

      const platformY = baseY + totalStackHeight;
      if (scPlatformRef.current) scPlatformRef.current.position.y = platformY;

      liveHeightMeters = st.scHeight;
      if (laserGroupRef.current && laserBeamRef.current && laserRingRef.current) {
        laserGroupRef.current.position.set(1.78, 0, 0.78);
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
      <fogExp2 attach="fog" args={['#070D17', 0.013]} />

      <Environment preset="warehouse" resolution={256} frames={1} />
      <ambientLight intensity={0.42} />
      <hemisphereLight args={[0xbae6fd, 0x0b1220, 0.65]} />
      <directionalLight position={[12, 16, 14]} intensity={1.85} color={0xffffff} />
      <directionalLight position={[-14, 10, -12]} intensity={1.15} color={0x38bdf8} />
      <directionalLight position={[8, 4, -10]} intensity={0.55} color={0xf59e0b} />

      <WorkshopFloor shadowTex={textures.shadowTex} />

      {/* ================================================================= */}
      {/* 1. S-BOOM LIFT (26m–45m) */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 's-boom'}>
        {/* Beveled Welded Chassis + Diamond Plate Top Deck */}
        <RoundedBox args={[3.45, 0.44, 2.08]} radius={0.06} smoothness={4} position={[0, 0.66, 0]} material={mats.matDarkSteel} />
        <mesh position={[0, 0.89, 0]} material={mats.matDiamondPlate}>
          <boxGeometry args={[3.2, 0.03, 1.9]} />
        </mesh>

        {/* Drive Axles, Differentials & Front Hydraulic Steering Cylinder */}
        <mesh position={[-1.35, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.14, 0.14, 2.55, 12]} />
        </mesh>
        <mesh position={[1.35, 0.55, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.14, 0.14, 2.55, 12]} />
        </mesh>
        <mesh position={[-1.35, 0.55, 0]} material={mats.matCastIron}>
          <sphereGeometry args={[0.24, 12, 12]} />
        </mesh>
        <mesh position={[1.35, 0.55, 0]} material={mats.matCastIron}>
          <sphereGeometry args={[0.24, 12, 12]} />
        </mesh>
        {/* Front Steering Tie-Rod & Chrome Steering Cylinder */}
        <mesh position={[1.62, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
          <cylinderGeometry args={[0.04, 0.04, 2.15, 8]} />
        </mesh>
        <mesh position={[1.62, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matMatteBlack}>
          <cylinderGeometry args={[0.065, 0.065, 0.95, 10]} />
        </mesh>

        {/* Hazard Bumpers */}
        <mesh position={[1.74, 0.65, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.06, 0.3, 1.92]} />
        </mesh>
        <mesh position={[-1.74, 0.65, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.06, 0.3, 1.92]} />
        </mesh>

        {/* Diamond-Plate Side Ladder Steps */}
        <group position={[0, 0.42, 1.08]}>
          <mesh position={[-0.25, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.02, 0.02, 0.52, 8]} />
          </mesh>
          <mesh position={[0.25, 0, 0]} material={mats.matYellow}>
            <cylinderGeometry args={[0.02, 0.02, 0.52, 8]} />
          </mesh>
          <mesh position={[0, -0.14, 0]} material={mats.matDiamondPlate}>
            <boxGeometry args={[0.52, 0.045, 0.15]} />
          </mesh>
          <mesh position={[0, 0.08, 0]} material={mats.matDiamondPlate}>
            <boxGeometry args={[0.52, 0.045, 0.15]} />
          </mesh>
        </group>

        {/* 4 Detailed Wheels (Lathe Rim + 18 Tread Lugs + 8 Chrome Bolts) */}
        {(
          [
            [-1.35, 0.55, 1.25],
            [1.35, 0.55, 1.25],
            [-1.35, 0.55, -1.25],
            [1.35, 0.55, -1.25],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <DetailedWheel
            key={i}
            position={pos}
            radius={0.55}
            width={0.44}
            tireMat={mats.matTire}
            rimMat={mats.matYellow}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
            dishedRimGeo={geos.dishedRimGeo}
          />
        ))}

        {/* Slew Bearing Ring */}
        <mesh position={[0, 0.96, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.88, 0.94, 0.24, 24]} />
        </mesh>

        {/* Turntable */}
        <group ref={sTurntableRef} position={[0, 1.08, 0]}>
          {/* Powder-Coated Rounded Engine Bay */}
          <RoundedBox args={[2.55, 0.94, 1.98]} radius={0.08} smoothness={4} position={[-0.2, 0.5, 0]} material={mats.matHlcBlue} />
          {/* ExtrudeGeometry Chamfered Sloped Engine Hood */}
          <mesh geometry={geos.engineHoodGeo} position={[0.1, 0.94, 0]} material={mats.matHlcBlue} />
          {/* ExtrudeGeometry Cast Curved Counterweight */}
          <mesh geometry={geos.counterweightGeo} position={[-1.4, 0.48, 0]} material={mats.matCastIron} />
          <mesh position={[-2.52, 0.36, 0]} material={mats.matChevron}>
            <boxGeometry args={[0.06, 0.22, 1.08]} />
          </mesh>

          {/* 1024x512 HLC RENTAL Side Decals */}
          <mesh position={[-0.2, 0.52, 1.0]} material={mats.matDecalS45}>
            <planeGeometry args={[2.25, 0.78]} />
          </mesh>
          <mesh position={[-0.2, 0.52, -1.0]} rotation={[0, Math.PI, 0]} material={mats.matDecalS45}>
            <planeGeometry args={[2.25, 0.78]} />
          </mesh>

          {/* Vertical Chrome Exhaust Stack */}
          <group position={[-0.95, 1.18, -0.74]}>
            <mesh material={mats.matMatteBlack}>
              <cylinderGeometry args={[0.06, 0.075, 0.56, 12]} />
            </mesh>
            <mesh position={[0, 0.42, 0]} material={mats.matChrome}>
              <cylinderGeometry args={[0.045, 0.055, 0.32, 12]} />
            </mesh>
            <mesh position={[-0.04, 0.58, 0]} rotation={[0, 0, 0.45]} material={mats.matChrome}>
              <cylinderGeometry args={[0.045, 0.045, 0.14, 10]} />
            </mesh>
          </group>

          {/* Rearview Mirror */}
          <group position={[1.08, 0.88, 0.98]}>
            <mesh rotation={[0, 0, -0.3]} material={mats.matDarkSteel}>
              <cylinderGeometry args={[0.015, 0.015, 0.34, 6]} />
            </mesh>
            <RoundedBox args={[0.06, 0.22, 0.14]} radius={0.015} smoothness={2} position={[0.08, 0.12, 0.08]} material={mats.matDarkSteel} />
            <mesh position={[0.045, 0.12, 0.08]} rotation={[0, -Math.PI / 2, 0]} material={mats.matMirror}>
              <planeGeometry args={[0.11, 0.18]} />
            </mesh>
          </group>

          {/* Hydraulic Oil Tank */}
          <RoundedBox args={[0.68, 0.56, 0.26]} radius={0.04} smoothness={3} position={[0.72, 0.42, -1.06]} material={mats.matDarkSteel} />
          <mesh position={[0.72, 0.74, -1.06]} material={mats.matRed}>
            <cylinderGeometry args={[0.055, 0.055, 0.08, 10]} />
          </mesh>
          <mesh position={[-1.22, 1.06, 0.68]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.08, 0.1, 0.18, 12]} />
          </mesh>

          {/* Thick Steel Pivot Ears (Tai khớp nối) + Stainless Pivot Pin */}
          <mesh geometry={geos.pivotEarGeo} position={[-0.75, 0.74, 0.28]} material={mats.matDarkSteel} />
          <mesh geometry={geos.pivotEarGeo} position={[-0.75, 0.74, -0.28]} material={mats.matDarkSteel} />
          <mesh position={[-0.75, 0.98, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
            <cylinderGeometry args={[0.1, 0.1, 0.72, 14]} />
          </mesh>

          {/* Curved Hydraulic Hose Bundle from Turntable to Pivot */}
          <CurvedHydraulicHose
            points={[
              [0.3, 0.75, 0.36],
              [-0.2, 1.26, 0.34],
              [-0.72, 1.15, 0.26],
            ]}
            radius={0.045}
            material={mats.matHose}
          />

          {/* Pin-to-Pin Dynamic Hydraulic Lift Cylinder (Matte Black Barrel + Gleaming Chrome Rod) */}
          <group ref={sCylBarrelRef} position={[0.55, 0.42, 0]}>
            <mesh position={[0.68, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matMatteBlack}>
              <cylinderGeometry args={[0.11, 0.11, 1.36, 14]} />
            </mesh>
            <mesh ref={sCylRodRef} position={[1.2, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matChrome}>
              <cylinderGeometry args={[0.068, 0.068, 1, 14]} />
            </mesh>
          </group>

          {/* Boom Pivot */}
          <group ref={sBoomPivotRef} position={[-0.75, 0.98, 0]}>
            <RoundedBox args={[sBaseBoomLen, 0.44, 0.42]} radius={0.05} smoothness={3} position={[sBaseBoomLen / 2, 0, 0]} material={mats.matHlcBlue} />
            {/* Boom Underside Cylinder Lug Pin */}
            <mesh position={[2.25, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
              <cylinderGeometry args={[0.07, 0.07, 0.48, 12]} />
            </mesh>
            {/* Boom Side Decals */}
            <mesh position={[2.6, 0, 0.215]} material={mats.matBoomDecal}>
              <planeGeometry args={[2.8, 0.34]} />
            </mesh>
            <mesh position={[2.6, 0, -0.215]} rotation={[0, Math.PI, 0]} material={mats.matBoomDecal}>
              <planeGeometry args={[2.8, 0.34]} />
            </mesh>
            {[1.0, 4.1, 5.12].map((rx, idx) => (
              <RoundedBox key={idx} args={[0.16, 0.5, 0.48]} radius={0.03} smoothness={2} position={[rx, 0, 0]} material={mats.matDarkSteel} />
            ))}
            <CurvedHydraulicHose
              points={[
                [0.1, 0.18, 0.25],
                [1.8, 0.28, 0.26],
                [3.6, 0.26, 0.24],
                [5.1, 0.24, 0.22],
              ]}
              radius={0.042}
              material={mats.matHose}
            />

            {/* Telescopic Inner Boom */}
            <group ref={sTeleGroupRef}>
              <RoundedBox
                args={[sTeleBoomLen, 0.31, 0.3]}
                radius={0.04}
                smoothness={3}
                position={[sBaseBoomLen - sTeleBoomLen / 2 + 0.3, 0, 0]}
                material={mats.matChrome}
              />
              <RoundedBox args={[0.18, 0.36, 0.36]} radius={0.03} smoothness={2} position={[sBaseBoomLen + 0.28, 0, 0]} material={mats.matRed} />
              {/* Self-Leveling Jib & Basket */}
              <group ref={sTipGroupRef} position={[sBaseBoomLen + 0.45, 0, 0]}>
                <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
                  <cylinderGeometry args={[0.075, 0.075, 0.44, 12]} />
                </mesh>
                <RoundedBox args={[1.1, 0.16, 0.16]} radius={0.03} smoothness={2} position={[0.45, 0.05, 0]} material={mats.matRed} />
                <CurvedHydraulicHose
                  points={[
                    [-0.1, 0.12, 0.14],
                    [0.45, 0.2, 0.16],
                    [1.0, 0.14, 0.14],
                  ]}
                  radius={0.028}
                  material={mats.matHose}
                />
                <group ref={sBasketRef} position={[1.2, 0.05, 0]}>
                  <DetailedBasket w={1.55} d={0.95} h={1.08} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 2. Z-BOOM LIFT (16m–24m) */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 'z-boom'}>
        <RoundedBox args={[2.82, 0.42, 1.88]} radius={0.06} smoothness={4} position={[0, 0.58, 0]} material={mats.matDarkSteel} />
        <mesh position={[0, 0.8, 0]} material={mats.matDiamondPlate}>
          <boxGeometry args={[2.6, 0.03, 1.72]} />
        </mesh>
        <mesh position={[-1.05, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.12, 0.12, 2.2, 10]} />
        </mesh>
        <mesh position={[1.05, 0.46, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matCastIron}>
          <cylinderGeometry args={[0.12, 0.12, 2.2, 10]} />
        </mesh>
        <mesh position={[1.43, 0.58, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.05, 0.28, 1.74]} />
        </mesh>
        <mesh position={[-1.43, 0.58, 0]} material={mats.matChevron}>
          <boxGeometry args={[0.05, 0.28, 1.74]} />
        </mesh>

        {(
          [
            [-1.05, 0.46, 1.08],
            [1.05, 0.46, 1.08],
            [-1.05, 0.46, -1.08],
            [1.05, 0.46, -1.08],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <DetailedWheel
            key={i}
            position={pos}
            radius={0.46}
            width={0.38}
            tireMat={mats.matTire}
            rimMat={mats.matRed}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
            dishedRimGeo={geos.dishedRimGeo}
          />
        ))}

        <group ref={zTurntableRef} position={[0, 0.88, 0]}>
          <RoundedBox args={[2.08, 0.86, 1.76]} radius={0.07} smoothness={4} position={[-0.15, 0.46, 0]} material={mats.matHlcBlue} />
          <mesh geometry={geos.counterweightGeo} scale={[0.85, 0.9, 0.9]} position={[-1.08, 0.44, 0]} material={mats.matCastIron} />
          <mesh position={[-0.15, 0.46, 0.89]} material={mats.matDecalZ24}>
            <planeGeometry args={[1.86, 0.7]} />
          </mesh>
          <mesh position={[-0.15, 0.46, -0.89]} rotation={[0, Math.PI, 0]} material={mats.matDecalZ24}>
            <planeGeometry args={[1.86, 0.7]} />
          </mesh>
          <mesh position={[-0.95, 0.98, 0.58]} material={mats.matBeacon}>
            <cylinderGeometry args={[0.075, 0.095, 0.16, 12]} />
          </mesh>

          {/* Pivot Ears at Turntable */}
          <mesh geometry={geos.pivotEarGeo} scale={[0.85, 0.85, 1]} position={[-0.45, 0.56, 0.22]} material={mats.matDarkSteel} />
          <mesh geometry={geos.pivotEarGeo} scale={[0.85, 0.85, 1]} position={[-0.45, 0.56, -0.22]} material={mats.matDarkSteel} />

          {/* Pin-to-Pin Lower Lift Cylinder */}
          <group ref={zCylBarrelRef} position={[0.4, 0.42, 0]}>
            <mesh position={[0.56, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matMatteBlack}>
              <cylinderGeometry args={[0.095, 0.095, 1.12, 12]} />
            </mesh>
            <mesh ref={zCylRodRef} position={[1.0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matChrome}>
              <cylinderGeometry args={[0.058, 0.058, 1, 12]} />
            </mesh>
          </group>

          {/* Lower Z-Arm */}
          <group ref={zLowerPivotRef} position={[-0.45, 0.78, 0]}>
            <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
              <cylinderGeometry args={[0.085, 0.085, 0.54, 12]} />
            </mesh>
            <RoundedBox args={[zLowerLen, 0.34, 0.32]} radius={0.04} smoothness={3} position={[zLowerLen / 2, 0, 0]} material={mats.matHlcBlue} />
            <mesh position={[1.95, -0.16, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
              <cylinderGeometry args={[0.06, 0.06, 0.38, 10]} />
            </mesh>
            <CurvedHydraulicHose
              points={[
                [0.1, 0.14, 0.2],
                [2.1, 0.22, 0.21],
                [4.1, 0.16, 0.2],
              ]}
              radius={0.036}
              material={mats.matHose}
            />
            <mesh position={[zLowerLen, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matRed}>
              <cylinderGeometry args={[0.25, 0.25, 0.46, 16]} />
            </mesh>
            <mesh position={[zLowerLen, 0, 0]} rotation={[Math.PI / 2, 0, 0]} material={mats.matChrome}>
              <cylinderGeometry args={[0.1, 0.1, 0.56, 12]} />
            </mesh>

            {/* Upper Z-Arm */}
            <group ref={zUpperPivotRef} position={[zLowerLen, 0, 0]}>
              <RoundedBox args={[zUpperLen, 0.27, 0.26]} radius={0.04} smoothness={3} position={[zUpperLen / 2, 0, 0]} material={mats.matCyan} />
              <CurvedHydraulicHose
                points={[
                  [0.1, 0.12, 0.16],
                  [2.0, 0.18, 0.17],
                  [3.9, 0.12, 0.16],
                ]}
                radius={0.03}
                material={mats.matHose}
              />
              <group ref={zTipGroupRef} position={[zUpperLen, 0, 0]}>
                <RoundedBox args={[0.95, 0.14, 0.14]} radius={0.025} smoothness={2} position={[0.42, 0, 0]} material={mats.matRed} />
                <group ref={zBasketRef} position={[1.15, 0, 0]}>
                  <DetailedBasket w={1.42} d={0.9} h={1.02} mats={mats} />
                </group>
              </group>
            </group>
          </group>
        </group>

        {/* Obstacle Clearance Frame */}
        <group>
          <mesh position={[3.2, 1.9, -2.0]}>
            <boxGeometry args={[0.32, 3.8, 0.32]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.2} />
          </mesh>
          <mesh position={[3.2, 1.9, 2.0]}>
            <boxGeometry args={[0.32, 3.8, 0.32]} />
            <meshStandardMaterial color={0x0ea5e9} transparent opacity={0.2} />
          </mesh>
          <mesh position={[3.2, 3.8, 0]}>
            <boxGeometry args={[0.42, 0.42, 4.4]} />
            <meshStandardMaterial color={0xf59e0b} transparent opacity={0.26} />
          </mesh>
        </group>
      </group>

      {/* ================================================================= */}
      {/* 3. SCISSOR LIFT (8m–16m) — Exact X-Linkage, Diagonal Cylinder & Extension Deck */}
      {/* ================================================================= */}
      <group visible={controls.machineType === 'scissor'}>
        <RoundedBox args={[2.64, 0.44, 1.38]} radius={0.06} smoothness={4} position={[0, 0.44, 0]} material={mats.matHlcBlue} />
        <mesh position={[0, 0.67, 0]} material={mats.matDiamondPlate}>
          <boxGeometry args={[2.46, 0.03, 1.24]} />
        </mesh>
        <mesh position={[0, 0.46, 0.7]} material={mats.matDecalSC16}>
          <planeGeometry args={[1.45, 0.36]} />
        </mesh>
        <mesh position={[0, 0.46, -0.7]} rotation={[0, Math.PI, 0]} material={mats.matDecalSC16}>
          <planeGeometry args={[1.45, 0.36]} />
        </mesh>

        {(
          [
            [-0.95, 0.26, 0.72],
            [0.95, 0.26, 0.72],
            [-0.95, 0.26, -0.72],
            [0.95, 0.26, -0.72],
          ] as [number, number, number][]
        ).map((pos, i) => (
          <DetailedWheel
            key={i}
            position={pos}
            radius={0.26}
            width={0.22}
            tireMat={mats.matNonMarkingTire}
            rimMat={mats.matYellow}
            steelMat={mats.matDarkSteel}
            chromeMat={mats.matChrome}
            dishedRimGeo={geos.dishedRimGeo}
            hasFender={false}
          />
        ))}

        {/* 4-Stage Mechanical X-Scissor Arms + Center & Edge Locking Pins */}
        {Array.from({ length: numStages }).map((_, i) => (
          <React.Fragment key={i}>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4] = el;
              }}
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.1, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 1] = el;
              }}
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.1, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 2] = el;
              }}
              material={mats.matDarkSteel}
            >
              <boxGeometry args={[armLen, 0.1, 0.07]} />
            </mesh>
            <mesh
              ref={(el) => {
                scArmRefs.current[i * 4 + 3] = el;
              }}
              material={mats.matCyan}
            >
              <boxGeometry args={[armLen, 0.1, 0.07]} />
            </mesh>
            {/* Center Concentric Pivot Pin */}
            <mesh
              ref={(el) => {
                scCenterPinRefs.current[i] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.matChrome}
            >
              <cylinderGeometry args={[0.048, 0.048, 1.08, 12]} />
            </mesh>
            {/* Stage-to-Stage Edge Pivot Pins */}
            <mesh
              ref={(el) => {
                scEdgePinRefs.current[i * 2] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.matChrome}
            >
              <cylinderGeometry args={[0.04, 0.04, 1.04, 10]} />
            </mesh>
            <mesh
              ref={(el) => {
                scEdgePinRefs.current[i * 2 + 1] = el;
              }}
              rotation={[Math.PI / 2, 0, 0]}
              material={mats.matChrome}
            >
              <cylinderGeometry args={[0.04, 0.04, 1.04, 10]} />
            </mesh>
          </React.Fragment>
        ))}

        {/* Diagonal Hydraulic Lift Cylinder Inside Scissor Stack */}
        <group ref={scHydGroupRef}>
          <mesh position={[0.45, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matMatteBlack}>
            <cylinderGeometry args={[0.095, 0.095, 0.9, 12]} />
          </mesh>
          <mesh ref={scHydRodRef} position={[1.0, 0, 0]} rotation={[0, 0, Math.PI / 2]} material={mats.matChrome}>
            <cylinderGeometry args={[0.06, 0.06, 1, 12]} />
          </mesh>
        </group>

        {/* Platform with Front Sliding Extension Deck */}
        <group ref={scPlatformRef}>
          <DetailedBasket w={2.58} d={1.32} h={1.12} mats={mats} hasExtensionDeck />
        </group>
      </group>

      {/* VIRTUAL LASER HEIGHT GAUGE */}
      <group ref={laserGroupRef}>
        <mesh ref={laserBeamRef}>
          <cylinderGeometry args={[0.022, 0.022, 1, 8]} />
          <meshBasicMaterial color={0x22d3ee} transparent opacity={0.92} />
        </mesh>
        <mesh ref={laserRingRef} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.16, 0.24, 24]} />
          <meshBasicMaterial color={0x22d3ee} side={THREE.DoubleSide} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
          <ringGeometry args={[0.2, 0.28, 24]} />
          <meshBasicMaterial color={0x0ea5e9} side={THREE.DoubleSide} />
        </mesh>
      </group>

      <OrbitControls
        ref={orbitRef}
        enableDamping
        dampingFactor={0.07}
        maxPolarAngle={Math.PI / 2 - 0.03}
        minDistance={4.0}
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
  return (
    <div
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none select-none"
      aria-label="Sân khấu Three.js 3D tương tác thiết bị nâng người HLC Rental"
    >
      <Canvas
        dpr={[1.5, 2]}
        camera={{ position: [14.2, 4.2, 16.2], fov: 44, near: 0.1, far: 160 }}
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
