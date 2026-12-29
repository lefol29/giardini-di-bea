import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import {
  ATMOSPHERE_PRESETS,
  HABITAT_MAP,
  type HabitatId,
  type TimeOfDay,
} from '../data/habitats';
import { IslandTerrain } from './IslandTerrain';
import { FloraAndProps } from './FloraAndProps';
import { BearsHabitat } from './animals/BearsHabitat';
import { BeaversHabitat } from './animals/BeaversHabitat';
import { BeesHabitat } from './animals/BeesHabitat';
import { SquirrelsHabitat } from './animals/SquirrelsHabitat';
import { FishHabitat } from './animals/FishHabitat';
import { FrogsHabitat } from './animals/FrogsHabitat';

interface ReserveSceneProps {
  activeHabitat: HabitatId;
  timeOfDay: TimeOfDay;
  greetState: { habitat: HabitatId; tick: number };
  onSelectHabitat: (id: HabitatId) => void;
  onUserInteract?: () => void;
}

/**
 * Smooth vertical gradient sky dome matching the active time-of-day atmosphere.
 */
function SkyDome({ topColor, bottomColor }: { topColor: string; bottomColor: string }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTopColor: { value: new THREE.Color(topColor) },
      uBottomColor: { value: new THREE.Color(bottomColor) },
    }),
    [],
  );

  useFrame((_, delta) => {
    if (!matRef.current) return;
    const speed = Math.min(1, delta * 3.5);
    matRef.current.uniforms.uTopColor.value.lerp(new THREE.Color(topColor), speed);
    matRef.current.uniforms.uBottomColor.value.lerp(new THREE.Color(bottomColor), speed);
  });

  return (
    <mesh scale={[-1, 1, 1]}>
      <sphereGeometry args={[62, 24, 16]} />
      <shaderMaterial
        ref={matRef}
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec3 vWorldPos;
          void main() {
            vec4 worldPosition = modelMatrix * vec4(position, 1.0);
            vWorldPos = worldPosition.xyz;
            gl_Position = projectionMatrix * viewMatrix * worldPosition;
          }
        `}
        fragmentShader={`
          uniform vec3 uTopColor;
          uniform vec3 uBottomColor;
          varying vec3 vWorldPos;
          void main() {
            float h = normalize(vWorldPos).y;
            float mixVal = smoothstep(-0.12, 0.58, h);
            vec3 col = mix(uBottomColor, uTopColor, mixVal);
            gl_FragColor = vec4(col, 1.0);
          }
        `}
      />
    </mesh>
  );
}

/**
 * Smooth damped camera flight controller that frames habitats in close-up
 * and yields immediately when the user orbits or pinches.
 */
function CameraRig({
  activeHabitat,
  onUserInteract,
}: {
  activeHabitat: HabitatId;
  onUserInteract?: () => void;
}) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...HABITAT_MAP.panoramica.cameraPos));
  const desiredTarget = useRef(new THREE.Vector3(...HABITAT_MAP.panoramica.cameraTarget));
  const isTransitioning = useRef(true);
  const prevHabitat = useRef<HabitatId | null>(null);

  const isPortrait = size.width < size.height || size.width < 680;

  useEffect(() => {
    const info = HABITAT_MAP[activeHabitat];
    const coords = isPortrait ? info.mobileCameraPos : info.cameraPos;
    desiredPos.current.set(...coords);
    desiredTarget.current.set(...info.cameraTarget);

    // Snap immediately on first mount so initial framing is clean
    if (prevHabitat.current === null) {
      camera.position.copy(desiredPos.current);
      if (controlsRef.current) {
        controlsRef.current.target.copy(desiredTarget.current);
        controlsRef.current.update();
      }
      isTransitioning.current = false;
    } else {
      isTransitioning.current = true;
    }
    prevHabitat.current = activeHabitat;
  }, [activeHabitat, isPortrait, camera]);

  useFrame((_, delta) => {
    if (!controlsRef.current) return;
    if (isTransitioning.current) {
      const alpha = 1 - Math.exp(-4.8 * Math.min(delta, 0.08));
      camera.position.lerp(desiredPos.current, alpha);
      controlsRef.current.target.lerp(desiredTarget.current, alpha);

      if (
        camera.position.distanceTo(desiredPos.current) < 0.06 &&
        controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
      ) {
        isTransitioning.current = false;
      }
    }
    controlsRef.current.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.075}
      rotateSpeed={0.78}
      zoomSpeed={0.85}
      panSpeed={0.65}
      minDistance={3.2}
      maxDistance={29}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.06}
      onStart={() => {
        isTransitioning.current = false;
        onUserInteract?.();
      }}
    />
  );
}

/**
 * Sparkle burst particle ring that appears briefly when an animal is greeted!
 */
function GreetSparkles({ habitat, tick }: { habitat: HabitatId; tick: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const startTimeRef = useRef(-10);
  const lastTickRef = useRef(0);
  const info = HABITAT_MAP[habitat];
  const origin = info.markerPos ?? info.cameraTarget;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (tick > 0 && tick !== lastTickRef.current) {
      lastTickRef.current = tick;
      startTimeRef.current = t;
    }

    const age = t - startTimeRef.current;
    if (!groupRef.current) return;

    if (age < 0 || age > 1.25 || tick === 0 || habitat === 'panoramica') {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    const progress = age / 1.25;
    groupRef.current.children.forEach((child, idx) => {
      const ang = (idx / 8) * Math.PI * 2 + progress * 1.2;
      const radius = 0.25 + progress * 0.95;
      const rise = progress * 0.95 - progress * progress * 0.25;
      child.position.set(
        origin[0] + Math.cos(ang) * radius,
        origin[1] + rise,
        origin[2] + Math.sin(ang) * radius,
      );
      const scale = Math.sin(progress * Math.PI) * 0.12;
      child.scale.setScalar(Math.max(0.001, scale));
      child.rotation.y = t * 4 + idx;
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {Array.from({ length: 8 }).map((_, idx) => (
        <mesh key={idx}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#ffd859' : '#ff98a8'}
            emissive={idx % 2 === 0 ? '#ffbd2e' : '#ff6b81'}
            emissiveIntensity={1.2}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}

function Lighting({ timeOfDay }: { timeOfDay: TimeOfDay }) {
  const preset = ATMOSPHERE_PRESETS[timeOfDay];

  return (
    <>
      <fog attach="fog" args={[preset.fogColor, 26, 62]} />
      <ambientLight intensity={preset.ambientIntensity} color="#fffaf0" />
      <hemisphereLight
        args={[preset.hemiSky, preset.hemiGround, preset.hemiIntensity]}
      />
      <directionalLight
        position={preset.sunPosition}
        intensity={preset.sunIntensity}
        color={preset.sunColor}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={2}
        shadow-camera-far={48}
        shadow-camera-left={-13}
        shadow-camera-right={13}
        shadow-camera-top={13}
        shadow-camera-bottom={-13}
        shadow-bias={-0.0005}
      />
      {/* Gentle opposite fill light so shadowed facets stay lively & colorful */}
      <directionalLight position={[-12, 7, -11]} intensity={0.42} color="#c2e4ff" />
    </>
  );
}

export function ReserveScene({
  activeHabitat,
  timeOfDay,
  greetState,
  onSelectHabitat,
  onUserInteract,
}: ReserveSceneProps) {
  const preset = ATMOSPHERE_PRESETS[timeOfDay];

  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 40, near: 0.1, far: 120, position: [13.2, 10.8, 15.2] }}
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.06,
        powerPreference: 'high-performance',
      }}
      className="reserve-canvas"
    >
      <SkyDome topColor={preset.skyTop} bottomColor={preset.skyBottom} />
      <Lighting timeOfDay={timeOfDay} />
      <CameraRig activeHabitat={activeHabitat} onUserInteract={onUserInteract} />

      <group>
        <IslandTerrain waterColor={preset.waterColor} />
        <FloraAndProps fireflies={preset.fireflies} />

        <BearsHabitat
          selected={activeHabitat === 'orsi'}
          greetTick={greetState.habitat === 'orsi' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('orsi')}
        />
        <BeaversHabitat
          selected={activeHabitat === 'castori'}
          greetTick={greetState.habitat === 'castori' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('castori')}
        />
        <BeesHabitat
          selected={activeHabitat === 'api'}
          greetTick={greetState.habitat === 'api' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('api')}
        />
        <SquirrelsHabitat
          selected={activeHabitat === 'scoiattoli'}
          greetTick={greetState.habitat === 'scoiattoli' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('scoiattoli')}
        />
        <FishHabitat
          selected={activeHabitat === 'pesci'}
          greetTick={greetState.habitat === 'pesci' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('pesci')}
        />
        <FrogsHabitat
          selected={activeHabitat === 'rane'}
          greetTick={greetState.habitat === 'rane' ? greetState.tick : 0}
          onSelect={() => onSelectHabitat('rane')}
        />

        <GreetSparkles habitat={greetState.habitat} tick={greetState.tick} />
      </group>
    </Canvas>
  );
}
