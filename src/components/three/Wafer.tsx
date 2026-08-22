"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Html } from "@react-three/drei";
import * as THREE from "three";
import type { Project } from "@/data/projects";

const RADIUS = 3.4;
const FLAT_WIDTH = 1.3;
const THICKNESS = 0.1;
const SPACING = 0.26;
const DIE_SIZE = 0.2;
const EDGE_MARGIN = 0.18;

function createWaferShape() {
  const shape = new THREE.Shape();
  const flatHalf = FLAT_WIDTH / 2;
  const flatY = -Math.sqrt(RADIUS * RADIUS - flatHalf * flatHalf);
  const aRight = Math.atan2(flatY, flatHalf);
  const aLeft = Math.atan2(flatY, -flatHalf);

  shape.moveTo(flatHalf, flatY);
  shape.absarc(0, 0, RADIUS, aRight, aLeft + Math.PI * 2, false);
  shape.lineTo(flatHalf, flatY);

  return { shape, flatY, flatHalf };
}

type DieCell = { x: number; y: number };

/** 위치에서 유도하는 결정론적 잡음. 리렌더나 SSR 간에도 무늬가 흔들리지 않는다. */
function hashNoise(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function buildGrid(flatY: number, flatHalf: number, reserved: Set<string>) {
  const cells: DieCell[] = [];
  const half = Math.ceil(RADIUS / SPACING) + 1;

  for (let ix = -half; ix <= half; ix++) {
    for (let iy = -half; iy <= half; iy++) {
      const x = ix * SPACING;
      const y = iy * SPACING;
      const dist = Math.hypot(x, y);
      if (dist > RADIUS - EDGE_MARGIN) continue;
      if (y < flatY + DIE_SIZE * 1.3 && Math.abs(x) < flatHalf + DIE_SIZE) continue;

      const key = `${ix}:${iy}`;
      if (reserved.has(key)) continue;
      cells.push({ x, y });
    }
  }
  return cells;
}

function reservedSlotsFor(projects: Project[]) {
  const reserved = new Set<string>();
  const positions: { x: number; y: number; project: Project }[] = [];
  const n = projects.length;
  const r = RADIUS * 0.52;

  projects.forEach((project, i) => {
    const angle = (i / n) * Math.PI * 2 + Math.PI / 5;
    const tx = r * Math.cos(angle);
    const ty = r * Math.sin(angle);
    const ix = Math.round(tx / SPACING);
    const iy = Math.round(ty / SPACING);
    reserved.add(`${ix}:${iy}`);
    positions.push({ x: ix * SPACING, y: iy * SPACING, project });
  });

  return { reserved, positions };
}

/**
 * 실제 웨이퍼의 산화막처럼, 보는 각도에 따라 색이 달라지는 박막 간섭(thin-film
 * interference)을 계산한다. 색을 미리 지정하지 않고 시선 벡터와 다이별 막 두께에서
 * 유도하므로, 카메라를 돌리면 무지개 띠가 실제로 흐른다.
 */
const dieVertexShader = /* glsl */ `
  attribute float aSeed;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying float vSeed;

  void main() {
    vec4 worldPosition = modelMatrix * instanceMatrix * vec4(position, 1.0);

    vWorldPosition = worldPosition.xyz;
    vWorldNormal = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * normal);
    vSeed = aSeed;

    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const dieFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBaseColor;
  uniform float uFilmStrength;

  varying vec3 vWorldPosition;
  varying vec3 vWorldNormal;
  varying float vSeed;

  const float FILM_IOR = 1.45;
  const vec3 LAMBDA = vec3(650.0, 545.0, 450.0);
  const float TAU = 6.2831853;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 viewDir = normalize(cameraPosition - vWorldPosition);
    float cosIncident = clamp(dot(normal, viewDir), 0.0, 1.0);

    // 스넬 법칙으로 막 내부 굴절각을 구한다.
    float sinIncidentSq = 1.0 - cosIncident * cosIncident;
    float cosRefracted = sqrt(max(0.0, 1.0 - sinIncidentSq / (FILM_IOR * FILM_IOR)));

    // 기준 두께가 두꺼울수록 각도에 따른 색 변화가 커지고, 변화폭이 좁을수록
    // 이웃한 다이끼리 색이 이어져 무지개 띠가 만들어진다.
    float thickness = 2000.0 + vSeed * 210.0 + sin(uTime * 0.35 + vSeed * 12.0) * 10.0;

    // 광로차가 파장별 보강/상쇄 간섭을 만든다 -> 각도가 바뀌면 색이 바뀐다.
    float opticalPathDiff = 2.0 * FILM_IOR * thickness * cosRefracted;
    vec3 interference = 0.5 + 0.5 * cos(TAU * opticalPathDiff / LAMBDA);

    // 비스듬히 볼수록 막이 강하게 드러난다.
    float fresnel = 0.04 + 0.96 * pow(1.0 - cosIncident, 5.0);

    // 씬 조명과 어긋나지 않도록 간단한 2등 디퓨즈를 얹는다.
    float key = max(dot(normal, normalize(vec3(0.45, 0.55, 0.7))), 0.0);
    float fill = max(dot(normal, normalize(vec3(-0.5, -0.3, 0.55))), 0.0);
    float diffuse = 0.25 + key * 0.5 + fill * 0.25;

    vec3 film = interference * (0.25 + fresnel * 1.5) * uFilmStrength;
    vec3 color = (uBaseColor + film) * diffuse;

    gl_FragColor = vec4(color, 1.0);

    #include <colorspace_fragment>
  }
`;

function DieInstances({ cells }: { cells: DieCell[] }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  // 산화막 두께는 실제 웨이퍼처럼 중심에서 바깥으로 완만한 소용돌이를 그린다.
  // 값이 이웃한 다이끼리 이어져야 색이 알갱이가 아니라 무지개 띠로 보인다.
  const seeds = useMemo(() => {
    const array = new Float32Array(cells.length);
    cells.forEach((cell, i) => {
      const radial = Math.hypot(cell.x, cell.y) / RADIUS;
      const angle = Math.atan2(cell.y, cell.x);
      const swirl = 0.5 + 0.5 * Math.sin(radial * 2.6 + Math.sin(angle) * 0.9 * radial);
      array[i] = swirl * 0.96 + hashNoise(cell.x, cell.y) * 0.04;
    });
    return array;
  }, [cells]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBaseColor: { value: new THREE.Color("#0a1020") },
      uFilmStrength: { value: 0.85 },
    }),
    []
  );

  useLayoutEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();

    cells.forEach((cell, i) => {
      dummy.position.set(cell.x, cell.y, THICKNESS / 2 + 0.02);
      dummy.updateMatrix();
      meshRef.current!.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [cells]);

  useFrame(({ clock }) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = clock.getElapsedTime();
    }
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, cells.length]} frustumCulled={false}>
      <boxGeometry args={[DIE_SIZE, DIE_SIZE, 0.012]}>
        <instancedBufferAttribute attach="attributes-aSeed" args={[seeds, 1]} />
      </boxGeometry>
      <shaderMaterial
        ref={materialRef}
        vertexShader={dieVertexShader}
        fragmentShader={dieFragmentShader}
        uniforms={uniforms}
      />
    </instancedMesh>
  );
}

