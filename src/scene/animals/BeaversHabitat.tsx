import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function CuteBeaver({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  isSwimming = false,
  greetTimeRef,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  isSwimming?: boolean;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Mesh>(null);
  const twigRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const isGreeting = sinceGreet >= 0 && sinceGreet < 1.4;

    if (rootRef.current) {
      if (isSwimming) {
        rootRef.current.position.y = position[1] + Math.sin(t * 2.8) * 0.05;
        rootRef.current.position.x = position[0] + Math.sin(t * 1.1) * 0.24;
        rootRef.current.rotation.y = rotation[1] + Math.cos(t * 1.1) * 0.28;
      } else {
        const bounce = isGreeting ? Math.abs(Math.sin(sinceGreet * Math.PI * 3)) * 0.2 : 0;
        rootRef.current.position.y = position[1] + bounce;
      }
    }

    if (headRef.current) {
      // Cute nibbling motion
      headRef.current.rotation.x = Math.sin(t * (isSwimming ? 2.4 : 6.2)) * 0.09;
      headRef.current.rotation.y = Math.sin(t * 1.4) * 0.16;
    }

    if (tailRef.current) {
      // Iconic beaver tail slap/wag!
      tailRef.current.rotation.x = isGreeting
        ? -0.2 + Math.sin(sinceGreet * 20) * 0.45
        : -0.25 + Math.sin(t * 3.1) * 0.12;
    }

    if (twigRef.current) {
      twigRef.current.rotation.z = Math.sin(t * 6.2) * 0.12;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Plump Beaver Body */}
      <mesh position={[0, 0.34, 0]} scale={[1.02, 0.96, 1.15]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.36, 0]} />
        <meshStandardMaterial color="#875130" flatShading roughness={0.86} />
      </mesh>
      {/* Cream Belly */}
      <mesh position={[0, 0.31, 0.24]} scale={[0.72, 0.72, 0.45]}>
        <dodecahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial color="#c99d74" flatShading roughness={0.88} />
      </mesh>

      {/* Iconic Flat Paddle Tail */}
      <mesh
        ref={tailRef}
        position={[0, 0.14, -0.52]}
        rotation={[-0.25, 0, 0]}
        scale={[0.92, 0.16, 1.75]}
        castShadow
      >
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#4a382e" flatShading roughness={0.75} />
      </mesh>

      {/* Little Paws */}
      {[-0.2, 0.2].map((x, idx) => (
        <mesh key={idx} position={[x, 0.36, 0.32]} scale={[0.6, 0.65, 0.8]} castShadow>
          <dodecahedronGeometry args={[0.12, 0]} />
          <meshStandardMaterial color="#5c3924" flatShading roughness={0.88} />
        </mesh>
      ))}
      {!isSwimming &&
        [-0.22, 0.22].map((x, idx) => (
          <mesh key={idx} position={[x, 0.08, 0.18]} scale={[0.85, 0.45, 1.1]} castShadow>
            <dodecahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial color="#4d3121" flatShading roughness={0.88} />
          </mesh>
        ))}

      {/* Nibbled Twig held in front paws */}
      {!isSwimming && (
        <mesh ref={twigRef} position={[0, 0.42, 0.46]} rotation={[0.1, 0.15, Math.PI / 2 - 0.12]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 0.64, 6]} />
          <meshStandardMaterial color="#c5945c" flatShading roughness={0.86} />
        </mesh>
      )}

      {/* Cute Beaver Head */}
      <group ref={headRef} position={[0, 0.72, 0.14]}>
        <mesh scale={[1.05, 0.92, 1.0]} castShadow>
          <dodecahedronGeometry args={[0.29, 0]} />
          <meshStandardMaterial color="#965b36" flatShading roughness={0.85} />
        </mesh>

        {/* Tiny Rounded Ears */}
        {[-0.23, 0.23].map((x, idx) => (
          <mesh key={idx} position={[x, 0.2, -0.05]} castShadow>
            <dodecahedronGeometry args={[0.085, 0]} />
            <meshStandardMaterial color="#6b3e24" flatShading roughness={0.9} />
          </mesh>
        ))}

        {/* Chubby Cheeks */}
        {[-0.14, 0.14].map((x, idx) => (
          <mesh key={idx} position={[x, -0.05, 0.24]} scale={[1.0, 0.82, 0.75]}>
            <dodecahedronGeometry args={[0.11, 0]} />
            <meshStandardMaterial color="#cfa57e" flatShading roughness={0.85} />
          </mesh>
        ))}

        {/* Cute White Buck Teeth! */}
        <mesh position={[-0.036, -0.14, 0.29]}>
          <boxGeometry args={[0.055, 0.1, 0.04]} />
          <meshStandardMaterial color="#fff9eb" roughness={0.35} />
        </mesh>
        <mesh position={[0.036, -0.14, 0.29]}>
          <boxGeometry args={[0.055, 0.1, 0.04]} />
          <meshStandardMaterial color="#fff9eb" roughness={0.35} />
        </mesh>

        {/* Cute Button Nose */}
        <mesh position={[0, 0.02, 0.31]} scale={[1.15, 0.85, 0.7]}>
          <dodecahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color="#2a1f1c" roughness={0.25} />
        </mesh>

        {/* Glossy Eyes */}
        {[-0.13, 0.13].map((x, idx) => (
          <group key={idx} position={[x, 0.08, 0.23]}>
            <mesh>
              <icosahedronGeometry args={[0.052, 1]} />
              <meshStandardMaterial color="#1a1514" roughness={0.12} />
            </mesh>
            <mesh position={[0.016, 0.018, 0.04]}>
              <sphereGeometry args={[0.018, 6, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

/**
 * La Diga dei Castori — Stacked log dam, beaver lodge, chewed stump, and 2 playful beavers.
 */
export function BeaversHabitat({ greetTick, onSelect }: HabitatProps) {
  const greetTimeRef = useRef(-10);
  const lastTickRef = useRef(greetTick);
  const rippleRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (greetTick !== lastTickRef.current) {
      lastTickRef.current = greetTick;
      greetTimeRef.current = t;
    }
    if (rippleRef.current) {
      const phase = (t * 0.75) % 1;
      const scale = 0.65 + phase * 1.1;
      rippleRef.current.scale.set(scale, scale, 1);
      const mat = rippleRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.55;
    }
  });

  const handleClick = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <group
      position={[-3.0, -0.04, 1.35]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Interlocking Wooden Beaver Dam across the stream */}
      <group rotation={[0, 0.35, 0]}>
        {[
          [0, 0.06, 0, 2.35, 0.14, 0.08],
          [0.08, 0.22, 0.14, 2.15, 0.13, -0.1],
          [-0.06, 0.24, -0.15, 2.1, 0.12, 0.12],
          [0.12, 0.38, 0.02, 1.85, 0.11, -0.05],
          [-0.45, 0.28, 0.28, 1.15, 0.09, 0.42],
          [0.52, 0.3, -0.25, 1.25, 0.09, -0.38],
        ].map(([x, y, z, len, r, rotY], idx) => (
          <mesh
            key={idx}
            position={[x, y, z]}
            rotation={[0, rotY, Math.PI / 2]}
            castShadow
            receiveShadow
          >
            <cylinderGeometry args={[r, r * 1.12, len, 6]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#8c5a37' : '#73472b'}
              flatShading
              roughness={0.9}
            />
          </mesh>
        ))}
      </group>

      {/* Cozy Beaver Lodge Dome on the West Bank */}
      <group position={[-1.35, 0.22, -0.55]}>
        <mesh scale={[1.15, 0.78, 1.05]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial color="#7a4e30" flatShading roughness={0.92} />
        </mesh>
        {/* Decorative twigs poking from lodge */}
        {[0, 1.1, 2.3, 3.6, 4.9].map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 0.55, 0.22 + (idx % 2) * 0.18, Math.sin(ang) * 0.55]}
            rotation={[0.5, ang, 0.8]}
            castShadow
          >
            <cylinderGeometry args={[0.04, 0.05, 0.65, 5]} />
            <meshStandardMaterial color="#9c6a42" flatShading roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Freshly Chewed Tree Stump on Bank */}
      <group position={[-1.35, 0.18, 0.95]}>
        <mesh position={[0, 0.18, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.14, 0.28, 0.38, 7]} />
          <meshStandardMaterial color="#784b2c" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.39, 0]}>
          <coneGeometry args={[0.14, 0.14, 7]} />
          <meshStandardMaterial color="#e3c397" flatShading roughness={0.85} />
        </mesh>
      </group>

      {/* Builder Beaver perched on the dam nibbling a branch */}
      <CuteBeaver
        position={[-0.2, 0.42, 0.05]}
        rotation={[0, -0.65, 0]}
        scale={0.96}
        greetTimeRef={greetTimeRef}
      />

      {/* Swimming Beaver paddling beside the dam */}
      <CuteBeaver
        position={[0.82, -0.14, 0.82]}
        rotation={[0, -1.05, 0]}
        scale={0.82}
        isSwimming
        greetTimeRef={greetTimeRef}
      />

      {/* Animated Water Ripple Ring around Swimming Beaver */}
      <mesh ref={rippleRef} position={[0.82, -0.07, 0.82]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.32, 0.4, 16]} />
        <meshBasicMaterial color="#e4fcfc" transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
