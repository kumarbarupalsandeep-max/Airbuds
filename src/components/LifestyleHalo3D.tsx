import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { createParticleHaloRig } from '../three/particleField';
import {
  afterDraw,
  createStudioRenderer,
  detectSoftwareWebGL,
  isWebGLAvailable,
} from '../three/webglUtils';

interface LifestyleHalo3DProps {
  ancMode: 'anc' | 'transparency' | 'adaptive';
}

export const LifestyleHalo3D: React.FC<LifestyleHalo3DProps> = ({ ancMode }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const modeRef = useRef(ancMode);
  const visibleRef = useRef(true);

  useEffect(() => {
    modeRef.current = ancMode;
  }, [ancMode]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !isWebGLAvailable()) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 800;
    const height = container.clientHeight || 600;

    const renderer = createStudioRenderer(width, height, isSoftwareGl);
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 30);
    camera.position.set(0, 0, 5.4);

    // Primary glowing 3D neon circular ring behind the portrait
    const mainRingGeo = new THREE.TorusGeometry(2.15, 0.022, 16, 120);
    const mainRingMat = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const mainRing = new THREE.Mesh(mainRingGeo, mainRingMat);
    mainRing.position.set(0.6, 0.05, -0.4);
    scene.add(mainRing);

    const outerHaloGeo = new THREE.TorusGeometry(2.55, 0.012, 12, 120);
    const outerHaloMat = new THREE.MeshBasicMaterial({
      color: 0x9333ea,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const outerHalo = new THREE.Mesh(outerHaloGeo, outerHaloMat);
    outerHalo.position.set(0.6, 0.05, -0.8);
    scene.add(outerHalo);

    const haloRig = createParticleHaloRig({
      particleCount: 110,
      spreadRadius: 3.6,
      ringRadii: [],
      ringColor: 0xa855f7,
      includeBackHalo: false,
    });
    haloRig.group.position.set(0.6, 0, -0.5);
    scene.add(haloRig.group);

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.05 },
    );
    observer.observe(container);

    const resizeObs = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w <= 0 || h <= 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObs.observe(container);

    const clock = new THREE.Clock();
    let frameId = 0;
    let timerId = 0;
    let disposed = false;
    let firstDrawn = false;

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current || !firstDrawn) {
        const mode = modeRef.current;
        const targetOpacity = mode === 'anc' ? 0.8 : mode === 'adaptive' ? 0.55 : 0.38;
        const targetScale = mode === 'anc' ? 1.0 : mode === 'adaptive' ? 1.04 : 1.09;

        mainRingMat.opacity = THREE.MathUtils.damp(mainRingMat.opacity, targetOpacity, 5, delta);
        const s = THREE.MathUtils.damp(mainRing.scale.x, targetScale, 5, delta);
        mainRing.scale.setScalar(s);
        mainRing.rotation.y = Math.sin(elapsed * 0.45) * 0.14;
        mainRing.rotation.x = Math.cos(elapsed * 0.35) * 0.08;

        outerHalo.rotation.z = elapsed * 0.08;
        outerHalo.rotation.y = -Math.sin(elapsed * 0.35) * 0.12;

        haloRig.update(elapsed);
        renderer.render(scene, camera);
        firstDrawn = true;
      }

      if (isSoftwareGl) {
        afterDraw(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      observer.disconnect();
      resizeObs.disconnect();
      mainRingGeo.dispose();
      mainRingMat.dispose();
      outerHaloGeo.dispose();
      outerHaloMat.dispose();
      haloRig.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="absolute inset-0 pointer-events-none z-10"
      aria-hidden="true"
    />
  );
};
