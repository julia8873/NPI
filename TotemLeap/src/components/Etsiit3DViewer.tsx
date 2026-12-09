import { Suspense, useMemo, useRef, type ComponentRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, Sky, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useLeap } from "../gestures/hooks";

/** Crea una textura procedural repetible de césped verde natural. */
function crearTexturaCesped(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#4fa446";
    ctx.fillRect(0, 0, 256, 256);

    const tonos = ["#43943b", "#5ab34f", "#68c15b", "#3c8535", "#72cc63"];
    // Patrón determinista para evitar destellos al regenerar
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    for (let i = 0; i < 2400; i++) {
      ctx.fillStyle = tonos[Math.floor(rand() * tonos.length)];
      const x = rand() * 256;
      const y = rand() * 256;
      const w = 1 + rand() * 3;
      const h = 2 + rand() * 5;
      ctx.fillRect(x, y, w, h);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(520, 520);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crea una textura procedural de losas de piedra/hormigón para el suelo del edificio. */
function crearTexturaPavimento(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#969da7";
    ctx.fillRect(0, 0, 256, 256);

    // Variación suave de losas en piedra gris mate
    const step = 32;
    for (let y = 0; y < 256; y += step) {
      for (let x = 0; x < 256; x += step) {
        const shade = (x / step + y / step) % 2 === 0 ? "#9ba2ac" : "#8f96a0";
        ctx.fillStyle = shade;
        ctx.fillRect(x + 1, y + 1, step - 2, step - 2);
      }
    }

    ctx.strokeStyle = "rgba(51, 65, 85, 0.28)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= 256; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 16);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

interface EdificioConSueloProps {
  controlsRef: React.RefObject<ComponentRef<typeof OrbitControls> | null>;
}

function EdificioGiratorio({ controlsRef }: EdificioConSueloProps) {
  const { scene } = useGLTF("/etsiit.glb");
  const { handsCount, telemetry, map3dLocked } = useLeap();
  const groupRef = useRef<THREE.Group>(null);

  const pavimentoTex = useMemo(() => crearTexturaPavimento(), []);

  // Calcula la huella real del edificio para ajustar el suelo arquitectónico justo debajo
  const bounds = useMemo(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    return {
      centerX: center.x,
      centerZ: center.z,
      minY: Number.isFinite(box.min.y) ? box.min.y : 0,
      width: Math.max(40, size.x + 18),
      depth: Math.max(40, size.z + 18),
    };
  }, [scene]);

  useFrame((state) => {
    if (!groupRef.current) return;

    if (handsCount > 0 && map3dLocked) {
      // Mover la mano izquierda/derecha (telemetry.x) rota el edificio y su plaza 360º
      const targetRotY = (telemetry.x / 160) * Math.PI;
      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.1,
      );

      // Acercar/alejar la mano (telemetry.z) ajusta la escala manteniendo el suelo apoyado
      const targetScale = THREE.MathUtils.clamp(
        1 - telemetry.z / 450,
        0.55,
        1.85,
      );
      const nextScale = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        targetScale,
        0.1,
      );
      groupRef.current.scale.set(nextScale, nextScale, nextScale);

      // Subir/bajar la mano (telemetry.y) eleva o baja la cámara sin inclinar el suelo
      const targetCamY = THREE.MathUtils.clamp(
        12 + ((telemetry.y - 120) / 260) * 48,
        10,
        66,
      );
      const nextCamY = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, 0.08);
      state.camera.position.set(state.camera.position.x, nextCamY, state.camera.position.z);
      controlsRef.current?.update();
    }
  });

  const plazaY = bounds.minY - 0.14;
  const bordilloY = bounds.minY - 0.24;

  return (
    <group ref={groupRef} position={[0, -bounds.minY, 0]}>
      <primitive object={scene} />

      {/* Suelo pavimentado del edificio (explanada/plaza alrededor de la ETSIIT) */}
      <mesh
        position={[bounds.centerX, plazaY, bounds.centerZ]}
        receiveShadow
      >
        <boxGeometry args={[bounds.width, 0.28, bounds.depth]} />
        <meshStandardMaterial
          map={pavimentoTex}
          color="#cbd2db"
          roughness={0.95}
          metalness={0.02}
        />
      </mesh>

      {/* Bordillo exterior del recinto del edificio */}
      <mesh
        position={[bounds.centerX, bordilloY, bounds.centerZ]}
        receiveShadow
      >
        <boxGeometry args={[bounds.width + 2.4, 0.22, bounds.depth + 2.4]} />
        <meshStandardMaterial
          color="#64748b"
          roughness={0.94}
          metalness={0.04}
        />
      </mesh>
    </group>
  );
}

