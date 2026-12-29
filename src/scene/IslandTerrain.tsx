import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface IslandTerrainProps {
  waterColor: string;
}

/**
 * Handcrafted low-poly floating island with undulating meadow hills,
 * northwest rocky waterfall ridge, carved stream bed, and serene central pond.
 */
export function IslandTerrain({ waterColor }: IslandTerrainProps) {
  const waterRef = useRef<THREE.Mesh>(null);
  const foamRef = useRef<THREE.Group>(null);
  const dropsRef = useRef<THREE.Group>(null);

  // Build sculpted low-poly island top + underside cliff skirt
  const { grassGeo, cliffGeo, sandBedGeo } = useMemo(() => {
    // 1. Sculpted meadow terrain disc (radial subdivisions, organic low-poly facets)
    const radialSegs = 28;
    const rings = 9;
    const radius = 10.6;

    const positions: number[] = [];
    const colors: number[] = [];
    const indices: number[] = [];

    const colorGrassLight = new THREE.Color('#86c46c');
    const colorGrassMid = new THREE.Color('#69ac58');
    const colorGrassLush = new THREE.Color('#4f8f4b');
    const colorBank = new THREE.Color('#c8b682');
    const colorRock = new THREE.Color('#8c948c');
    const colorBed = new THREE.Color('#5c9693');

    const getHeight = (x: number, z: number): { y: number; color: THREE.Color } => {
      const dist = Math.hypot(x, z);
      const angle = Math.atan2(z, x);
      const edgeNoise =
        Math.sin(angle * 3 + 0.5) * 0.55 +
        Math.cos(angle * 5 - 0.8) * 0.35 +
        Math.sin(angle * 2) * 0.3;
      const effR = radius + edgeNoise;
      const normDist = dist / effR;

      // Base gentle rolling hills
      let y =
        0.22 +
        Math.sin(x * 0.34 + 0.4) * 0.24 +
        Math.cos(z * 0.31 - 0.3) * 0.22;

      // North-West alpine ridge for the Bears & Waterfall (x < -1.5, z < -1.5)
      const bearRidgeDist = Math.hypot((x + 5.2) * 0.85, (z + 5.0) * 0.85);
      if (bearRidgeDist < 5.4) {
        const t = Math.max(0, 1 - bearRidgeDist / 5.4);
        y += t * t * 2.15;
      }

      // North-East woodland knoll for the Squirrels (x ~ 4.6, z ~ -3.2)
      const squirrelDist = Math.hypot(x - 4.7, z + 3.4);
      if (squirrelDist < 4.5) {
        const t = Math.max(0, 1 - squirrelDist / 4.5);
        y += t * t * 0.72;
      }

      // East sunny meadow rise for the Bees (x ~ 5.8, z ~ 0.8)
      const beeDist = Math.hypot(x - 5.9, z - 0.9);
      if (beeDist < 4.0) {
        const t = Math.max(0, 1 - beeDist / 4.0);
        y += t * t * 0.42;
      }

      // Central/South-East Pond depression (centered around x=1.5, z=2.4)
      const pondDist = Math.hypot((x - 1.45) * 0.92, (z - 2.45) * 1.05);
      let waterFactor = 0;
      if (pondDist < 4.1) {
        const t = Math.max(0, 1 - pondDist / 4.1);
        const smooth = t * t * (3 - 2 * t);
        y = THREE.MathUtils.lerp(y, -0.78, smooth);
        waterFactor = Math.max(waterFactor, smooth);
      }

      // Winding stream channel from waterfall (-4.0, -3.2) through beaver dam (-3.0, 1.3) into pond (0.5, 2.0)
      const streamPoints: [number, number][] = [
        [-4.2, -3.4],
        [-3.8, -1.6],
        [-3.3, 0.0],
        [-2.8, 1.35],
        [-1.4, 2.1],
        [0.2, 2.3],
      ];
      let minStreamDist = 999;
      for (let i = 0; i < streamPoints.length - 1; i++) {
        const [ax, az] = streamPoints[i];
        const [bx, bz] = streamPoints[i + 1];
        const abx = bx - ax;
        const abz = bz - az;
        const apx = x - ax;
        const apz = z - az;
        const proj = Math.max(0, Math.min(1, (apx * abx + apz * abz) / (abx * abx + abz * abz)));
        const cx = ax + proj * abx;
        const cz = az + proj * abz;
        minStreamDist = Math.min(minStreamDist, Math.hypot(x - cx, z - cz));
      }
      if (minStreamDist < 2.05) {
        const t = Math.max(0, 1 - minStreamDist / 2.05);
        const smooth = t * t * (3 - 2 * t);
        y = THREE.MathUtils.lerp(y, -0.62, smooth * 0.92);
        waterFactor = Math.max(waterFactor, smooth * 0.9);
      }

      // Gentle lip taper near outer edge of floating island
      if (normDist > 0.85) {
        const edgeT = Math.min(1, (normDist - 0.85) / 0.15);
        y -= edgeT * edgeT * 0.45;
      }

      // Deterministic faceted jitter for crisp low-poly charm
      const jitter = Math.sin(x * 1.9 + z * 2.3) * 0.04;
      y += jitter;

      // Pick natural vertex color
      const c = new THREE.Color();
      if (waterFactor > 0.52) {
        c.copy(colorBed);
      } else if (waterFactor > 0.25) {
        c.copy(colorBank).lerp(colorGrassMid, 0.35);
      } else if (y > 1.7) {
        c.copy(colorRock).lerp(colorGrassLush, 0.35);
      } else if (y > 0.85) {
        c.copy(colorGrassLush);
      } else if (x > 2.8 && z > -1.2) {
        c.copy(colorGrassLight);
      } else {
        c.copy(colorGrassMid);
      }

      return { y, color: c };
    };

    // Center vertex
    const centerInfo = getHeight(0, 0);
    positions.push(0, centerInfo.y, 0);
    colors.push(centerInfo.color.r, centerInfo.color.g, centerInfo.color.b);

    const outerRingVerts: THREE.Vector3[] = [];

    for (let r = 1; r <= rings; r++) {
      const frac = r / rings;
      for (let s = 0; s < radialSegs; s++) {
        const theta = (s / radialSegs) * Math.PI * 2;
        const edgeNoise =
          Math.sin(theta * 3 + 0.5) * 0.55 +
          Math.cos(theta * 5 - 0.8) * 0.35 +
          Math.sin(theta * 2) * 0.3;
        const curR = (radius + edgeNoise) * frac;
        const x = Math.cos(theta) * curR;
        const z = Math.sin(theta) * curR;
        const info = getHeight(x, z);
        positions.push(x, info.y, z);
        colors.push(info.color.r, info.color.g, info.color.b);
        if (r === rings) {
          outerRingVerts.push(new THREE.Vector3(x, info.y, z));
        }
      }
    }

    // Center fan triangles
    for (let s = 0; s < radialSegs; s++) {
      const next = (s + 1) % radialSegs;
      indices.push(0, 1 + next, 1 + s);
    }

    // Ring quads
    for (let r = 1; r < rings; r++) {
      const ringStart = 1 + (r - 1) * radialSegs;
      const nextRingStart = 1 + r * radialSegs;
      for (let s = 0; s < radialSegs; s++) {
        const next = (s + 1) % radialSegs;
        const a = ringStart + s;
        const b = ringStart + next;
        const c = nextRingStart + s;
        const d = nextRingStart + next;
        indices.push(a, b, d);
        indices.push(a, d, c);
      }
    }

    const grass = new THREE.BufferGeometry();
    grass.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    grass.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    grass.setIndex(indices);
    const nonIndexedGrass = grass.toNonIndexed();
    nonIndexedGrass.computeVertexNormals();

    // 2. Floating island underside stratified terracotta/earth cliff
    const cliffPositions: number[] = [];
    const cliffColors: number[] = [];
    const cliffIndices: number[] = [];

    const soilTopColor = new THREE.Color('#8a6242');
    const soilMidColor = new THREE.Color('#6f4f38');
    const rockBottomColor = new THREE.Color('#5a5552');

    // Top ring = outerRingVerts
    for (let s = 0; s < radialSegs; s++) {
      const v = outerRingVerts[s];
      cliffPositions.push(v.x, v.y, v.z);
      cliffColors.push(soilTopColor.r, soilTopColor.g, soilTopColor.b);
    }
    // Mid skirt ring
    for (let s = 0; s < radialSegs; s++) {
      const v = outerRingVerts[s];
      const scale = 0.78 + Math.sin(s * 1.7) * 0.06;
      const yMid = -1.65 + Math.cos(s * 2.1) * 0.35;
      cliffPositions.push(v.x * scale, yMid, v.z * scale);
      cliffColors.push(soilMidColor.r, soilMidColor.g, soilMidColor.b);
    }
    // Lower tapered rock ring
    for (let s = 0; s < radialSegs; s++) {
      const v = outerRingVerts[s];
      const scale = 0.42 + Math.cos(s * 1.4) * 0.08;
      const yLow = -3.35 + Math.sin(s * 2.3) * 0.4;
      cliffPositions.push(v.x * scale, yLow, v.z * scale);
      cliffColors.push(rockBottomColor.r, rockBottomColor.g, rockBottomColor.b);
    }
    // Bottom point
    const bottomIdx = radialSegs * 3;
    cliffPositions.push(0, -4.45, 0);
    cliffColors.push(rockBottomColor.r * 0.85, rockBottomColor.g * 0.85, rockBottomColor.b * 0.85);

    for (let s = 0; s < radialSegs; s++) {
      const next = (s + 1) % radialSegs;
      // Top -> Mid
      const t0 = s;
      const t1 = next;
      const m0 = radialSegs + s;
      const m1 = radialSegs + next;
      cliffIndices.push(t0, t1, m1, t0, m1, m0);

      // Mid -> Low
      const l0 = radialSegs * 2 + s;
      const l1 = radialSegs * 2 + next;
      cliffIndices.push(m0, m1, l1, m0, l1, l0);

      // Low -> Bottom apex
      cliffIndices.push(l0, l1, bottomIdx);
    }

    const cliff = new THREE.BufferGeometry();
    cliff.setAttribute('position', new THREE.Float32BufferAttribute(cliffPositions, 3));
    cliff.setAttribute('color', new THREE.Float32BufferAttribute(cliffColors, 3));
    cliff.setIndex(cliffIndices);
    const nonIndexedCliff = cliff.toNonIndexed();
    nonIndexedCliff.computeVertexNormals();

    // 3. Sandy-turquoise pond floor accent mesh
    const sandBed = new THREE.CircleGeometry(4.1, 18);
    sandBed.rotateX(-Math.PI / 2);

    return {
      grassGeo: nonIndexedGrass,
      cliffGeo: nonIndexedCliff,
      sandBedGeo: sandBed,
    };
  }, []);

  // Waterfall falling water droplet data
  const droplets = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        offset: i / 14,
        xJitter: ((i % 5) - 2) * 0.14,
        zJitter: ((i % 3) - 1) * 0.08,
        scale: 0.11 + (i % 3) * 0.04,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();

    if (waterRef.current) {
      waterRef.current.position.y = -0.14 + Math.sin(t * 1.6) * 0.018;
    }

    if (foamRef.current) {
      foamRef.current.children.forEach((child, idx) => {
        const s = 0.88 + Math.sin(t * 3.4 + idx * 1.3) * 0.22;
        child.scale.set(s, s * 0.7, s);
      });
    }

    if (dropsRef.current) {
      dropsRef.current.children.forEach((child, idx) => {
        const d = droplets[idx];
        const phase = (t * 0.95 + d.offset) % 1;
        // Parabolic waterfall arc from cliff top (-4.9, 2.05, -4.1) down to pool (-4.1, -0.1, -3.15)
        const x = THREE.MathUtils.lerp(-4.85, -4.05, phase) + d.xJitter;
        const z = THREE.MathUtils.lerp(-4.05, -3.15, phase) + d.zJitter;
        const y = 2.08 - phase * phase * 2.25;
        child.position.set(x, y, z);
        const s = d.scale * (0.75 + Math.sin(phase * Math.PI) * 0.45);
        child.scale.set(s, s * 1.5, s);
      });
    }
  });

  return (
    <group>
      {/* Sculpted Low-Poly Island Meadow */}
      <mesh geometry={grassGeo} receiveShadow castShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Stratified Underside Cliff */}
      <mesh geometry={cliffGeo} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.94} metalness={0.02} />
      </mesh>

      {/* Subtle Pond Floor Pebble Sand */}
      <mesh geometry={sandBedGeo} position={[1.45, -0.68, 2.45]} receiveShadow>
        <meshStandardMaterial color="#8bc2b8" flatShading roughness={0.9} />
      </mesh>

      {/* Translucent Sparkling Water Surface (Pond + Stream unified plane) */}
      <mesh
        ref={waterRef}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[-0.4, -0.14, 0.85]}
        receiveShadow
      >
        <circleGeometry args={[5.95, 24]} />
        <meshPhysicalMaterial
          color={waterColor}
          transparent
          opacity={0.76}
          roughness={0.14}
          metalness={0.08}
          reflectivity={0.65}
          flatShading
        />
      </mesh>

      {/* Northwest Rocky Waterfall Cliff & Spring */}
      <group position={[-5.4, 1.4, -4.8]}>
        {/* Main cliff boulders flanking the waterfall */}
        <mesh position={[-1.0, 0.65, -0.25]} rotation={[0.1, 0.4, 0.15]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.65, 0]} />
          <meshStandardMaterial color="#858d87" flatShading roughness={0.92} />
        </mesh>
        <mesh position={[1.15, 0.45, -0.6]} rotation={[0.2, -0.3, -0.1]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.45, 0]} />
          <meshStandardMaterial color="#7b837e" flatShading roughness={0.92} />
        </mesh>
        <mesh position={[0.15, 0.95, -0.95]} rotation={[0.1, 0.1, 0.2]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.55, 0]} />
          <meshStandardMaterial color="#919992" flatShading roughness={0.9} />
        </mesh>
        {/* Mossy cap on top of waterfall rocks */}
        <mesh position={[-0.75, 1.85, -0.2]} scale={[1.2, 0.42, 1.1]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial color="#589a50" flatShading roughness={0.86} />
        </mesh>
        <mesh position={[0.45, 1.95, -0.8]} scale={[1.3, 0.45, 1.0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.85, 0]} />
          <meshStandardMaterial color="#68aa5a" flatShading roughness={0.86} />
        </mesh>

        {/* Continuous translucent waterfall ribbon */}
        <mesh position={[0.62, -0.45, 0.95]} rotation={[-0.36, 0.62, 0]}>
          <boxGeometry args={[0.82, 2.25, 0.16]} />
          <meshStandardMaterial
            color="#88e6ea"
            transparent
            opacity={0.78}
            roughness={0.18}
            flatShading
          />
        </mesh>
      </group>

      {/* Animated Waterfall Droplets */}
      <group ref={dropsRef}>
        {droplets.map((_, idx) => (
          <mesh key={idx}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color="#dffbfb"
              transparent
              opacity={0.85}
              roughness={0.2}
              flatShading
            />
          </mesh>
        ))}
      </group>

      {/* Splash Pool Foam Puffs */}
      <group ref={foamRef} position={[-4.05, -0.06, -3.15]}>
        {[
          [0, 0, 0],
          [0.32, 0.02, 0.14],
          [-0.28, 0.01, 0.18],
          [0.14, 0.02, -0.24],
          [-0.18, 0.02, -0.18],
        ].map(([x, y, z], idx) => (
          <mesh key={idx} position={[x, y, z]}>
            <dodecahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color="#eefcfc" flatShading roughness={0.5} />
          </mesh>
        ))}
      </group>

      {/* Charming Arched Wooden Footbridge over the Stream/Pond */}
      <group position={[-0.55, 0.14, 2.45]} rotation={[0, -0.35, 0]}>
        {/* Wooden Planks forming a gentle arch */}
        {[-1.15, -0.76, -0.38, 0, 0.38, 0.76, 1.15].map((x, idx) => {
          const archY = Math.cos((x / 1.35) * (Math.PI / 2)) * 0.42;
          const tilt = -Math.sin((x / 1.35) * (Math.PI / 2)) * 0.28;
          return (
            <mesh
              key={idx}
              position={[x, archY, 0]}
              rotation={[0, 0, tilt]}
              castShadow
              receiveShadow
            >
              <boxGeometry args={[0.32, 0.09, 1.08]} />
              <meshStandardMaterial
                color={idx % 2 === 0 ? '#a97448' : '#96633c'}
                flatShading
                roughness={0.86}
              />
            </mesh>
          );
        })}
        {/* Bridge Posts & Handrails */}
        {[-0.48, 0.48].map((z, sideIdx) => (
          <group key={sideIdx} position={[0, 0, z]}>
            {[-1.1, 0, 1.1].map((x, postIdx) => {
              const baseY = Math.cos((x / 1.35) * (Math.PI / 2)) * 0.42;
              return (
                <mesh key={postIdx} position={[x, baseY + 0.34, 0]} castShadow>
                  <cylinderGeometry args={[0.055, 0.065, 0.72, 6]} />
                  <meshStandardMaterial color="#784c2d" flatShading roughness={0.9} />
                </mesh>
              );
            })}
            <mesh position={[-0.55, 0.72, 0]} rotation={[0, 0, 0.28]} castShadow>
              <boxGeometry args={[1.22, 0.075, 0.075]} />
              <meshStandardMaterial color="#8c5c38" flatShading roughness={0.85} />
            </mesh>
            <mesh position={[0.55, 0.72, 0]} rotation={[0, 0, -0.28]} castShadow>
              <boxGeometry args={[1.22, 0.075, 0.075]} />
              <meshStandardMaterial color="#8c5c38" flatShading roughness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Cozy Wooden Trail Signpost near the Meadow Path */}
      <group position={[2.6, 0.28, -0.65]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.09, 1.15, 6]} />
          <meshStandardMaterial color="#7a4e2f" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0.14, 0.92, 0]} rotation={[0, 0, 0.06]} castShadow>
          <boxGeometry args={[0.82, 0.24, 0.07]} />
          <meshStandardMaterial color="#c8955e" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[-0.1, 0.62, 0]} rotation={[0, 0, -0.05]} castShadow>
          <boxGeometry args={[0.66, 0.2, 0.07]} />
          <meshStandardMaterial color="#b9834d" flatShading roughness={0.85} />
        </mesh>
      </group>

      {/* Warm Stepping Stones leading from Meadow to Bridge */}
      {[
        [1.15, 0.14, -0.25, 0.34],
        [0.42, 0.12, 0.48, 0.28],
        [-0.08, 0.1, 1.25, 0.32],
        [-2.05, 0.14, 3.25, 0.3],
        [-2.85, 0.18, 3.72, 0.35],
      ].map(([x, y, z, r], idx) => (
        <mesh
          key={idx}
          position={[x, y, z]}
          rotation={[0, idx * 0.8, 0]}
          scale={[1.15, 0.35, 0.9]}
          receiveShadow
        >
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#d1c7b4" flatShading roughness={0.92} />
        </mesh>
      ))}
    </group>
  );
}
