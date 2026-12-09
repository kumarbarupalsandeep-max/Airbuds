import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FinishId, PRODUCT_FINISHES } from '../types/product';
import { createChargingCaseModel, updateCaseFinish, ChargingCaseRefs } from '../three/airpodsModel';
import { createParticleHaloRig } from '../three/particleField';
import {
  afterDraw,
  applyStudioEnvironment,
  createContactShadowTexture,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  isWebGLAvailable,
} from '../three/webglUtils';

interface HeroScene3DProps {
  finishId: FinishId;
  exploded: boolean;
  lidOpen: boolean;
  scrollProgressRef: React.MutableRefObject<number>;
}

export const HeroScene3D: React.FC<HeroScene3DProps> = ({
  finishId,
  exploded,
  lidOpen,
  scrollProgressRef,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const caseRefsRef = useRef<ChargingCaseRefs | null>(null);
  const stateRef = useRef({ exploded, lidOpen, finishId });
  const pointerRef = useRef({ x: 0, y: 0 });
  const visibleRef = useRef(true);

  useEffect(() => {
    stateRef.current = { exploded, lidOpen, finishId };
    if (caseRefsRef.current) {
      updateCaseFinish(caseRefsRef.current, PRODUCT_FINISHES[finishId]);
    }
  }, [exploded, lidOpen, finishId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setStatus('fallback');
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 560;

    const renderer = createStudioRenderer(width, height, isSoftwareGl);
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', 'Interactive 3D AirPods Pro charging case and earbuds');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0.2, 0.72, 4.95);

    const envTex = applyStudioEnvironment(renderer, scene);

    // Three-point studio lighting + mouse-following interactive purple spotlight
    const hemi = new THREE.HemisphereLight(0xd8b4fe, 0x160926, 0.78);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff5ff, 1.85);
    keyLight.position.set(3.2, 4.8, 3.8);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 14;
      keyLight.shadow.camera.left = -2.5;
      keyLight.shadow.camera.right = 2.5;
      keyLight.shadow.camera.top = 2.5;
      keyLight.shadow.camera.bottom = -2.5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimPurple = new THREE.PointLight(0xa855f7, 8.5, 11, 2);
    rimPurple.position.set(-2.6, 1.4, -1.8);
    scene.add(rimPurple);

    const rimRight = new THREE.PointLight(0xc084fc, 6.2, 10, 2);
    rimRight.position.set(2.5, 0.9, -1.5);
    scene.add(rimRight);

    // Subtle mouse-following purple highlight light
    const mouseLight = new THREE.PointLight(0xd8b4fe, 5.2, 7.5, 2);
    mouseLight.position.set(0, 0.8, 2.4);
    scene.add(mouseLight);

    // Hero AirPods Pro Case + Earbuds Group
    const heroPivot = new THREE.Group();
    const caseRefs = createChargingCaseModel(PRODUCT_FINISHES[stateRef.current.finishId]);
    caseRefsRef.current = caseRefs;
    caseRefs.group.position.set(0, -0.08, 0);
    heroPivot.add(caseRefs.group);
    scene.add(heroPivot);

    // Ground contact shadow beneath floating case
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 2.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.98;
    scene.add(shadowPlane);

    // Glowing particle & rear circular neon ring rig
    const haloRig = createParticleHaloRig({
      particleCount: 150,
      spreadRadius: 2.9,
      ringRadii: [],
      ringColor: 0xa855f7,
      includeBackHalo: true,
    });
    haloRig.group.position.set(0, 0.08, -0.72);
    scene.add(haloRig.group);

    // OrbitControls (zoom disabled so page scroll stays seamless)
    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.85;
    controls.minPolarAngle = Math.PI * 0.28;
    controls.maxPolarAngle = Math.PI * 0.62;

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
    window.addEventListener('pointermove', onPointerMove, { passive: true });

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
    let lidAngle = -Math.PI * 0.54;
    let budLift = 0.48;

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current || !firstFrameDrawn) {
        const { exploded: isExp, lidOpen: isLid } = stateRef.current;
        const scrollP = scrollProgressRef.current;

        // Smooth lid articulation
        const targetLid = isLid ? -Math.PI * 0.55 : -0.02;
        lidAngle = THREE.MathUtils.damp(lidAngle, targetLid, 6, delta);
        caseRefs.lidPivot.rotation.x = lidAngle;

        // Smooth earbud floating lift above cradle + scroll rise
        const targetLift = (isExp && isLid ? 0.92 : isLid ? 0.48 : 0.24) + scrollP * 0.32;
        budLift = THREE.MathUtils.damp(budLift, targetLift, 5.5, delta);

        const floatLeft = Math.sin(elapsed * 1.45) * 0.045;
        const floatRight = Math.sin(elapsed * 1.45 + 1.1) * 0.045;

        caseRefs.leftBud.group.position.y = budLift + (isLid ? floatLeft : 0);
        caseRefs.rightBud.group.position.y = budLift + (isLid ? floatRight : 0);

        const targetX = (isExp && isLid ? 0.62 : 0.46) + scrollP * 0.14;
        caseRefs.leftBud.group.position.x = THREE.MathUtils.damp(
          caseRefs.leftBud.group.position.x,
          -targetX,
          5.5,
          delta,
        );
        caseRefs.rightBud.group.position.x = THREE.MathUtils.damp(
          caseRefs.rightBud.group.position.x,
          targetX,
          5.5,
          delta,
        );

        // Mouse-following dynamic 3D lighting
        mouseLight.position.x = THREE.MathUtils.damp(
          mouseLight.position.x,
          pointerRef.current.x * 2.8,
          6,
          delta,
        );
        mouseLight.position.y = THREE.MathUtils.damp(
          mouseLight.position.y,
          -pointerRef.current.y * 1.8 + 0.6,
          6,
          delta,
        );

        // Gentle floating case bob + pointer parallax + scroll rotation
        heroPivot.position.y = Math.sin(elapsed * 1.1) * 0.065 - scrollP * 0.18;
        heroPivot.rotation.x = THREE.MathUtils.damp(
          heroPivot.rotation.x,
          pointerRef.current.y * 0.09 + scrollP * 0.15,
          4,
          delta,
        );
        heroPivot.rotation.y = THREE.MathUtils.damp(
          heroPivot.rotation.y,
          pointerRef.current.x * 0.18 + Math.sin(elapsed * 0.35) * 0.12 + scrollP * 0.85,
          4,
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
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      haloRig.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      shadowTex.dispose();
      disposeHierarchy(heroPivot);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div className="relative w-full h-full min-h-[400px] lg:min-h-[540px] select-none">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {status === 'loading' && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center bg-[#06030C]/80 z-10 pointer-events-none"
          aria-live="polite"
        >
          <div className="w-12 h-12 rounded-full border-2 border-purple-500/20 border-t-purple-400 animate-spin" />
          <span className="mt-3 text-xs tracking-widest uppercase text-purple-200/70">
            Initializing 3D Acoustic Stage
          </span>
        </div>
      )}

      {status === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-56 h-56 rounded-full bg-gradient-to-br from-purple-600/30 via-violet-900/20 to-transparent border border-purple-400/25 flex items-center justify-center shadow-[0_0_80px_rgba(168,85,247,0.3)]">
            <svg
              viewBox="0 0 120 120"
              className="w-32 h-32 text-purple-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <rect x="24" y="34" width="72" height="58" rx="22" />
              <path d="M24 52 H96" />
              <circle cx="60" cy="68" r="2.5" fill="currentColor" />
            </svg>
          </div>
          <p className="mt-4 text-sm text-purple-200/75">
            Interactive 3D preview unavailable in this environment
          </p>
        </div>
      )}
    </div>
  );
};
