'use client';

import * as React from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

type ParticleTheme = 'sakura' | 'lantern' | 'motes' | 'neon' | 'snow';

const THEME_CONFIG: Record<
  ParticleTheme,
  { color: string; secondary: string; speedY: number; sway: number; size: number }
> = {
  sakura: { color: '#FDA4AF', secondary: '#FECDD3', speedY: -0.36, sway: 0.45, size: 0.09 },
  lantern: { color: '#FF7A45', secondary: '#F5B942', speedY: 0.24, sway: 0.25, size: 0.08 },
  motes: { color: '#F5B942', secondary: '#FDE68A', speedY: 0.18, sway: 0.3, size: 0.07 },
  neon: { color: '#FF5A1F', secondary: '#38BDF8', speedY: 0.3, sway: 0.35, size: 0.075 },
  snow: { color: '#E2E8F0', secondary: '#BAE6FD', speedY: -0.28, sway: 0.4, size: 0.07 },
};

const COUNT = 22;

function AmbientParticles({ theme }: { theme: ParticleTheme }) {
  const meshRef = React.useRef<THREE.InstancedMesh>(null);
  const cfg = THEME_CONFIG[theme];
  const dummy = React.useMemo(() => new THREE.Object3D(), []);

  const seeds = React.useMemo(() => {
    return Array.from({ length: COUNT }, (_, i) => ({
      x: ((i * 1.73) % 10) - 5,
      y: ((i * 2.11) % 5) - 2.5,
      z: ((i * 0.91) % 3) - 1.5,
      phase: i * 0.7,
      speed: 0.65 + (i % 5) * 0.14,
      scale: 0.7 + (i % 4) * 0.22,
    }));
  }, []);

  useFrame(({ clock }) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = clock.getElapsedTime();

    for (let i = 0; i < COUNT; i++) {
      const s = seeds[i];
      const travel = cfg.speedY * s.speed * t;
      let y = (s.y + travel) % 5.2;
      if (y > 2.6) y -= 5.2;
      if (y < -2.6) y += 5.2;

      const x = s.x + Math.sin(t * 0.8 + s.phase) * cfg.sway;
      dummy.position.set(x, y, s.z);
      dummy.rotation.set(t * 0.4 + s.phase, t * 0.6, s.phase);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, COUNT]}>
      <circleGeometry args={[cfg.size, 6]} />
      <meshBasicMaterial
        color={cfg.color}
        transparent
        opacity={0.55}
        side={THREE.DoubleSide}
        depthWrite={false}
      />
    </instancedMesh>
  );
}

export default function HeroThreeScene({ theme }: { theme: ParticleTheme }) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      camera={{ position: [0, 0, 5], fov: 45 }}
      gl={{ alpha: true, antialias: false, powerPreference: 'low-power' }}
      style={{ pointerEvents: 'none' }}
    >
      <AmbientParticles theme={theme} />
    </Canvas>
  );
}
