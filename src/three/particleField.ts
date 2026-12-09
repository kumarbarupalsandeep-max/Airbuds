import * as THREE from 'three';
import { createGlowParticleTexture } from './webglUtils';

export interface ParticleHaloRig {
  group: THREE.Group;
  points: THREE.Points;
  rings: THREE.Mesh[];
  update: (elapsed: number) => void;
  dispose: () => void;
}

export function createParticleHaloRig(options: {
  particleCount?: number;
  spreadRadius?: number;
  ringRadii?: number[];
  ringColor?: number;
  includeBackHalo?: boolean;
}): ParticleHaloRig {
  const {
    particleCount = 140,
    spreadRadius = 3.2,
    ringRadii = [1.85, 2.35],
    ringColor = 0xa855f7,
    includeBackHalo = true,
  } = options;

  const group = new THREE.Group();
  const particleTex = createGlowParticleTexture();

  // Floating glowing stardust particles
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const c1 = new THREE.Color(0xd8b4fe);
  const c2 = new THREE.Color(0x9333ea);
  const c3 = new THREE.Color(0xf5f3ff);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < particleCount; i++) {
    const angle = (i / particleCount) * Math.PI * 2 * 3 + (Math.random() - 0.5) * 0.4;
    const radius = 0.7 + Math.random() * spreadRadius;
    const y = (Math.random() - 0.5) * spreadRadius * 0.85;

    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius - 0.25;

    const pick = i % 3;
    tmpColor.copy(pick === 0 ? c1 : pick === 1 ? c2 : c3);
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pMat = new THREE.PointsMaterial({
    size: 0.085,
    map: particleTex,
    vertexColors: true,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });

  const points = new THREE.Points(pGeo, pMat);
  group.add(points);

  // Orbiting glowing neon energy rings
  const rings: THREE.Mesh[] = [];
  ringRadii.forEach((rad, idx) => {
    const rGeo = new THREE.TorusGeometry(rad, 0.012 + idx * 0.004, 12, 96);
    const rMat = new THREE.MeshBasicMaterial({
      color: ringColor,
      transparent: true,
      opacity: idx === 0 ? 0.55 : 0.32,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = Math.PI * (0.46 + idx * 0.08);
    ring.rotation.y = idx === 0 ? 0.18 : -0.22;
    group.add(ring);
    rings.push(ring);
  });

  if (includeBackHalo) {
    const haloGeo = new THREE.TorusGeometry(1.72, 0.022, 16, 96);
    const haloMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const haloRing = new THREE.Mesh(haloGeo, haloMat);
    haloRing.position.set(0, 0.15, -1.1);
    group.add(haloRing);
    rings.push(haloRing);
  }

  const update = (elapsed: number) => {
    points.rotation.y = elapsed * 0.06;
    points.position.y = Math.sin(elapsed * 0.65) * 0.06;
    rings.forEach((ring, idx) => {
      if (idx < ringRadii.length) {
        ring.rotation.z = elapsed * (0.14 * (idx % 2 === 0 ? 1 : -1));
      } else {
        ring.scale.setScalar(1 + Math.sin(elapsed * 1.1) * 0.025);
      }
    });
  };

  const dispose = () => {
    pGeo.dispose();
    pMat.dispose();
    particleTex.dispose();
    rings.forEach((r) => {
      r.geometry.dispose();
      (r.material as THREE.Material).dispose();
    });
  };

  return { group, points, rings, update, dispose };
}