/** Nube suave 3D sin dependencias externas que se desplaza lentamente por el cielo. */
function NubeSuave({
  position,
  scale = 1,
  speed = 0.35,
}: {
  position: [number, number, number];
  scale?: number;
  speed?: number;
}) {
  const ref = useRef<THREE.Group>(null);
  const startX = position[0];

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.position.x += delta * speed;
    if (ref.current.position.x > 260) {
      ref.current.position.x = -260;
    }
  });

  return (
    <group ref={ref} position={[startX, position[1], position[2]]} scale={scale}>
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[7, 14, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.9} />
      </mesh>
      <mesh position={[6.5, -1, 1.2]}>
        <sphereGeometry args={[5.4, 12, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={1} transparent opacity={0.88} />
      </mesh>
      <mesh position={[-6.2, -1.2, -0.8]}>
        <sphereGeometry args={[5.2, 12, 10]} />
        <meshStandardMaterial color="#f8fafc" roughness={1} transparent opacity={0.88} />
      </mesh>
      <mesh position={[2.2, 2.5, -1]}>
        <sphereGeometry args={[5, 12, 10]} />
        <meshStandardMaterial color="#ffffff" roughness={1} transparent opacity={0.92} />
      </mesh>
    </group>
  );
}

function CespedInfinito() {
  const cespedTex = useMemo(() => crearTexturaCesped(), []);

  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.35, 0]}
      receiveShadow
    >
      <planeGeometry args={[4000, 4000]} />
      <meshStandardMaterial
        map={cespedTex}
        color="#64b958"
        roughness={0.96}
        metalness={0.02}
      />
    </mesh>
  );
}

export function Etsiit3DViewer() {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls> | null>(null);

  return (
    <div style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}>
      <Canvas
        shadows
        style={{ width: "100%", height: "100%", display: "block" }}
        camera={{ position: [55, 30, 55], fov: 48, far: 5000 }}
      >
        {/* Cielo luminoso y despejado */}
        <Sky
          distance={450000}
          sunPosition={[90, 55, 85]}
          turbidity={2.0}
          rayleigh={1.15}
          mieCoefficient={0.003}
          mieDirectionalG={0.82}
        />

        {/* Niebla atmosférica azulada para fundir el césped infinito con el horizonte */}
        <fog attach="fog" args={["#c7e4fb", 165, 840]} />

        {/* Iluminación natural de cielo y rebote verde del césped */}
        <Environment preset="city" />
        <hemisphereLight args={["#bae6fd", "#4b9442", 0.65]} />
        <ambientLight intensity={0.35} />
        <directionalLight
          position={[90, 105, 70]}
          intensity={1.55}
          castShadow
          shadow-mapSize={[2048, 2048]}
        />

        {/* Nubes 3D desplazándose suavemente por el cielo */}
        <NubeSuave position={[-110, 58, -95]} scale={1.35} speed={0.42} />
        <NubeSuave position={[45, 66, -135]} scale={1.65} speed={0.28} />
        <NubeSuave position={[130, 52, -60]} scale={1.15} speed={0.5} />
        <NubeSuave position={[-40, 62, 110]} scale={1.25} speed={0.36} />

        {/* Césped verde infinito alrededor del recinto del edificio */}
        <CespedInfinito />

        {/* Edificio ETSIIT sobre su suelo pavimentado */}
        <Suspense fallback={null}>
          <EdificioGiratorio controlsRef={controlsRef} />
        </Suspense>

        <OrbitControls
          ref={controlsRef}
          makeDefault
          maxPolarAngle={Math.PI / 2 - 0.05}
        />
      </Canvas>
    </div>
  );
}