function ProjectDie({
  x,
  y,
  project,
  onSelect,
}: {
  x: number;
  y: number;
  project: Project;
  onSelect: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const pulse = 0.55 + Math.sin(clock.getElapsedTime() * 2.4) * 0.25;
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    mat.emissiveIntensity = hovered ? 1.4 : pulse;
  });

  return (
    <group position={[x, y, THICKNESS / 2 + 0.024]}>
      <mesh
        ref={meshRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHovered(false);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(project.id);
        }}
        scale={hovered ? 1.35 : 1}
      >
        <boxGeometry args={[DIE_SIZE * 1.3, DIE_SIZE * 1.3, 0.02]} />
        <meshStandardMaterial
          color="#ffcf6b"
          emissive="#ffcf6b"
          emissiveIntensity={0.6}
          metalness={0.6}
          roughness={0.25}
        />
      </mesh>
      {hovered && (
        <Html distanceFactor={8} position={[0, 0.35, 0]} center>
          <div className="pointer-events-none whitespace-nowrap rounded-md border border-white/10 bg-background-elev/95 px-3 py-1.5 text-xs font-medium text-foreground shadow-lg shadow-black/40">
            {project.title}
          </div>
        </Html>
      )}
    </group>
  );
}

export function Wafer({
  projects,
  onSelectProject,
}: {
  projects: Project[];
  onSelectProject: (id: string) => void;
}) {
  const groupRef = useRef<THREE.Group>(null);

  const { geometry, cells, projectSlots } = useMemo(() => {
    const { shape, flatY, flatHalf } = createWaferShape();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: THICKNESS,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 3,
      curveSegments: 96,
    });
    geom.translate(0, 0, -THICKNESS / 2);

    const { reserved, positions } = reservedSlotsFor(projects);
    const gridCells = buildGrid(flatY, flatHalf, reserved);

    return { geometry: geom, cells: gridCells, projectSlots: positions };
  }, [projects]);

  useFrame((_, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.z += delta * 0.05;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={geometry} receiveShadow castShadow>
        <meshPhysicalMaterial
          color="#12172a"
          metalness={0.6}
          roughness={0.32}
          iridescence={0.9}
          iridescenceIOR={1.35}
          iridescenceThicknessRange={[100, 450]}
          clearcoat={0.6}
          clearcoatRoughness={0.2}
        />
      </mesh>
      <mesh geometry={geometry} scale={1.008}>
        <meshBasicMaterial color="#8a6bff" transparent opacity={0.05} depthWrite={false} side={THREE.BackSide} />
      </mesh>

      <DieInstances cells={cells} />

      {projectSlots.map(({ x, y, project }) => (
        <ProjectDie key={project.id} x={x} y={y} project={project} onSelect={onSelectProject} />
      ))}
    </group>
  );
}
