import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HabitatProps {
  selected: boolean;
  greetTick: number;
  onSelect: () => void;
}

function LilyPad({
  position,
  scale = 1,
  rotation = 0,
  withLotus = false,
}: {
  position: [number, number, number];
  scale?: number;
  rotation?: number;
  withLotus?: boolean;
}) {
  const padRef = useRef<THREE.Group>(null);
  const phase = position[0] * 1.4 + position[2];

  useFrame(({ clock }) => {
    if (padRef.current) {
      const t = clock.getElapsedTime();
      padRef.current.position.y = position[1] + Math.sin(t * 1.8 + phase) * 0.018;
    }
  });

  return (
    <group ref={padRef} position={position} rotation={[0, rotation, 0]} scale={scale}>
      {/* Notched Circular Lily Pad */}
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[0.56, 0.56, 0.055, 11, 1, false, 0.35, Math.PI * 2 - 0.55]} />
        <meshStandardMaterial color="#4ca155" flatShading roughness={0.78} />
      </mesh>
      {/* Cute Pink Lotus Blossom on Outer Rim */}
      {withLotus && (
        <group position={[0.35, 0.06, -0.22]}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const ang = (i / 6) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(ang) * 0.12, 0.06, Math.sin(ang) * 0.12]}
                rotation={[0.55 * Math.sin(ang), 0, -0.55 * Math.cos(ang)]}
                scale={[0.8, 1.35, 0.6]}
              >
                <octahedronGeometry args={[0.085, 0]} />
                <meshStandardMaterial color="#f79bb8" flatShading roughness={0.5} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.08, 0]}>
            <dodecahedronGeometry args={[0.075, 0]} />
            <meshStandardMaterial color="#ffd95a" flatShading roughness={0.5} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function CuteFrog({
  position,
  hopTarget,
  rotation = [0, 0, 0],
  scale = 1,
  color = '#5bc44d',
  greetTimeRef,
}: {
  position: [number, number, number];
  hopTarget?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  color?: string;
  greetTimeRef: React.MutableRefObject<number>;
}) {
  const frogRef = useRef<THREE.Group>(null);
  const throatRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const sinceGreet = t - greetTimeRef.current;
    const isGreeting = sinceGreet >= 0 && sinceGreet < 1.25;

    if (frogRef.current) {
      if (hopTarget) {
        // Cheerful periodic hop between two lily pads!
        const cycle = (t * 0.42) % 2; // 0..1 forward, 1..2 back
        const forward = cycle < 1;
        const local = forward ? cycle : cycle - 1;
        // Rest 65% of time on pad, hop 35% of time
        const moveT = local < 0.65 ? 0 : (local - 0.65) / 0.35;
        const from = forward ? position : hopTarget;
        const to = forward ? hopTarget : position;

        const x = THREE.MathUtils.lerp(from[0], to[0], moveT);
        const z = THREE.MathUtils.lerp(from[2], to[2], moveT);
        const arcY = Math.sin(moveT * Math.PI) * 0.52;
        frogRef.current.position.set(x, from[1] + arcY, z);
        frogRef.current.rotation.y = Math.atan2(to[0] - from[0], to[2] - from[2]);
      } else {
        const greetHop = isGreeting ? Math.abs(Math.sin(sinceGreet * Math.PI * 3)) * 0.32 : 0;
        frogRef.current.position.y = position[1] + greetHop;
      }
    }

    if (throatRef.current) {
      // Cute ribbit throat sac inflation!
      const puff = 1 + Math.max(0, Math.sin(t * (isGreeting ? 12 : 3.2))) * 0.38;
      throatRef.current.scale.set(puff, puff * 0.85, puff);
    }
  });

  return (
    <group ref={frogRef} position={position} rotation={rotation} scale={scale}>
      {/* Plump Squat Frog Body */}
      <mesh position={[0, 0.16, 0]} scale={[1.15, 0.82, 1.05]} castShadow>
        <dodecahedronGeometry args={[0.24, 0]} />
        <meshStandardMaterial color={color} flatShading roughness={0.55} />
      </mesh>
      {/* Cream Belly & Ribbit Throat Sac */}
      <mesh ref={throatRef} position={[0, 0.11, 0.18]}>
        <dodecahedronGeometry args={[0.13, 0]} />
        <meshStandardMaterial color="#e8f4b8" flatShading roughness={0.62} />
      </mesh>

      {/* Big Cute Top-Mounted Frog Eyes */}
      {[-0.13, 0.13].map((x, idx) => (
        <group key={idx} position={[x, 0.33, 0.1]}>
          <mesh castShadow>
            <dodecahedronGeometry args={[0.095, 0]} />
            <meshStandardMaterial color={color} flatShading roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.01, 0.065]}>
            <icosahedronGeometry args={[0.056, 1]} />
            <meshStandardMaterial color="#181818" roughness={0.08} />
          </mesh>
          <mesh position={[0.02, 0.025, 0.105]}>
            <sphereGeometry args={[0.02, 6, 6]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
        </group>
      ))}

      {/* Rosy Cheeks */}
      {[-0.18, 0.18].map((x, idx) => (
        <mesh key={idx} position={[x, 0.18, 0.16]}>
          <dodecahedronGeometry args={[0.045, 0]} />
          <meshStandardMaterial color="#f59595" flatShading />
        </mesh>
      ))}

      {/* Folded Hind Legs */}
      {[-0.22, 0.22].map((x, idx) => (
        <mesh
          key={idx}
          position={[x, 0.1, -0.04]}
          rotation={[0.3, idx === 0 ? -0.3 : 0.3, 0]}
          scale={[0.72, 0.62, 1.15]}
          castShadow
        >
          <dodecahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#46a83c" flatShading roughness={0.6} />
        </mesh>
      ))}

      {/* Front Little Legs */}
      {[-0.14, 0.14].map((x, idx) => (
        <mesh key={idx} position={[x, 0.07, 0.2]} scale={[0.55, 0.72, 0.65]}>
          <dodecahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial color="#46a83c" flatShading />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Lo Stagno delle Rane — Floating lily pads, pink lotus flowers, cattail reeds, and 3 adorable emerald frogs.
 */
export function FrogsHabitat({ greetTick, onSelect }: HabitatProps) {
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
      position={[2.35, -0.1, 3.7]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Floating Lily Pads */}
      <LilyPad position={[0, 0, 0]} scale={1.2} rotation={0.5} withLotus />
      <LilyPad position={[-1.08, 0, -0.55]} scale={0.95} rotation={2.1} />
      <LilyPad position={[1.05, 0, -0.45]} scale={0.98} rotation={-0.8} withLotus />
      <LilyPad position={[0.48, 0, 0.95]} scale={0.85} rotation={1.4} />

      {/* Mossy Pond Stone */}
      <mesh position={[-0.78, 0.06, 0.72]} scale={[1.1, 0.65, 0.95]} castShadow receiveShadow>
        <dodecahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial color="#8d968f" flatShading roughness={0.9} />
      </mesh>

      {/* Tall Cattail Reeds along the Pond Edge */}
      {[
        [1.45, 0, 0.62, 1.05],
        [1.62, 0, 0.35, 0.85],
        [1.32, 0, 0.88, 0.92],
        [-1.45, 0, 0.95, 0.95],
      ].map(([x, y, z, s], idx) => (
        <group key={idx} position={[x, y, z]} scale={s}>
          <mesh position={[0, 0.55, 0]} rotation={[0.06, 0, idx % 2 === 0 ? 0.08 : -0.07]} castShadow>
            <cylinderGeometry args={[0.025, 0.035, 1.15, 5]} />
            <meshStandardMaterial color="#4e8a45" flatShading />
          </mesh>
          <mesh position={[idx % 2 === 0 ? 0.04 : -0.04, 0.96, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.065, 0.28, 6]} />
            <meshStandardMaterial color="#6e4128" flatShading roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* Frog #1 — Hero Smiling Frog on the Main Lily Pad */}
      <CuteFrog
        position={[-0.08, 0.04, 0.05]}
        rotation={[0, 0.65, 0]}
        scale={1.08}
        color="#5bc94d"
        greetTimeRef={greetTimeRef}
      />

      {/* Frog #2 — Baby Frog perched on the Mossy Stone */}
      <CuteFrog
        position={[-0.78, 0.28, 0.72]}
        rotation={[0, 0.95, 0]}
        scale={0.72}
        color="#7ad65c"
        greetTimeRef={greetTimeRef}
      />

      {/* Frog #3 — Playful Hopper jumping between Lily Pads */}
      <CuteFrog
        position={[-1.08, 0.04, -0.55]}
        hopTarget={[1.05, 0.04, -0.45]}
        scale={0.86}
        color="#4eb850"
        greetTimeRef={greetTimeRef}
      />
    </group>
  );
}
