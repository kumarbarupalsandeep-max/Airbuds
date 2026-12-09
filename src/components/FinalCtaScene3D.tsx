import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { FinishId, PRODUCT_FINISHES } from '../types/product';
import {
  ChargingCaseRefs,
  createChargingCaseModel,
  createNeonPedestal,
  updateCaseFinish,
} from '../three/airpodsModel';
import { createParticleHaloRig } from '../three/particleField';
import {
  afterDraw,
  applyStudioEnvironment,
  createStudioRenderer,
  detectSoftwareWebGL,
  disposeHierarchy,
  isWebGLAvailable,
} from '../three/webglUtils';

interface FinalCtaScene3DProps {
  finishId: FinishId;
}

export const FinalCtaScene3D: React.FC<FinalCtaScene3DProps> = ({ finishId }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading');
  const caseRefsRef = useRef<ChargingCaseRefs | null>(null);
  const finishRef = useRef(finishId);
  const visibleRef = useRef(true);

  useEffect(() => {
    finishRef.current = finishId;
    if (caseRefsRef.current) {
      updateCaseFinish(caseRefsRef.current, PRODUCT_FINISHES[finishId]);
    }
  }, [finishId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    if (!isWebGLAvailable()) {
      setStatus('fallback');
      return;
    }

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || 640;
    const height = container.clientHeight || 480;

    const renderer = createStudioRenderer(width, height, isSoftwareGl);
    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-label', '3D AirPods Pro charging case and floating earbuds on rotating pedestal');
    container.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.96, 4.95);

    const envTex = applyStudioEnvironment(renderer, scene);

    const hemi = new THREE.HemisphereLight(0xd8b4fe, 0x10071e, 0.8);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.9);
    keyLight.position.set(2.5, 4.5, 3.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.bias = -0.0005;
    }
    scene.add(keyLight);

    const backPurple = new THREE.PointLight(0xa855f7, 8.5, 10, 2);
    backPurple.position.set(0, 1.15, -2.1);
    scene.add(backPurple);

    const frontAccent = new THREE.PointLight(0xc084fc, 3.2, 8, 2);
    frontAccent.position.set(-1.8, 0.8, 2.2);
    scene.add(frontAccent);

    const turntableGroup = new THREE.Group();

    const pedestal = createNeonPedestal(1.62, 0.36, '#A855F7');
    pedestal.group.position.set(0, -0.82, 0);
    turntableGroup.add(pedestal.group);

    const caseRefs = createChargingCaseModel(PRODUCT_FINISHES[finishRef.current]);
    caseRefsRef.current = caseRefs;
    caseRefs.group.position.set(0, -0.06, 0);
    caseRefs.group.scale.setScalar(1.06);
    // Elevate floating earbuds gracefully above the open cradle
    caseRefs.leftBud.group.position.set(-0.68, 0.72, 0.08);
    caseRefs.rightBud.group.position.set(0.68, 0.72, 0.08);
    turntableGroup.add(caseRefs.group);

    scene.add(turntableGroup);

    // Subtle animated background particles & rear aura
    const haloRig = createParticleHaloRig({
      particleCount: 130,
      spreadRadius: 2.8,
      ringRadii: [],
      ringColor: 0xa855f7,
      includeBackHalo: true,
    });
    haloRig.group.position.set(0, 0.15, -0.85);
    scene.add(haloRig.group);

    const controls = new OrbitControls(camera, canvas);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 1.05;
    controls.minPolarAngle = Math.PI * 0.25;
    controls.maxPolarAngle = Math.PI * 0.56;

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
      const elapsed = clock.getElapsedTime();

      if (visibleRef.current || !firstFrameDrawn) {
        turntableGroup.rotation.y = elapsed * 0.24;
        caseRefs.leftBud.group.position.y = 0.72 + Math.sin(elapsed * 1.45) * 0.06;
        caseRefs.rightBud.group.position.y = 0.72 + Math.cos(elapsed * 1.45) * 0.06;
        caseRefs.leftBud.group.rotation.y = -0.18 + Math.sin(elapsed * 0.8) * 0.14;
        caseRefs.rightBud.group.rotation.y = 0.18 - Math.sin(elapsed * 0.8) * 0.14;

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
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      controls.dispose();
      haloRig.dispose();
      disposeHierarchy(turntableGroup);
      envTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-full min-h-[380px] lg:min-h-[480px] select-none">
      <div
        ref={mountRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
      />

      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#06030C]/80 z-10 pointer-events-none">
          <div className="w-10 h-10 rounded-full border-2 border-purple-500/20 border-t-purple-400 animate-spin" />
        </div>
      )}

      {status === 'fallback' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
          <div className="w-44 h-44 rounded-full border border-purple-500/30 bg-purple-950/20 flex items-center justify-center">
            <span className="text-sm font-display text-purple-200">AirPods Pro Case</span>
          </div>
        </div>
      )}
    </div>
  );
};
