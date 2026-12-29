import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FloraAndPropsProps {
  fireflies: boolean;
}

function LowPolyPine({
  position,
  scale = 1,
  color = '#3f7f46',
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  const treeRef = useRef<THREE.Group>(null);
  const phase = position[0] * 0.7 + position[2] * 0.5;

  useFrame(({ clock }) => {
    if (treeRef.current) {
      const t = clock.getElapsedTime();
      treeRef.current.rotation.z = Math.sin(t * 1.15 + phase) * 0.025;
    }
  });

  return (
    <group ref={treeRef} position={position} scale={scale}>
      <mesh position={[0, 0.42, 0]} castShadow>
        <cylinderGeometry args={[0.14, 0.22, 0.85, 6]} />
        <meshStandardMaterial color="#754c31" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.25, 0]} castShadow receiveShadow>
        <coneGeometry args={[1.0, 1.35, 7]} />
        <meshStandardMaterial color={color} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.02, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.78, 1.2, 7]} />
        <meshStandardMaterial color={color} flatShading roughness={0.84} />
      </mesh>
      <mesh position={[0, 2.68, 0]} castShadow receiveShadow>
        <coneGeometry args={[0.52, 0.95, 7]} />
        <meshStandardMaterial color="#559c57" flatShading roughness={0.82} />
      </mesh>
    </group>
  );
}

function LowPolyRoundTree({
  position,
  scale = 1,
  foliageColor = '#6ab04c',
  accentColor = '#84c962',
}: {
  position: [number, number, number];
  scale?: number;
  foliageColor?: string;
  accentColor?: string;
}) {
  const ref = useRef<THREE.Group>(null);
  const phase = position[0] * 0.9 - position[2] * 0.4;

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.z = Math.sin(t * 0.95 + phase) * 0.022;
    }
  });

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.15, 0.24, 1.3, 6]} />
        <meshStandardMaterial color="#835539" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.72, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial color={foliageColor} flatShading roughness={0.85} />
      </mesh>
      <mesh position={[0.45, 1.48, 0.28]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial color={accentColor} flatShading roughness={0.84} />
      </mesh>
      <mesh position={[-0.42, 1.56, -0.22]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.6, 0]} />
        <meshStandardMaterial color={foliageColor} flatShading roughness={0.85} />
      </mesh>
    </group>
  );
}

function CuteMushroom({
  position,
  scale = 1,
  capColor = '#df4f45',
}: {
  position: [number, number, number];
  scale?: number;
  capColor?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.08, 0.28, 6]} />
        <meshStandardMaterial color="#f4ebd9" flatShading roughness={0.88} />
      </mesh>
      <mesh position={[0, 0.29, 0]} castShadow>
        <coneGeometry args={[0.2, 0.16, 7]} />
        <meshStandardMaterial color={capColor} flatShading roughness={0.75} />
      </mesh>
      <mesh position={[0.07, 0.31, 0.06]}>
        <dodecahedronGeometry args={[0.032, 0]} />
        <meshStandardMaterial color="#fff9ef" flatShading />
      </mesh>
      <mesh position={[-0.06, 0.32, -0.04]}>
        <dodecahedronGeometry args={[0.026, 0]} />
        <meshStandardMaterial color="#fff9ef" flatShading />
      </mesh>
    </group>
  );
}

function LowPolyCloud({
  initialPos,
  speed,
  scale = 1,
}: {
  initialPos: [number, number, number];
  speed: number;
  scale?: number;
}) {
  const ref = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    ref.current.position.x = initialPos[0] + Math.sin(t * speed + initialPos[2]) * 1.8;
    ref.current.position.y = initialPos[1] + Math.cos(t * speed * 1.4 + initialPos[0]) * 0.25;
  });

  return (
    <group ref={ref} position={initialPos} scale={scale}>
      <mesh castShadow={false}>
        <dodecahedronGeometry args={[1.05, 0]} />
        <meshStandardMaterial color="#ffffff" flatShading roughness={0.95} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0.92, -0.14, 0.15]}>
        <dodecahedronGeometry args={[0.78, 0]} />
        <meshStandardMaterial color="#fdfaf4" flatShading roughness={0.95} transparent opacity={0.92} />
      </mesh>
      <mesh position={[-0.88, -0.16, -0.1]}>
        <dodecahedronGeometry args={[0.74, 0]} />
        <meshStandardMaterial color="#fdfaf4" flatShading roughness={0.95} transparent opacity={0.92} />
      </mesh>
      <mesh position={[0.2, 0.42, -0.12]}>
        <dodecahedronGeometry args={[0.66, 0]} />
        <meshStandardMaterial color="#ffffff" flatShading roughness={0.95} transparent opacity={0.92} />
      </mesh>
    </group>
  );
}

/**
 * Ambient trees, rocks, bushes, mushrooms, clouds, and warm drifting fireflies/pollen.
 */
