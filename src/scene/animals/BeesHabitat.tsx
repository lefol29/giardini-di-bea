import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function CuteBee({
  orbitCenter,
  orbitRadiusX,
  orbitRadiusZ,
  baseHeight,
  speed,
  phase,
  scale = 1,
  greetTimeRef,
}: {
  orbitCenter: [number, number, number];
  orbitRadiusX: number;
  orbitRadiusZ: number;
  baseHeight: number;
  speed: number;
  phase: number;
  scale?: number;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const beeRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Mesh>(null);
  const rightWingRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const excited = sinceGreet >= 0 && sinceGreet < 1.6 ? 1.85 : 1;

    const a = t * speed * excited + phase;
    // Smooth figure-8 / floral dance flight path
    const x = orbitCenter[0] + Math.sin(a) * orbitRadiusX;
    const z = orbitCenter[2] + Math.sin(a * 0.72 + phase) * orbitRadiusZ;
    const y = baseHeight + Math.sin(a * 2.2) * 0.24 + (excited > 1 ? 0.22 : 0);

    const nextA = a + 0.05;
    const nx = orbitCenter[0] + Math.sin(nextA) * orbitRadiusX;
    const nz = orbitCenter[2] + Math.sin(nextA * 0.72 + phase) * orbitRadiusZ;

    if (beeRef.current) {
      beeRef.current.position.set(x, y, z);
      beeRef.current.rotation.y = Math.atan2(nx - x, nz - z);
      beeRef.current.rotation.z = Math.sin(a * 2.2) * 0.14;
    }

    const wingFlap = Math.sin(t * 42 + phase) * 0.65;
    if (leftWingRef.current) leftWingRef.current.rotation.z = 0.35 + wingFlap;
    if (rightWingRef.current) rightWingRef.current.rotation.z = -0.35 - wingFlap;
  });

  return (
    <group ref={beeRef} scale={scale}>
      {/* Plump Golden Bee Body */}
      <mesh scale={[0.88, 0.86, 1.22]} castShadow>
        <dodecahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#f7c42d" flatShading roughness={0.45} />
      </mesh>
      {/* Espresso Stripes */}
      <mesh position={[0, 0, -0.02]} scale={[0.92, 0.9, 0.28]}>
        <dodecahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#2c1f16" flatShading roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, -0.12]} scale={[0.82, 0.8, 0.24]}>
        <dodecahedronGeometry args={[0.165, 0]} />
        <meshStandardMaterial color="#2c1f16" flatShading roughness={0.6} />
      </mesh>
      {/* Tiny Stinger Tip */}
      <mesh position={[0, -0.01, -0.22]} rotation={[-Math.PI / 2, 0, 0]}>
        <coneGeometry args={[0.04, 0.1, 5]} />
        <meshStandardMaterial color="#2c1f16" flatShading />
      </mesh>
      {/* Cute Eyes */}
      {[-0.075, 0.075].map((x, idx) => (
        <group key={idx} position={[x, 0.03, 0.16]}>
          <mesh>
            <icosahedronGeometry args={[0.035, 1]} />
            <meshStandardMaterial color="#181311" roughness={0.1} />
          </mesh>
          <mesh position={[0.01, 0.012, 0.025]}>
            <sphereGeometry args={[0.012, 5, 5]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}
      {/* Rosy Bee Cheeks */}
      {[-0.1, 0.1].map((x, idx) => (
        <mesh key={idx} position={[x, -0.02, 0.13]}>
          <dodecahedronGeometry args={[0.028, 0]} />
          <meshStandardMaterial color="#f28c8c" flatShading />
        </mesh>
      ))}
      {/* Translucent Fluttering Wings */}
      <mesh ref={leftWingRef} position={[-0.12, 0.15, 0.02]} scale={[1.25, 0.14, 0.82]}>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color="#eef9ff" transparent opacity={0.78} roughness={0.15} />
      </mesh>
      <mesh ref={rightWingRef} position={[0.12, 0.15, 0.02]} scale={[1.25, 0.14, 0.82]}>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color="#eef9ff" transparent opacity={0.78} roughness={0.15} />
      </mesh>
    </group>
  );
}

function WildflowerCluster({
  position,
  petalColor,
  centerColor = '#f7c948',
  height = 0.55,
  scale = 1,
}: {
  position: [number, number, number];
  petalColor: string;
  centerColor?: string;
  height?: number;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.04, height, 5]} />
        <meshStandardMaterial color="#4e9445" flatShading />
      </mesh>
      <mesh position={[0.07, height * 0.45, 0]} rotation={[0, 0, -0.6]} scale={[1.2, 0.3, 0.6]}>
        <dodecahedronGeometry args={[0.09, 0]} />
        <meshStandardMaterial color="#67b355" flatShading />
      </mesh>
      <group position={[0, height, 0]}>
        <mesh>
          <dodecahedronGeometry args={[0.11, 0]} />
          <meshStandardMaterial color={centerColor} flatShading roughness={0.6} />
        </mesh>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const ang = (i / 6) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(ang) * 0.15, 0, Math.sin(ang) * 0.15]}
              scale={[1.1, 0.45, 0.85]}
            >
              <dodecahedronGeometry args={[0.085, 0]} />
              <meshStandardMaterial color={petalColor} flatShading roughness={0.55} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

/**
 * Il Prato delle Api — Flowering meadow, hanging golden beehive, wooden apiary, and 6 animated bees.
 */
