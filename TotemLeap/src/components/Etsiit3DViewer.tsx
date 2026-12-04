import { Suspense, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, OrbitControls, Sky, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { useLeap } from "../gestures/hooks";

function EdificioGiratorio() {
  const { scene } = useGLTF("/etsiit.glb");
  const { handsCount, telemetry, map3dLocked } = useLeap();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (!groupRef.current) return;

    if (handsCount > 0 && map3dLocked) {
      // Mover la mano izquierda/derecha (telemetry.x) rota el edificio 360º
      const targetRotY = (telemetry.x / 160) * Math.PI;
      // Subir/bajar la mano (telemetry.y) inclina ligeramente la vista
      const targetRotX = THREE.MathUtils.clamp(
        (telemetry.y - 200) / 500,
        -0.25,
        0.45,
      );
      // Acercar/alejar la mano (telemetry.z) ajusta la escala
      const targetScale = THREE.MathUtils.clamp(
        1 - telemetry.z / 450,
        0.5,
        2.0,
      );

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        targetRotY,
        0.1,
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        targetRotX,
        0.1,
      );
      const nextScale = THREE.MathUtils.lerp(
        groupRef.current.scale.x,
        targetScale,
        0.1,
      );
      groupRef.current.scale.set(nextScale, nextScale, nextScale);
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      <primitive object={scene} />
    </group>
  );
}

export function Etsiit3DViewer() {
  return (
    <div style={{ width: "100%", height: "100%", minHeight: "480px" }}>
      <Canvas shadows camera={{ position: [55, 30, 55], fov: 48, far: 5000 }}>
        {/* Cielo procedural */}
        <Sky
          distance={450000}
          sunPosition={[100, 35, 100]}
          inclination={0.49}
          azimuth={0.25}
        />

        {/* Niebla para fundir el horizonte del suelo con el cielo */}
        <fog attach="fog" args={["#c8dff5", 150, 900]} />

        {/* Iluminación */}
        <Environment preset="city" />
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[100, 100, 50]}
          intensity={1.5}
          castShadow
        />

        {/* Suelo infinito */}
        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.02, 0]}
          receiveShadow
        >
          <planeGeometry args={[4000, 4000]} />
          <meshStandardMaterial
            color="#7c8288"
            roughness={0.95}
            metalness={0.05}
          />
        </mesh>

        {/* Edificio ETSIIT */}
        <Suspense fallback={null}>
          <EdificioGiratorio />
        </Suspense>

        <OrbitControls makeDefault maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
    </div>
  );
}