export function FloraAndProps({ fireflies }: FloraAndPropsProps) {
  const motesRef = useRef<THREE.Group>(null);

  const motes = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        x: Math.cos(i * 1.7) * (2.5 + (i % 6) * 1.15),
        y: 0.9 + (i % 5) * 0.65,
        z: Math.sin(i * 2.1) * (2.5 + (i % 5) * 1.25),
        speed: 0.55 + (i % 4) * 0.2,
        phase: i * 0.9,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (motesRef.current) {
      motesRef.current.children.forEach((child, idx) => {
        const m = motes[idx];
        child.position.set(
          m.x + Math.sin(t * m.speed + m.phase) * 0.45,
          m.y + Math.cos(t * m.speed * 1.3 + m.phase) * 0.35,
          m.z + Math.cos(t * m.speed * 0.9 + m.phase) * 0.45,
        );
        const pulse = 0.65 + Math.sin(t * 3.5 + m.phase) * 0.45;
        child.scale.setScalar(pulse * (fireflies ? 0.085 : 0.055));
      });
    }
  });

  return (
    <group>
      {/* Alpine Pines around Northwest & North Perimeter */}
      <LowPolyPine position={[-7.5, 0.72, -3.5]} scale={1.15} color="#366f3e" />
      <LowPolyPine position={[-6.7, 1.35, -6.2]} scale={1.25} color="#3e7b44" />
      <LowPolyPine position={[-3.3, 1.18, -7.2]} scale={1.12} color="#33693b" />
      <LowPolyPine position={[-1.4, 0.65, -7.8]} scale={0.95} color="#44854a" />
      <LowPolyPine position={[-7.9, 0.32, 0.2]} scale={0.92} color="#3c7742" />
      <LowPolyPine position={[-6.6, 0.22, 3.8]} scale={1.02} color="#366f3e" />
      <LowPolyPine position={[1.5, 0.48, -7.4]} scale={1.08} color="#3e7c45" />

      {/* Warm Rounded Deciduous & Blossom Trees */}
      <LowPolyRoundTree position={[7.4, 0.36, -4.6]} scale={1.05} foliageColor="#6eb554" accentColor="#88cc68" />
      <LowPolyRoundTree position={[8.2, 0.32, -1.6]} scale={0.95} foliageColor="#7ec05a" accentColor="#f5c6d6" />
      <LowPolyRoundTree position={[7.1, 0.26, 3.9]} scale={0.92} foliageColor="#62a84e" accentColor="#7dc263" />
      <LowPolyRoundTree position={[-4.5, 0.16, 6.4]} scale={0.98} foliageColor="#69ae52" accentColor="#83c766" />
      <LowPolyRoundTree position={[-1.1, 0.14, 7.6]} scale={0.85} foliageColor="#78ba5a" accentColor="#95d273" />

      {/* Cute Woodland Bushes scattered naturally */}
      {[
        [-6.3, 0.35, -1.1, 0.68, '#539448'],
        [-5.2, 0.22, 4.9, 0.72, '#5ca04d'],
        [0.4, 0.32, -5.2, 0.75, '#4e8d44'],
        [3.1, 0.35, -6.1, 0.64, '#5fa34f'],
        [6.8, 0.24, 5.4, 0.62, '#539448'],
        [4.2, 0.18, 6.2, 0.56, '#65ab55'],
        [-2.4, 0.14, 7.1, 0.62, '#599d4b'],
        [1.9, 0.14, 7.4, 0.58, '#62a851'],
      ].map(([x, y, z, s, c], idx) => (
        <group key={idx} position={[x as number, y as number, z as number]} scale={s as number}>
          <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.62, 0]} />
            <meshStandardMaterial color={c as string} flatShading roughness={0.88} />
          </mesh>
          <mesh position={[0.42, 0.24, 0.2]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#72b95d" flatShading roughness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Decorative Mossy Rocks */}
      {[
        [-6.2, 0.25, 2.2, 0.55],
        [-2.1, 0.18, -5.4, 0.62],
        [2.4, 0.28, -4.6, 0.48],
        [7.4, 0.22, 2.2, 0.45],
        [-3.4, 0.16, 5.8, 0.5],
      ].map(([x, y, z, s], idx) => (
        <mesh
          key={idx}
          position={[x, y, z]}
          rotation={[idx * 0.4, idx * 0.9, 0.1]}
          scale={[s * 1.25, s * 0.8, s]}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#8f968e" flatShading roughness={0.92} />
        </mesh>
      ))}

      {/* Cute Fairy Mushrooms */}
      <CuteMushroom position={[-5.7, 0.22, 2.6]} scale={0.95} />
      <CuteMushroom position={[-5.4, 0.2, 2.85]} scale={0.68} capColor="#e88a3e" />
      <CuteMushroom position={[2.8, 0.3, -2.5]} scale={0.82} />
      <CuteMushroom position={[0.9, 0.25, -4.7]} scale={0.78} capColor="#e88a3e" />
      <CuteMushroom position={[-2.9, 0.16, 5.2]} scale={0.85} />

      {/* Drifting Low-Poly Cotton Clouds */}
      <LowPolyCloud initialPos={[-7.5, 8.2, -5.5]} speed={0.14} scale={1.15} />
      <LowPolyCloud initialPos={[6.8, 9.1, -4.2]} speed={0.11} scale={0.95} />
      <LowPolyCloud initialPos={[2.2, 8.8, 7.2]} speed={0.13} scale={0.88} />

      {/* Golden Pollen / Twilight Fireflies */}
      <group ref={motesRef}>
        {motes.map((_, idx) => (
          <mesh key={idx}>
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={fireflies ? '#ffe97d' : '#fff8cf'}
              emissive={fireflies ? '#ffcb47' : '#ffe994'}
              emissiveIntensity={fireflies ? 2.4 : 0.8}
              roughness={0.2}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}
