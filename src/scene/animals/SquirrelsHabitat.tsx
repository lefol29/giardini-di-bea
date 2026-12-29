import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function CuteAcorn({
  position,
  rotation = [0, 0, 0],
  scale = 1,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 0.08, 0]} castShadow>
        <dodecahedronGeometry args={[0.11, 0]} />
        <meshStandardMaterial color="#b36d37" flatShading roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.16, 0]} castShadow>
        <cylinderGeometry args={[0.125, 0.115, 0.08, 7]} />
        <meshStandardMaterial color="#5e3a20" flatShading roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.23, 0]}>
        <cylinderGeometry args={[0.02, 0.025, 0.08, 5]} />
        <meshStandardMaterial color="#4a2e1a" flatShading />
      </mesh>
    </group>
  );
}

function CuteSquirrel({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  isHopper = false,
  greetTimeRef,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  isHopper?: boolean;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const isGreeting = sinceGreet >= 0 && sinceGreet < 1.3;

    if (rootRef.current) {
      if (isHopper) {
        const hopPhase = (t * 1.45) % 1;
        const hopY = Math.sin(hopPhase * Math.PI) * 0.22;
        const travel = Math.sin(t * 0.9) * 0.42;
        rootRef.current.position.set(position[0] + travel, position[1] + hopY, position[2]);
        rootRef.current.rotation.y = rotation[1] + (Math.cos(t * 0.9) > 0 ? 0.35 : -0.35);
      } else {
        const greetJump = isGreeting ? Math.abs(Math.sin(sinceGreet * Math.PI * 4)) * 0.26 : 0;
        rootRef.current.position.y = position[1] + greetJump;
      }
    }

    if (tailRef.current) {
      // Lively fluffy tail twitch!
      tailRef.current.rotation.x = Math.sin(t * (isGreeting ? 14 : 4.2)) * 0.18;
    }

    if (headRef.current) {
      headRef.current.rotation.x = Math.sin(t * 7.5) * 0.08;
      headRef.current.rotation.y = Math.sin(t * 1.8) * 0.22;
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Upright Perky Body */}
      <mesh position={[0, 0.3, 0]} scale={[0.85, 1.08, 0.85]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.26, 0]} />
        <meshStandardMaterial color="#cf6229" flatShading roughness={0.82} />
      </mesh>
      {/* Cream Belly */}
      <mesh position={[0, 0.28, 0.16]} scale={[0.62, 0.82, 0.42]}>
        <dodecahedronGeometry args={[0.2, 0]} />
        <meshStandardMaterial color="#f5e1c3" flatShading roughness={0.85} />
      </mesh>

      {/* Big Fluffy Curved S-Tail */}
      <group ref={tailRef} position={[0, 0.24, -0.22]}>
        <mesh position={[0, 0.14, -0.1]} rotation={[-0.45, 0, 0]} scale={[0.85, 1.15, 0.85]} castShadow>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#d96b2c" flatShading roughness={0.84} />
        </mesh>
        <mesh position={[0, 0.42, -0.18]} rotation={[0.1, 0, 0]} scale={[0.98, 1.25, 0.92]} castShadow>
          <dodecahedronGeometry args={[0.23, 0]} />
          <meshStandardMaterial color="#e07434" flatShading roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.68, -0.06]} rotation={[0.55, 0, 0]} scale={[0.88, 1.05, 0.88]} castShadow>
          <dodecahedronGeometry args={[0.19, 0]} />
          <meshStandardMaterial color="#eb8846" flatShading roughness={0.8} />
        </mesh>
      </group>

      {/* Tiny Paws holding an Acorn */}
      {[-0.12, 0.12].map((x, idx) => (
        <mesh key={idx} position={[x, 0.34, 0.22]} scale={[0.55, 0.55, 0.8]}>
          <dodecahedronGeometry args={[0.08, 0]} />
          <meshStandardMaterial color="#b34d1d" flatShading />
        </mesh>
      ))}
      {!isHopper && <CuteAcorn position={[0, 0.26, 0.3]} scale={0.78} rotation={[0.3, 0, 0.2]} />}

      {/* Head with Perky Tufted Ears */}
      <group ref={headRef} position={[0, 0.64, 0.1]}>
        <mesh scale={[0.96, 0.92, 1.05]} castShadow>
          <dodecahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#d6682b" flatShading roughness={0.82} />
        </mesh>
        {/* Pointed Tufted Ears */}
        {[-0.13, 0.13].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 0.22, -0.04]}
            rotation={[0, 0, idx === 0 ? 0.22 : -0.22]}
            castShadow
          >
            <coneGeometry args={[0.068, 0.17, 5]} />
            <meshStandardMaterial color="#c25620" flatShading roughness={0.84} />
          </mesh>
        ))}
        {/* Cute Nose */}
        <mesh position={[0, -0.01, 0.23]}>
          <dodecahedronGeometry args={[0.045, 0]} />
          <meshStandardMaterial color="#2a1d19" roughness={0.2} />
        </mesh>
        {/* Big Shiny Squirrel Eyes */}
        {[-0.1, 0.1].map((x, idx) => (
          <group key={idx} position={[x, 0.05, 0.17]}>
            <mesh>
              <icosahedronGeometry args={[0.048, 1]} />
              <meshStandardMaterial color="#181210" roughness={0.1} />
            </mesh>
            <mesh position={[0.015, 0.016, 0.036]}>
              <sphereGeometry args={[0.016, 5, 5]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}
        {/* Rosy Cheeks */}
        {[-0.14, 0.14].map((x, idx) => (
          <mesh key={idx} position={[x, -0.04, 0.15]}>
            <dodecahedronGeometry args={[0.04, 0]} />
            <meshStandardMaterial color="#f29580" flatShading />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * La Quercia degli Scoiattoli — Grand Oak tree, mossy fallen log, oversized acorns, and 2 lively squirrels.
 */
export function SquirrelsHabitat({ greetTick, onSelect }: HabitatProps) {
  const greetTimeRef = useRef(-10);
  const lastTickRef = useRef(greetTick);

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
      position={[4.45, 0.56, -3.2]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Grand Hero Oak Tree */}
      <group position={[-0.35, 0, -0.55]}>
        <mesh position={[0, 1.05, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.28, 0.46, 2.15, 7]} />
          <meshStandardMaterial color="#75492e" flatShading roughness={0.92} />
        </mesh>
        {/* Cozy Tree Hollow */}
        <mesh position={[0.2, 1.15, 0.28]} rotation={[0.1, 0.5, 0]}>
          <dodecahedronGeometry args={[0.18, 0]} />
          <meshStandardMaterial color="#362015" flatShading />
        </mesh>
        {/* Rich Layered Oak Canopy */}
        <mesh position={[0, 2.55, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1.38, 0]} />
          <meshStandardMaterial color="#589c46" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0.85, 2.25, 0.45]} castShadow>
          <dodecahedronGeometry args={[0.88, 0]} />
          <meshStandardMaterial color="#73b652" flatShading roughness={0.84} />
        </mesh>
        <mesh position={[-0.82, 2.35, 0.35]} castShadow>
          <dodecahedronGeometry args={[0.9, 0]} />
          <meshStandardMaterial color="#67a94c" flatShading roughness={0.85} />
        </mesh>
        <mesh position={[0.1, 3.22, -0.25]} castShadow>
          <dodecahedronGeometry args={[0.82, 0]} />
          <meshStandardMaterial color="#87c55c" flatShading roughness={0.82} />
        </mesh>
      </group>

      {/* Mossy Stump where Hero Squirrel Munches Acorn */}
      <group position={[0.45, 0, 0.42]}>
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.32, 0.38, 0.52, 7]} />
          <meshStandardMaterial color="#7b4e31" flatShading roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.53, 0]}>
          <cylinderGeometry args={[0.29, 0.29, 0.03, 7]} />
          <meshStandardMaterial color="#d8b688" flatShading roughness={0.85} />
        </mesh>
      </group>

      {/* Fallen Mossy Log for Hopping Squirrel */}
      <group position={[-0.45, 0.22, 0.82]} rotation={[0, 0.22, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
          <cylinderGeometry args={[0.22, 0.26, 1.85, 7]} />
          <meshStandardMaterial color="#6e452b" flatShading roughness={0.92} />
        </mesh>
        <mesh position={[0.2, 0.2, 0.04]} scale={[1.2, 0.4, 0.8]}>
          <dodecahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial color="#6bb354" flatShading roughness={0.88} />
        </mesh>
      </group>

      {/* Acorn Stash on the Ground */}
      <CuteAcorn position={[0.88, 0.04, 0.72]} rotation={[0.4, 0.3, 0.6]} scale={1.1} />
      <CuteAcorn position={[1.08, 0.04, 0.56]} rotation={[-0.3, 0.8, 0.5]} scale={0.95} />
      <CuteAcorn position={[0.92, 0.04, 0.42]} rotation={[0.2, -0.4, 0.3]} scale={0.9} />

      {/* Squirrel #1 perched on stump munching acorn */}
      <CuteSquirrel
        position={[0.45, 0.52, 0.42]}
        rotation={[0, 0.55, 0]}
        scale={0.98}
        greetTimeRef={greetTimeRef}
      />

      {/* Squirrel #2 playfully hopping along the mossy log */}
      <CuteSquirrel
        position={[-0.45, 0.42, 0.82]}
        rotation={[0, 0.95, 0]}
        scale={0.84}
        isHopper
        greetTimeRef={greetTimeRef}
      />
    </group>
  );
}
