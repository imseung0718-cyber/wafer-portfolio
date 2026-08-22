"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { Wafer } from "./Wafer";
import { projects } from "@/data/projects";

export function WaferCanvas({ onSelectProject }: { onSelectProject: (id: string) => void }) {
  return (
    <Canvas
      camera={{ position: [1.4, 1.6, 7.2], fov: 40, near: 0.5, far: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#030408"]} />
      <ambientLight intensity={0.4} />
      <hemisphereLight args={["#5f7fbf", "#05060c", 0.25]} />
      <directionalLight position={[4, 5, 6]} intensity={1.8} />
      <directionalLight position={[-3, 2, 4]} intensity={0.8} />
      <pointLight position={[-4, -2, 3]} intensity={10} color="#5fd9ff" />
      <pointLight position={[3, -3, -2]} intensity={9} color="#a78bfa" />

      <Wafer projects={projects} onSelectProject={onSelectProject} />

      {/*
        카메라를 한 바퀴 돌리면 다이가 없는 뒷면만 오래 보인다. 웨이퍼는 자체 Z축으로
        돌게 두고, 카메라는 정면 부근에서만 기울이도록 제한해 홀로그램 면을 항상 보여준다.
      */}
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        minPolarAngle={Math.PI / 2.6}
        maxPolarAngle={Math.PI / 1.7}
        minAzimuthAngle={-Math.PI / 6}
        maxAzimuthAngle={Math.PI / 3}
      />
    </Canvas>
  );
}
