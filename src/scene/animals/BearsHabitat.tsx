import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function CuteBear({
  position,
  rotation = [0, 0, 0],
  scale = 1,
  furColor = '#7d5034',
  snoutColor = '#d6b08a',
  isCub = false,
  greetTimeRef,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  furColor?: string;
  snoutColor?: string;
  isCub?: boolean;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const pawRightRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const isGreeting = sinceGreet >= 0 && sinceGreet < 1.5;

    if (rootRef.current) {
      const breathe = Math.sin(t * (isCub ? 3.2 : 1.9)) * 0.025;
      const bounce = isGreeting ? Math.abs(Math.sin(sinceGreet * Math.PI * 3)) * (isCub ? 0.24 : 0.14) : 0;
      rootRef.current.position.y = position[1] + bounce;
      rootRef.current.scale.set(
        scale * (1 + breathe * 0.5),
        scale * (1 - breathe * 0.4),
        scale * (1 + breathe * 0.5),
      );
    }

    if (headRef.current) {
      headRef.current.rotation.y = Math.sin(t * (isCub ? 1.7 : 0.9) + (isCub ? 1 : 0)) * 0.24;
      headRef.current.rotation.z = Math.cos(t * 1.1) * 0.07;
    }

    if (pawRightRef.current) {
      if (isGreeting) {
        pawRightRef.current.rotation.z = -1.1 + Math.sin(sinceGreet * 16) * 0.35;
      } else {
        pawRightRef.current.rotation.z = -0.18 + Math.sin(t * 1.4) * 0.06;
      }
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      {/* Chubby Sitting Body */}
      <mesh position={[0, 0.52, 0]} scale={[1.05, 1.12, 0.95]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.56, 0]} />
        <meshStandardMaterial color={furColor} flatShading roughness={0.88} />
      </mesh>
      {/* Lighter Soft Belly Patch */}
      <mesh position={[0, 0.48, 0.38]} scale={[0.72, 0.82, 0.42]} castShadow>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#b2835e" flatShading roughness={0.9} />
      </mesh>

      {/* Cute Round Tail */}
      <mesh position={[0, 0.28, -0.5]} castShadow>
        <dodecahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial color={furColor} flatShading roughness={0.9} />
      </mesh>

      {/* Hind Legs / Paws */}
      {[-0.34, 0.34].map((x, idx) => (
        <group key={idx} position={[x, 0.2, 0.32]}>
          <mesh rotation={[0.2, 0, idx === 0 ? 0.25 : -0.25]} scale={[0.85, 0.7, 1.1]} castShadow>
            <dodecahedronGeometry args={[0.24, 0]} />
            <meshStandardMaterial color={furColor} flatShading roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.02, 0.19]} scale={[0.62, 0.55, 0.25]}>
            <dodecahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial color={snoutColor} flatShading roughness={0.85} />
          </mesh>
        </group>
      ))}

      {/* Front Left Paw */}
      <mesh position={[-0.46, 0.62, 0.22]} rotation={[0.35, 0, 0.24]} scale={[0.65, 1.05, 0.65]} castShadow>
        <dodecahedronGeometry args={[0.23, 0]} />
        <meshStandardMaterial color={furColor} flatShading roughness={0.88} />
      </mesh>

      {/* Front Right Paw (waves when greeted!) */}
      <group ref={pawRightRef} position={[0.46, 0.68, 0.2]}>
        <mesh position={[0.04, -0.08, 0.05]} rotation={[0.3, 0, -0.2]} scale={[0.65, 1.05, 0.65]} castShadow>
          <dodecahedronGeometry args={[0.23, 0]} />
          <meshStandardMaterial color={furColor} flatShading roughness={0.88} />
        </mesh>
      </group>

      {/* Head */}
      <group ref={headRef} position={[0, 1.16, 0.08]}>
        <mesh scale={[1.06, 0.96, 1.0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.43, 0]} />
          <meshStandardMaterial color={furColor} flatShading roughness={0.86} />
        </mesh>

        {/* Rounded Bear Ears */}
        {[-0.31, 0.31].map((x, idx) => (
          <group key={idx} position={[x, 0.32, -0.04]}>
            <mesh castShadow>
              <dodecahedronGeometry args={[0.145, 0]} />
              <meshStandardMaterial color={furColor} flatShading roughness={0.88} />
            </mesh>
            <mesh position={[0, 0, 0.08]}>
              <dodecahedronGeometry args={[0.075, 0]} />
              <meshStandardMaterial color={snoutColor} flatShading roughness={0.85} />
            </mesh>
          </group>
        ))}

        {/* Snout */}
        <mesh position={[0, -0.06, 0.34]} scale={[1.0, 0.78, 0.85]} castShadow>
          <dodecahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color={snoutColor} flatShading roughness={0.82} />
        </mesh>

        {/* Glossy Dark Button Nose */}
        <mesh position={[0, 0.01, 0.49]} scale={[1.15, 0.82, 0.75]}>
          <dodecahedronGeometry args={[0.085, 0]} />
          <meshStandardMaterial color="#271d1a" roughness={0.25} />
        </mesh>

        {/* Expressive Glossy Eyes + Catchlights */}
        {[-0.17, 0.17].map((x, idx) => (
          <group key={idx} position={[x, 0.1, 0.34]}>
            <mesh>
              <icosahedronGeometry args={[0.068, 1]} />
              <meshStandardMaterial color="#1d1816" roughness={0.12} metalness={0.1} />
            </mesh>
            <mesh position={[0.022, 0.022, 0.052]}>
              <sphereGeometry args={[0.022, 6, 6]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        ))}

        {/* Rosy Cheeks */}
        {[-0.25, 0.25].map((x, idx) => (
          <mesh key={idx} position={[x, -0.02, 0.3]} scale={[1, 0.65, 0.5]}>
            <dodecahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#e68a7c" flatShading roughness={0.8} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * La Radura degli Orsi — Mama Bear & Cub near berry bushes and cozy cave ridge.
 */
export function BearsHabitat({ greetTick, onSelect }: HabitatProps) {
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
      position={[-2.45, 0.56, -4.45]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Solid mossy clearing mound beneath the bears */}
      <mesh position={[0.45, -0.1, 0.2]} scale={[1.85, 0.34, 1.45]} receiveShadow>
        <dodecahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial color="#5ea152" flatShading roughness={0.9} />
      </mesh>

      {/* Mama Bear */}
      <CuteBear
        position={[0.05, 0.04, 0.0]}
        rotation={[0, 0.52, 0]}
        scale={1.08}
        furColor="#7d4f32"
        snoutColor="#dab38b"
        greetTimeRef={greetTimeRef}
      />

      {/* Adorable Bear Cub */}
      <CuteBear
        position={[1.15, 0.02, 0.52]}
        rotation={[0, 0.18, 0]}
        scale={0.62}
        furColor="#94603e"
        snoutColor="#e5c39c"
        isCub
        greetTimeRef={greetTimeRef}
      />

      {/* Wild Berry Bushes next to the Bears */}
      {[
        [-1.08, 0.02, 0.55, 0.72],
        [1.75, 0.0, -0.35, 0.65],
      ].map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
            <dodecahedronGeometry args={[0.62, 0]} />
            <meshStandardMaterial color="#4a8a44" flatShading roughness={0.88} />
          </mesh>
          <mesh position={[0.35, 0.25, 0.2]} castShadow>
            <dodecahedronGeometry args={[0.42, 0]} />
            <meshStandardMaterial color="#5ea14f" flatShading roughness={0.86} />
          </mesh>
          {/* Bright Sweet Berries */}
          {[
            [0.24, 0.56, 0.44],
            [-0.18, 0.48, 0.5],
            [0.44, 0.36, 0.45],
            [0.08, 0.72, 0.32],
            [-0.36, 0.38, 0.35],
          ].map(([bx, by, bz], bIdx) => (
            <mesh key={bIdx} position={[bx, by, bz]}>
              <dodecahedronGeometry args={[0.085, 0]} />
              <meshStandardMaterial color="#e04856" flatShading roughness={0.45} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Cute Honey Pot prop cleanly placed in front of Mama Bear */}
      <group position={[0.56, 0.05, 0.96]} rotation={[0, 0.3, 0.05]}>
        <mesh position={[0, 0.18, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.2, 0.34, 7]} />
          <meshStandardMaterial color="#d98c3a" flatShading roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.35, 0]}>
          <cylinderGeometry args={[0.19, 0.17, 0.08, 7]} />
          <meshStandardMaterial color="#f5bd2e" flatShading roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}
