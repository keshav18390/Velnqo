import { useMemo, useRef } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { buildGarmentMesh } from "../../../three/garmentMesh";
import { usePrefersReducedMotion } from "../../../hooks/usePrefersReducedMotion";

function splitMesh(tile) {
  const packed = buildGarmentMesh(tile, 7);
  const surfaces = { positions: [], normals: [], uvs: [] };
  const edges = { positions: [], normals: [], uvs: [] };

  for (let i = 0; i < packed.length; i += 10) {
    const target = packed[i + 8] > 0.5 ? surfaces : edges;
    target.positions.push(packed[i], packed[i + 1], packed[i + 2]);
    target.normals.push(packed[i + 3], packed[i + 4], packed[i + 5]);
    target.uvs.push(packed[i + 6], packed[i + 7]);
  }

  return [surfaces, edges].map((part, index) => {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(part.positions, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(part.normals, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(part.uvs, 2));
    return { geometry, restPositions: new Float32Array(part.positions), surface: index === 0 };
  });
}

function HangerTube({ points, radius, color, metalness = 0, roughness = 0.62 }) {
  const geometry = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    return new THREE.TubeGeometry(curve, 40, radius, 8, false);
  }, [points, radius]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

export default function Garment({ tile = 0 }) {
  const groupRef = useRef();
  const reducedMotion = usePrefersReducedMotion();
  const parts = useMemo(() => splitMesh(tile), [tile]);
  const baseTexture = useLoader(THREE.TextureLoader, "/hanging-garments.png");

  const clothTexture = useMemo(() => {
    const texture = baseTexture.clone();
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = THREE.ClampToEdgeWrapping;
    texture.wrapT = THREE.ClampToEdgeWrapping;
    if (texture.image) {
      texture.repeat.set(0.25, 1 - 145 / texture.image.height);
    }
    texture.offset.set(tile * 0.25, 0);
    texture.needsUpdate = true;
    return texture;
  }, [baseTexture, tile]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const intro = THREE.MathUtils.smoothstep(time, 0.05, 1.1);
    const group = groupRef.current;
    if (group) {
      if (reducedMotion) {
        group.scale.set(1.42, 1.5, 1.25);
        group.position.y = tile === 2 ? -0.43 : 0.02;
        group.rotation.x = 0;
      } else {
        const breathe = 1 + Math.sin(time * 0.6) * 0.012;
        group.scale.set(1.42 * intro * breathe + 0.08, 1.5 * intro * breathe + 0.08, 1.25 * intro * breathe + 0.08);
        group.position.y = (tile === 2 ? -0.43 : 0.02) + Math.sin(time * 0.42) * 0.035;
        group.rotation.x = Math.sin(time * 0.21) * 0.025;
      }
    }

    if (!reducedMotion) {
      parts.forEach((part) => {
        if (!part.surface) return;
        const positions = part.geometry.attributes.position;
        const uvs = part.geometry.attributes.uv;
        for (let i = 0; i < positions.count; i++) {
          const offset = i * 3;
          const u = uvs.getX(i);
          const v = (part.restPositions[offset + 1] + 1.4) / 2.65;
          const edge = Math.abs(u - 0.5) * 2;
          const wave = Math.sin(v * 7.5 - time * 1.25 + u * 3.1);
          positions.setX(i, part.restPositions[offset] + Math.sin(time * 0.5 + v * 3) * edge * 0.012);
          positions.setZ(i, part.restPositions[offset + 2] + wave * (0.008 + edge * 0.035));
        }
        positions.needsUpdate = true;
      });
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.02, 0]} rotation={[0, -0.16, 0]}>
      {parts.map((part, i) => (
        <mesh key={i} geometry={part.geometry}>
          {part.surface ? (
            <meshPhysicalMaterial
              map={clothTexture}
              color="#ffffff"
              roughness={0.82}
              metalness={0}
              side={THREE.DoubleSide}
              transparent
              alphaTest={0.035}
            />
          ) : (
            <meshStandardMaterial color="#455b43" roughness={0.92} side={THREE.DoubleSide} />
          )}
        </mesh>
      ))}

      <HangerTube
        points={[[-0.7, 1.1, -0.28], [-0.48, 1.2, -0.28], [-0.2, 1.34, -0.28], [0, 1.42, -0.28], [0.2, 1.34, -0.28], [0.48, 1.2, -0.28], [0.7, 1.1, -0.28]]}
        radius={0.022}
        color="#b4845b"
        roughness={0.62}
      />
      <HangerTube
        points={[[0, 1.4, -0.28], [0.1, 1.49, -0.28], [0.1, 1.6, -0.28], [0.06, 1.67, -0.28], [-0.02, 1.67, -0.28], [-0.08, 1.61, -0.28]]}
        radius={0.014}
        color="#9a8065"
        metalness={0.42}
        roughness={0.38}
      />
    </group>
  );
}
