import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function CuteFish({
  bodyColor,
  finColor,
  radiusX,
  radiusZ,
  depth,
  speed,
  phase,
  scale = 1,
  isJumper = false,
  greetTimeRef,
}: {
  bodyColor: string;
  finColor: string;
  radiusX: number;
  radiusZ: number;
  depth: number;
  speed: number;
  phase: number;
  scale?: number;
  isJumper?: boolean;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const fishRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const isGreeting = sinceGreet >= 0 && sinceGreet < 1.3;

    const a = t * speed + phase;
    const x = Math.cos(a) * radiusX;
    const z = Math.sin(a) * radiusZ;

    let y = depth + Math.sin(t * 2.5 + phase) * 0.04;
    let pitch = 0;

    // Periodic playful leap above the water surface!
    if (isJumper || isGreeting) {
      const jumpCycle = isGreeting ? sinceGreet / 1.15 : (t * 0.35 + phase) % 1;
      if (jumpCycle < 0.28) {
        const u = jumpCycle / 0.28; // 0 -> 1
        y = depth + Math.sin(u * Math.PI) * 0.88;
        pitch = -Math.cos(u * Math.PI) * 0.72;
      }
    }

    const nextA = a + 0.06;
    const nx = Math.cos(nextA) * radiusX;
    const nz = Math.sin(nextA) * radiusZ;

    if (fishRef.current) {
      fishRef.current.position.set(x, y, z);
      fishRef.current.rotation.y = Math.atan2(nx - x, nz - z);
      fishRef.current.rotation.x = pitch;
    }

    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * 14 + phase) * 0.42;
    }
  });

  return (
    <group ref={fishRef} scale={scale}>
      {/* Stylized Diamond Low-Poly Fish Body */}
      <mesh scale={[0.55, 0.76, 1.38]} castShadow>
        <octahedronGeometry args={[0.22, 0]} />
        <meshStandardMaterial color={bodyColor} flatShading roughness={0.32} metalness={0.08} />
      </mesh>
      {/* Cute Dorsal Fin */}
      <mesh position={[0, 0.16, -0.02]} rotation={[-0.35, 0, 0]} scale={[0.16, 0.65, 0.85]}>
        <octahedronGeometry args={[0.14, 0]} />
        <meshStandardMaterial color={finColor} flatShading roughness={0.4} />
      </mesh>
      {/* Pectoral Side Fins */}
      {[-0.12, 0.12].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, -0.03, 0.04]}
          rotation={[0, idx === 0 ? 0.45 : -0.45, idx === 0 ? 0.4 : -0.4]}
          scale={[0.6, 0.14, 0.45]}
        >
          <octahedronGeometry args={[0.13, 0]} />
          <meshStandardMaterial color={finColor} flatShading roughness={0.4} />
        </mesh>
      ))}
      {/* Swishing Forked Tail Fin */}
      <mesh ref={tailRef} position={[0, 0, -0.34]} rotation={[Math.PI / 2, 0, 0]} scale={[0.2, 1, 1.15]}>
        <coneGeometry args={[0.16, 0.24, 4]} />
        <meshStandardMaterial color={finColor} flatShading roughness={0.38} />
      </mesh>
      {/* Cute Glossy Fish Eyes */}
      {[-0.085, 0.085].map((x, idx) => (
        <mesh key={idx} position={[x, 0.035, 0.17]}>
          <icosahedronGeometry args={[0.032, 1]} />
          <meshStandardMaterial color="#161414" roughness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Il Torrente dei Pesci — Crystal pond floor pebbles, aquatic plants, and swimming/leaping low-poly koi & trout.
 */
export function FishHabitat({ greetTick, onSelect }: HabitatProps) {
  const greetTimeRef = useRef(-10);
  const lastTickRef = useRef(greetTick);

  const school = useMemo(
    () => [
      { body: '#ff8a3d', fin: '#ffd166', rx: 1.15, rz: 0.95, d: -0.26, s: 0.85, p: 0.0, sc: 1.1, jumper: true },
      { body: '#f45d48', fin: '#ffe5b4', rx: 0.92, rz: 1.25, d: -0.32, s: -0.78, p: 1.4, sc: 0.95, jumper: false },
      { body: '#ffbe3d', fin: '#fff3c4', rx: 1.38, rz: 0.82, d: -0.29, s: 0.72, p: 2.7, sc: 1.0, jumper: false },
      { body: '#49b6c7', fin: '#a3eef2', rx: 0.72, rz: 0.88, d: -0.34, s: -0.92, p: 4.1, sc: 0.88, jumper: false },
      { body: '#ff7b54', fin: '#ffcf70', rx: 1.22, rz: 1.18, d: -0.27, s: 0.68, p: 5.2, sc: 0.92, jumper: false },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (greetTick !== lastTickRef.current) {
      lastTickRef.current = greetTick;
      greetTimeRef.current = clock.getElapsedTime();
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group
      position={[0.75, 0.0, 1.45]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Invisible click surface over fish pond area for easy tapping */}
      <mesh position={[0, -0.08, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <circleGeometry args={[1.8, 12]} />
        <meshBasicMaterial />
      </mesh>

      {/* Smooth Colorful Underwater Pebbles */}
      {[
        [-0.75, -0.58, 0.45, 0.28, '#9aa8a4'],
        [0.45, -0.6, -0.52, 0.32, '#b8a992'],
        [0.95, -0.58, 0.38, 0.24, '#8b9995'],
        [-0.25, -0.62, -0.82, 0.3, '#c4b8a1'],
        [0.12, -0.6, 0.85, 0.26, '#96a5a1'],
      ].map(([x, y, z, s, c], idx) => (
        <mesh
          key={idx}
          position={[x as number, y as number, z as number]}
          scale={[(s as number) * 1.3, (s as number) * 0.55, s as number]}
        >
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={c as string} flatShading roughness={0.85} />
        </mesh>
      ))}

      {/* Cute Underwater Seaweed Tuft */}
      {[
        [-0.95, -0.42, -0.25],
        [0.85, -0.42, -0.65],
      ].map(([x, y, z], idx) => (
        <group key={idx} position={[x, y, z]}>
          <mesh position={[0, 0.16, 0]} rotation={[0.15, 0, 0.1]}>
            <coneGeometry args={[0.07, 0.38, 5]} />
            <meshStandardMaterial color="#3c946b" flatShading />
          </mesh>
          <mesh position={[0.09, 0.12, 0.05]} rotation={[-0.1, 0, -0.2]}>
            <coneGeometry args={[0.06, 0.3, 5]} />
            <meshStandardMaterial color="#4db07d" flatShading />
          </mesh>
        </group>
      ))}

      {/* School of Stylized Koi & Trout */}
      {school.map((f, idx) => (
        <CuteFish
          key={idx}
          bodyColor={f.body}
          finColor={f.fin}
          radiusX={f.rx}
          radiusZ={f.rz}
          depth={f.d}
          speed={f.s}
          phase={f.p}
          scale={f.sc}
          isJumper={f.jumper}
          greetTimeRef={greetTimeRef}
        />
      ))}
    </group>
  );
}