export function BeesHabitat({ greetTick, onSelect }: HabitatProps) {
  const greetTimeRef = useRef(-10);
  const lastTickRef = useRef(greetTick);
  const hiveRef = useRef<THREE.Group>(null);

  const bees = useMemo(
    () => [
      { center: [0.0, 0, 0.0] as [number, number, number], rx: 1.05, rz: 0.9, h: 1.45, s: 1.35, p: 0.0, sc: 1.05 },
      { center: [0.35, 0, 0.45] as [number, number, number], rx: 0.85, rz: 0.78, h: 1.15, s: 1.55, p: 1.3, sc: 0.92 },
      { center: [-0.4, 0, 0.5] as [number, number, number], rx: 0.9, rz: 0.82, h: 1.05, s: 1.42, p: 2.5, sc: 0.95 },
      { center: [0.1, 0, -0.35] as [number, number, number], rx: 0.72, rz: 0.95, h: 1.62, s: 1.28, p: 3.8, sc: 0.88 },
      { center: [0.65, 0, -0.15] as [number, number, number], rx: 0.82, rz: 0.68, h: 1.25, s: 1.62, p: 4.9, sc: 0.86 },
      { center: [-0.55, 0, -0.1] as [number, number, number], rx: 0.65, rz: 0.75, h: 1.38, s: 1.48, p: 5.7, sc: 0.9 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (greetTick !== lastTickRef.current) {
      lastTickRef.current = greetTick;
      greetTimeRef.current = t;
    }
    if (hiveRef.current) {
      hiveRef.current.rotation.z = Math.sin(t * 1.8) * 0.06;
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group
      position={[5.6, 0.34, 0.7]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Blooming Blossom Tree with Hanging Golden Beehive */}
      <group position={[-0.42, 0, -0.45]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.14, 0.24, 1.7, 6]} />
          <meshStandardMaterial color="#805236" flatShading roughness={0.9} />
        </mesh>
        {/* Extending branch holding the hive */}
        <mesh position={[0.42, 1.5, 0.22]} rotation={[0.25, 0, -1.15]} castShadow>
          <cylinderGeometry args={[0.06, 0.09, 0.95, 5]} />
          <meshStandardMaterial color="#805236" flatShading roughness={0.9} />
        </mesh>
        {/* Blossom Canopy */}
        <mesh position={[-0.1, 2.08, -0.08]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.92, 0]} />
          <meshStandardMaterial color="#7bc05a" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0.45, 1.92, 0.15]} castShadow>
          <dodecahedronGeometry args={[0.58, 0]} />
          <meshStandardMaterial color="#f5b8cc" flatShading roughness={0.8} />
        </mesh>
        <mesh position={[-0.55, 1.85, 0.28]} castShadow>
          <dodecahedronGeometry args={[0.55, 0]} />
          <meshStandardMaterial color="#f7c8d7" flatShading roughness={0.8} />
        </mesh>

        {/* Hanging Golden Tiered Beehive */}
        <group ref={hiveRef} position={[0.72, 1.38, 0.34]}>
          <mesh position={[0, -0.05, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.24, 0.16, 6]} />
            <meshStandardMaterial color="#eab02b" flatShading roughness={0.55} />
          </mesh>
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.27, 0.26, 0.18, 6]} />
            <meshStandardMaterial color="#f4c23d" flatShading roughness={0.52} />
          </mesh>
          <mesh position={[0, -0.35, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.13, 0.18, 6]} />
            <meshStandardMaterial color="#df9e21" flatShading roughness={0.58} />
          </mesh>
          {/* Little dark entrance hole */}
          <mesh position={[0, -0.22, 0.24]}>
            <dodecahedronGeometry args={[0.07, 0]} />
            <meshStandardMaterial color="#3b2612" flatShading />
          </mesh>
        </group>
      </group>

      {/* Charming Miniature Wooden Apiary Box */}
      <group position={[0.92, 0.04, -0.32]} rotation={[0, -0.55, 0]}>
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.54, 0.52, 0.48]} />
          <meshStandardMaterial color="#e8c37c" flatShading roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.58, 0]} rotation={[0, 0, 0]} castShadow>
          <coneGeometry args={[0.46, 0.26, 4]} />
          <meshStandardMaterial color="#c66b47" flatShading roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.22, 0.25]}>
          <boxGeometry args={[0.22, 0.06, 0.05]} />
          <meshStandardMaterial color="#402b19" flatShading />
        </mesh>
      </group>

      {/* Abundant Wildflowers for the Bees */}
      <WildflowerCluster position={[0.15, 0, 0.65]} petalColor="#ffffff" height={0.52} scale={1.15} />
      <WildflowerCluster position={[-0.65, 0, 0.72]} petalColor="#ffd24c" centerColor="#8a4f24" height={0.68} scale={1.2} />
      <WildflowerCluster position={[0.72, 0, 0.52]} petalColor="#c08ef0" centerColor="#f7e074" height={0.58} scale={1.1} />
      <WildflowerCluster position={[-0.22, 0, 1.08]} petalColor="#f89bb4" height={0.46} scale={1.0} />
      <WildflowerCluster position={[0.98, 0, 0.22]} petalColor="#ffffff" height={0.48} scale={0.95} />
      <WildflowerCluster position={[-0.95, 0, 0.28]} petalColor="#b986eb" centerColor="#f5de76" height={0.54} scale={1.05} />
      <WildflowerCluster position={[0.35, 0, 1.1]} petalColor="#ffd24c" centerColor="#7c4720" height={0.6} scale={1.05} />

      {/* 6 Animated Cute Bumblebees */}
      {bees.map((b, idx) => (
        <CuteBee
          key={idx}
          orbitCenter={b.center}
          orbitRadiusX={b.rx}
          orbitRadiusZ={b.rz}
          baseHeight={b.h}
          speed={b.s}
          phase={b.p}
          scale={b.sc}
          greetTimeRef={greetTimeRef}
        />
      ))}
    </group>
  );
}
