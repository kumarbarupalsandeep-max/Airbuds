import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FinishId, PRODUCT_FINISHES } from '../types/product';
import { createEarbudModel, createNeonPedestal, EarbudRefs } from '../three/airpodsModel';
import { createParticleHaloRig } from '../three/particleField';
import {
  afterDraw,
  applyStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  isWebGLAvailable,
} from '../three/webglUtils';

export type ShowcasePreset = 'float' | 'vents' | 'tips';

interface ShowcaseScene3DProps {
  finishId: FinishId;
  preset: ShowcasePreset;
  zoomClose: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

const COLOR_STAGE_A = new THREE.Color(0x7e22ce);
const COLOR_STAGE_B = new THREE.Color(0xa855f7);
const COLOR_STAGE_C = new THREE.Color(0xe879f9);
const _dynColor = new THREE.Color();

export const ShowcaseScene3D: React.FC<ShowcaseScene3DProps> = ({
  finishId,
  preset,
  zoomClose,
  scrollProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const budsRef = useRef<{ left: EarbudRefs; right: EarbudRefs } | null>(null);
  const stateRef = useRef({ finishId, preset, zoomClose });
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(true);
  const userInteractingRef = useRef(false);

  useEffect(() => {
    stateRef.current = { finishId, preset, zoomClose };
    if (budsRef.current) {
      const fin = PRODUCT_FINISHES[finishId];
      for (const bud of [budsRef.current.left, budsRef.current.right]) {
        bud.shellMat.color.set(fin.shellHex);
        bud.tipMat.color.set(fin.tipHex);
        bud.metalMat.color.set(fin.metalHex);
      }
    }
  }, [finishId, preset, zoomClose]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setStatus('fallback');
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 720;
    const height = container.clientHeight || 560;

    const renderer = createStudioRenderer(width, height, isSoftwareGl);
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', '3D Dual AirPods Pro earbuds rotating over glowing neon rings');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 0.72, 4.95);

    const envTex = applyStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0xe9d5ff, 0x11081f, 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(2.8, 4.5, 3.6);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const violetBack = new THREE.PointLight(0xa855f7, 9.5, 11, 2);
    violetBack.position.set(0, 0.85, -2.2);
    scene.add(violetBack);

    const leftRim = new THREE.PointLight(0xc084fc, 5.5, 9, 2);
    leftRim.position.set(-2.6, 1.2, 1.0);
    scene.add(leftRim);

    // Stage Pedestal at bottom
    const pedestal = createNeonPedestal(1.72, 0.42, '#A855F7');
    pedestal.group.position.set(0, -1.16, 0);
    scene.add(pedestal.group);

    // Glowing energy vortex rings hovering just above pedestal
    const haloRig = createParticleHaloRig({
      particleCount: 160,
      spreadRadius: 2.5,
      ringRadii: [1.32, 1.68],
      ringColor: 0xc084fc,
      includeBackHalo: false,
    });
    haloRig.group.position.set(0, -0.78, 0);
    scene.add(haloRig.group);

    // Two sculpted floating earbuds suspended cleanly above the neon pedestal
    const pairPivot = new THREE.Group();
    const leftBud = createEarbudModel('L', PRODUCT_FINISHES[stateRef.current.finishId]);
    leftBud.group.scale.setScalar(1.48);
    leftBud.group.position.set(-0.84, 0.62, 0.12);
    leftBud.group.rotation.set(0.18, 0.48, -0.26);

    const rightBud = createEarbudModel('R', PRODUCT_FINISHES[stateRef.current.finishId]);
    rightBud.group.scale.setScalar(1.48);
    rightBud.group.position.set(0.84, 0.24, -0.06);
    rightBud.group.rotation.set(-0.14, -0.52, 0.28);

    budsRef.current = { left: leftBud, right: rightBud };
    pairPivot.add(leftBud.group);
    pairPivot.add(rightBud.group);
    scene.add(pairPivot);

    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.65;

    controls.addEventListener('start', () => {
      userInteractingRef.current = true;
    });
    controls.addEventListener('end', () => {
      userInteractingRef.current = false;
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setStatus('fallback');
    };
    const handleContextRestored = () => {
      setStatus('ready');
    };
    canvas.addEventListener('webglcontextlost', handleContextLost);
    canvas.addEventListener('webglcontextrestored', handleContextRestored);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    container.addEventListener('pointermove', onPointerMove, { passive: true });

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
    let firstFrameDrawn = false;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current || !firstFrameDrawn) {
        const { preset: activePreset, zoomClose: isZoom } = stateRef.current;
        const scrollP = scrollProgressRef.current;

        // Scroll-driven dynamic lighting color shift (deep violet -> electric purple -> magenta highlight)
        if (scrollP < 0.5) {
          _dynColor.copy(COLOR_STAGE_A).lerp(COLOR_STAGE_B, scrollP * 2);
        } else {
          _dynColor.copy(COLOR_STAGE_B).lerp(COLOR_STAGE_C, (scrollP - 0.5) * 2);
        }
        violetBack.color.copy(_dynColor);
        pedestal.ringMat.color.copy(_dynColor);
        pedestal.ringMat.emissive.copy(_dynColor);

        // Smooth camera zoom driven by scroll + manual close-up toggle
        if (!userInteractingRef.current) {
          const scrollZoomOffset = Math.sin(scrollP * Math.PI) * 0.65;
          const targetZ = isZoom ? 4.15 : 4.95 - scrollZoomOffset;
          const targetY = isZoom ? 0.56 : 0.72 - scrollP * 0.14;
          camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 4.5, delta);
          camera.position.y = THREE.MathUtils.damp(camera.position.y, targetY, 4.5, delta);
        }

        // Scroll-coupled 360 rotation + preset poses
        const scrollSpin = scrollP * Math.PI * 1.25;
        let targetLeftRotY = 0.48 + elapsed * 0.42 + scrollSpin;
        let targetRightRotY = -0.52 - elapsed * 0.36 - scrollSpin;
        let targetLeftRotX = 0.18;
        let targetRightRotX = -0.14;

        if (activePreset === 'vents') {
          targetLeftRotY = 0.1 + Math.sin(elapsed * 0.5) * 0.35 + scrollSpin * 0.35;
          targetRightRotY = -0.1 - Math.sin(elapsed * 0.5) * 0.35 - scrollSpin * 0.35;
          targetLeftRotX = 0.45;
          targetRightRotX = 0.45;
        } else if (activePreset === 'tips') {
          targetLeftRotY = 1.35 + Math.sin(elapsed * 0.5) * 0.25 + scrollSpin * 0.35;
          targetRightRotY = -1.35 - Math.sin(elapsed * 0.5) * 0.25 - scrollSpin * 0.35;
          targetLeftRotX = -0.15;
          targetRightRotX = -0.15;
        }

        leftBud.group.rotation.y = THREE.MathUtils.damp(
          leftBud.group.rotation.y,
          targetLeftRotY,
          4.5,
          delta,
        );
        rightBud.group.rotation.y = THREE.MathUtils.damp(
          rightBud.group.rotation.y,
          targetRightRotY,
          4.5,
          delta,
        );
        leftBud.group.rotation.x = THREE.MathUtils.damp(
          leftBud.group.rotation.x,
          targetLeftRotX,
          4.5,
          delta,
        );
        rightBud.group.rotation.x = THREE.MathUtils.damp(
          rightBud.group.rotation.x,
          targetRightRotX,
          4.5,
          delta,
        );

        leftBud.group.position.y = 0.62 + Math.sin(elapsed * 1.4) * 0.065;
        rightBud.group.position.y = 0.24 + Math.cos(elapsed * 1.4) * 0.065;

        // Interactive mouse parallax
        pairPivot.rotation.x = THREE.MathUtils.damp(
          pairPivot.rotation.x,
          pointerRef.current.y * 0.14,
          5,
          delta,
        );
        pairPivot.rotation.y = THREE.MathUtils.damp(
          pairPivot.rotation.y,
          pointerRef.current.x * 0.22,
          5,
          delta,
        );

        haloRig.update(elapsed);
        controls.update();
        renderer.render(scene, camera);

        if (!firstFrameDrawn) {
          firstFrameDrawn = true;
          setStatus('ready');
        }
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
      container.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      haloRig.dispose();
      disposeHierarchy(pedestal.group);
      disposeHierarchy(pairPivot);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="relative w-full h-full min-h-[420px] lg:min-h-[560px] select-none">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#06030C]/80 z-10 pointer-events-none">
          <div className="w-10 h-10 rounded-full border-2 border-purple-500/20 border-t-purple-400 animate-spin" />
          <span className="mt-3 text-xs tracking-widest uppercase text-purple-200/70">
            Loading Dual 3D Earbuds
          </span>
        </div>
      )}

      {status === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-48 h-48 rounded-full border border-purple-500/30 bg-purple-950/20 flex items-center justify-center shadow-[0_0_60px_rgba(168,85,247,0.25)]">
            <span className="text-sm font-display text-purple-200">Dual Acoustic Drivers</span>
          </div>
        </div>
      )}
    </div>
  );
};
