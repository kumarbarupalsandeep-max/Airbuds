import * as THREE from 'three';
import { ProductFinish } from '../types/product';

/**
 * Creates a smooth, continuous-curvature rounded box geometry (super-rounded polycarbonate shell)
 * by subdividing a box and projecting vertices onto an exact rounded-box signed distance surface.
 */
function createRoundedShellGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
  segments = 24,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(width, height, depth, segments, segments, segments);
  const pos = geo.attributes.position;
  const halfW = width * 0.5 - radius;
  const halfH = height * 0.5 - radius;
  const halfD = depth * 0.5 - radius;

  const v = new THREE.Vector3();
  const clamped = new THREE.Vector3();
  const dir = new THREE.Vector3();

  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    clamped.set(
      THREE.MathUtils.clamp(v.x, -halfW, halfW),
      THREE.MathUtils.clamp(v.y, -halfH, halfH),
      THREE.MathUtils.clamp(v.z, -halfD, halfD),
    );
    dir.subVectors(v, clamped);
    const len = dir.length();
    if (len > 1e-6) {
      dir.multiplyScalar(radius / len);
      v.addVectors(clamped, dir);
      pos.setXYZ(i, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted half-shell (open top or open bottom) for realistic case lip + cavity.
 */
function createCaseHalfShell(
  width: number,
  height: number,
  depth: number,
  radius: number,
  openSide: 'top' | 'bottom',
  segments = 28,
): THREE.BufferGeometry {
  const geo = createRoundedShellGeometry(width, height * 2, depth, radius, segments);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (openSide === 'top' && y > 0) {
      pos.setY(i, 0);
    } else if (openSide === 'bottom' && y < 0) {
      pos.setY(i, 0);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

export interface EarbudRefs {
  group: THREE.Group;
  shellMat: THREE.MeshPhysicalMaterial;
  tipMat: THREE.MeshPhysicalMaterial;
  metalMat: THREE.MeshStandardMaterial;
}

/**
 * Builds an anatomical 9-part procedural AirPod Pro earbud (Left or Right).
 */
export function createEarbudModel(
  side: 'L' | 'R',
  finish: ProductFinish,
): EarbudRefs {
  const mirror = side === 'L' ? 1 : -1;
  const group = new THREE.Group();
  group.name = `AirPod_${side}`;

  // Material palette with deliberate roughness contrast (>= 0.45 delta between glossy shell & silicone tip)
  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.shellHex),
    roughness: 0.14,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    reflectivity: 0.9,
    envMapIntensity: 1.3,
  });

  const tipMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.tipHex),
    roughness: 0.68,
    metalness: 0.0,
    sheen: 0.45,
    sheenRoughness: 0.55,
    sheenColor: new THREE.Color(0xffffff),
    envMapIntensity: 0.7,
  });

  const ventMat = new THREE.MeshStandardMaterial({
    color: 0x0b0714,
    roughness: 0.85,
    metalness: 0.15,
  });

  const sensorMat = new THREE.MeshPhysicalMaterial({
    color: 0x07040d,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.metalHex),
    metalness: 0.96,
    roughness: 0.12,
    envMapIntensity: 1.5,
  });

  // 1. Acoustic head housing (ergonomic sculpted ovoid shell)
  const headGroup = new THREE.Group();
  const headGeo = new THREE.SphereGeometry(0.24, 36, 28);
  headGeo.scale(1.12, 1.02, 0.92);
  const headMesh = new THREE.Mesh(headGeo, shellMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  // 2. Organic concha bridge / stem shoulder fillet
  const shoulderGeo = new THREE.SphereGeometry(0.145, 28, 20);
  shoulderGeo.scale(0.95, 1.35, 0.88);
  const shoulderMesh = new THREE.Mesh(shoulderGeo, shellMat);
  shoulderMesh.position.set(mirror * -0.1, -0.14, 0.02);
  shoulderMesh.rotation.z = mirror * -0.28;
  shoulderMesh.castShadow = true;
  headGroup.add(shoulderMesh);

  // 3. Angled acoustic nozzle leading toward the ear canal
  const nozzleGeo = new THREE.CylinderGeometry(0.088, 0.135, 0.16, 28);
  const nozzleMesh = new THREE.Mesh(nozzleGeo, shellMat);
  nozzleMesh.position.set(mirror * 0.2, 0.02, 0.06);
  nozzleMesh.rotation.z = mirror * -Math.PI * 0.42;
  nozzleMesh.rotation.y = mirror * 0.18;
  nozzleMesh.castShadow = true;
  headGroup.add(nozzleMesh);

  // 4. Sculpted flared silicone ear tip (LatheGeometry profile)
  const tipPoints = [
    new THREE.Vector2(0.052, 0.0),
    new THREE.Vector2(0.105, 0.015),
    new THREE.Vector2(0.142, 0.055),
    new THREE.Vector2(0.148, 0.105),
    new THREE.Vector2(0.126, 0.155),
    new THREE.Vector2(0.088, 0.185),
    new THREE.Vector2(0.058, 0.185),
    new THREE.Vector2(0.048, 0.12),
    new THREE.Vector2(0.045, 0.02),
  ];
  const tipGeo = new THREE.LatheGeometry(tipPoints, 32);
  tipGeo.scale(1.06, 1.0, 0.94); // Subtle oval cross-section like real AirPods Pro tips
  const tipMesh = new THREE.Mesh(tipGeo, tipMat);
  tipMesh.position.set(mirror * 0.25, 0.032, 0.072);
  tipMesh.rotation.z = mirror * -Math.PI * 0.42;
  tipMesh.rotation.y = mirror * 0.18;
  tipMesh.castShadow = true;
  headGroup.add(tipMesh);

  // 5. Recessed dark acoustic ear-tip mesh core
  const innerBoreGeo = new THREE.CylinderGeometry(0.046, 0.046, 0.02, 20);
  const innerBoreMesh = new THREE.Mesh(innerBoreGeo, ventMat);
  innerBoreMesh.position.set(mirror * 0.365, 0.06, 0.095);
  innerBoreMesh.rotation.z = mirror * -Math.PI * 0.42;
  innerBoreMesh.rotation.y = mirror * 0.18;
  headGroup.add(innerBoreMesh);

  // 6. Signature outer elongated black acoustic vent grille (curved capsule)
  const outerVentGeo = new THREE.CapsuleGeometry(0.028, 0.115, 8, 16);
  outerVentGeo.scale(1.0, 1.0, 0.45);
  const outerVentMesh = new THREE.Mesh(outerVentGeo, ventMat);
  outerVentMesh.position.set(mirror * -0.04, 0.165, 0.155);
  outerVentMesh.rotation.set(-0.55, mirror * -0.25, mirror * 0.72);
  headGroup.add(outerVentMesh);

  // 7. Inner pressure-equalizing vent grille + optical skin-detect sensor
  const innerVentGeo = new THREE.CapsuleGeometry(0.022, 0.065, 6, 12);
  innerVentGeo.scale(1.0, 1.0, 0.4);
  const innerVentMesh = new THREE.Mesh(innerVentGeo, ventMat);
  innerVentMesh.position.set(mirror * 0.06, 0.155, -0.14);
  innerVentMesh.rotation.set(0.45, mirror * 0.3, mirror * -0.5);
  headGroup.add(innerVentMesh);

  const sensorGeo = new THREE.CylinderGeometry(0.024, 0.024, 0.012, 16);
  const sensorMesh = new THREE.Mesh(sensorGeo, sensorMat);
  sensorMesh.position.set(mirror * 0.05, -0.05, -0.205);
  sensorMesh.rotation.x = Math.PI * 0.5;
  headGroup.add(sensorMesh);

  // 8. Coaxial tapered force-sensor stem + chrome collar + mic cap
  const stemGroup = new THREE.Group();
  stemGroup.position.set(mirror * -0.14, -0.12, 0.035);
  stemGroup.rotation.z = mirror * -0.15;
  stemGroup.rotation.x = 0.06;

  const stemPoints = [
    new THREE.Vector2(0.0, -0.56),
    new THREE.Vector2(0.066, -0.56),
    new THREE.Vector2(0.072, -0.52),
    new THREE.Vector2(0.078, -0.18),
    new THREE.Vector2(0.09, -0.02),
    new THREE.Vector2(0.0, 0.0),
  ];
  const stemGeo = new THREE.LatheGeometry(stemPoints, 28);
  const stemMesh = new THREE.Mesh(stemGeo, shellMat);
  stemMesh.castShadow = true;
  stemGroup.add(stemMesh);

  // 9. Polished metallic charging ring & bottom mic cap coaxially mounted on stem tip
  const ringGeo = new THREE.CylinderGeometry(0.067, 0.063, 0.032, 24);
  const ringMesh = new THREE.Mesh(ringGeo, metalMat);
  ringMesh.position.set(0, -0.576, 0);
  stemGroup.add(ringMesh);

  const capGeo = new THREE.SphereGeometry(0.059, 20, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5);
  const capMesh = new THREE.Mesh(capGeo, ventMat);
  capMesh.position.set(0, -0.59, 0);
  stemGroup.add(capMesh);

  headGroup.add(stemGroup);

  group.add(headGroup);
  return { group, shellMat, tipMat, metalMat };
}

export interface ChargingCaseRefs {
  group: THREE.Group;
  lidPivot: THREE.Group;
  leftBud: EarbudRefs;
  rightBud: EarbudRefs;
  shellMat: THREE.MeshPhysicalMaterial;
  cradleMat: THREE.MeshStandardMaterial;
  metalMat: THREE.MeshStandardMaterial;
  ledMat: THREE.MeshStandardMaterial;
}

/**
 * Builds the articulated 10-part AirPods Pro MagSafe USB-C Charging Case with seated earbuds.
 */
export function createChargingCaseModel(finish: ProductFinish): ChargingCaseRefs {
  const group = new THREE.Group();
  group.name = 'AirPodsPro_Case';

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.shellHex),
    roughness: 0.16,
    metalness: 0.04,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    reflectivity: 0.92,
    envMapIntensity: 1.35,
  });

  const cradleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.cradleHex),
    roughness: 0.52,
    metalness: 0.06,
    envMapIntensity: 0.7,
  });

  const metalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finish.metalHex),
    metalness: 0.96,
    roughness: 0.14,
    envMapIntensity: 1.5,
  });

  const portDarkMat = new THREE.MeshStandardMaterial({
    color: 0x0c0714,
    roughness: 0.75,
    metalness: 0.25,
  });

  const ledMat = new THREE.MeshStandardMaterial({
    color: 0xf5f3ff,
    emissive: new THREE.Color(0xe9d5ff),
    emissiveIntensity: 2.2,
    roughness: 0.2,
  });

  // Case dimensions (proportions faithful to AirPods Pro 2 USB-C case)
  const W = 2.02;
  const H_LOWER = 0.72;
  const H_UPPER = 0.36;
  const D = 0.78;
  const R = 0.34;

  // 1. Lower sculpted chassis
  const lowerGeo = createCaseHalfShell(W, H_LOWER, D, R, 'top', 28);
  const lowerMesh = new THREE.Mesh(lowerGeo, shellMat);
  lowerMesh.position.set(0, 0.12, 0);
  lowerMesh.castShadow = true;
  lowerMesh.receiveShadow = true;
  group.add(lowerMesh);

  // 2. Recessed matte interior cradle deck
  const deckGeo = createRoundedShellGeometry(W - 0.14, 0.06, D - 0.14, R - 0.07, 18);
  const deckMesh = new THREE.Mesh(deckGeo, cradleMat);
  deckMesh.position.set(0, 0.105, 0);
  deckMesh.receiveShadow = true;
  group.add(deckMesh);

  // 3. Dual recessed earbud cradle wells (Left & Right)
  const wellGeo = new THREE.CylinderGeometry(0.18, 0.14, 0.06, 24);
  for (const xOffset of [-0.46, 0.46]) {
    const well = new THREE.Mesh(wellGeo, portDarkMat);
    well.position.set(xOffset, 0.12, 0.01);
    group.add(well);

    const collar = new THREE.Mesh(
      new THREE.TorusGeometry(0.165, 0.016, 10, 28),
      cradleMat,
    );
    collar.rotation.x = Math.PI / 2;
    collar.position.set(xOffset, 0.142, 0.01);
    group.add(collar);
  }

  // 4. Center divider ridge between Left and Right wells
  const dividerGeo = createRoundedShellGeometry(0.28, 0.08, D - 0.22, 0.06, 10);
  const dividerMesh = new THREE.Mesh(dividerGeo, cradleMat);
  dividerMesh.position.set(0, 0.14, 0);
  group.add(dividerMesh);

  // 5. Front glowing status LED diffuser
  const ledGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.02, 16);
  ledGeo.rotateX(Math.PI / 2);
  const ledMesh = new THREE.Mesh(ledGeo, ledMat);
  ledMesh.position.set(0, -0.14, D * 0.5 - 0.002);
  group.add(ledMesh);

  // 6. Rear brushed metallic hinge
  const hingeGeo = createRoundedShellGeometry(0.92, 0.11, 0.055, 0.022, 12);
  const hingeMesh = new THREE.Mesh(hingeGeo, metalMat);
  hingeMesh.position.set(0, 0.12, -D * 0.5 + 0.015);
  group.add(hingeMesh);

  // 7. Bottom USB-C metallic trim & port recess
  const usbRingGeo = createRoundedShellGeometry(0.32, 0.025, 0.12, 0.04, 12);
  const usbRingMesh = new THREE.Mesh(usbRingGeo, metalMat);
  usbRingMesh.position.set(0, -H_LOWER + 0.12, 0);
  group.add(usbRingMesh);

  const usbInnerGeo = createRoundedShellGeometry(0.26, 0.03, 0.08, 0.025, 8);
  const usbInnerMesh = new THREE.Mesh(usbInnerGeo, portDarkMat);
  usbInnerMesh.position.set(0, -H_LOWER + 0.118, 0);
  group.add(usbInnerMesh);

  // 8. Side lanyard metallic anchor
  const lanyardGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.03, 18);
  lanyardGeo.rotateZ(Math.PI / 2);
  const lanyardMesh = new THREE.Mesh(lanyardGeo, metalMat);
  lanyardMesh.position.set(W * 0.5 - 0.008, -0.18, 0);
  group.add(lanyardMesh);

  // 9. Articulated upper lid pivoted at the rear hinge seam
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.125, -D * 0.5 + 0.06);
  lidPivot.rotation.x = -Math.PI * 0.54; // Open ~97 degrees like reference visual

  const upperGeo = createCaseHalfShell(W, H_UPPER, D, R, 'bottom', 28);
  const upperMesh = new THREE.Mesh(upperGeo, shellMat);
  upperMesh.position.set(0, 0, D * 0.5 - 0.06);
  upperMesh.castShadow = true;
  lidPivot.add(upperMesh);

  // Inner lid sculpted lining with dual recessed earbud dome pockets
  const lidLinerGeo = createRoundedShellGeometry(W - 0.16, 0.04, D - 0.16, R - 0.08, 16);
  const lidLinerMesh = new THREE.Mesh(lidLinerGeo, cradleMat);
  lidLinerMesh.position.set(0, 0.01, D * 0.5 - 0.06);
  lidPivot.add(lidLinerMesh);

  for (const xOffset of [-0.44, 0.44]) {
    const pocket = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.19, 0.045, 24),
      portDarkMat,
    );
    pocket.scale.set(1.1, 1, 0.92);
    pocket.position.set(xOffset, 0.025, D * 0.5 - 0.06);
    lidPivot.add(pocket);
  }

  group.add(lidPivot);

  // 10. Seated Left & Right AirPods Pro inside the cradle
  const leftBud = createEarbudModel('L', finish);
  leftBud.group.position.set(-0.46, 0.36, 0.01);
  leftBud.group.rotation.set(0.06, -0.18, 0.24);
  leftBud.group.scale.setScalar(1.06);
  group.add(leftBud.group);

  const rightBud = createEarbudModel('R', finish);
  rightBud.group.position.set(0.46, 0.36, 0.01);
  rightBud.group.rotation.set(0.06, 0.18, -0.24);
  rightBud.group.scale.setScalar(1.06);
  group.add(rightBud.group);

  return {
    group,
    lidPivot,
    leftBud,
    rightBud,
    shellMat,
    cradleMat,
    metalMat,
    ledMat,
  };
}

/**
 * Updates material colors smoothly when user switches AirPods Pro finish.
 */
export function updateCaseFinish(refs: ChargingCaseRefs, finish: ProductFinish): void {
  const applyEarbud = (eb: EarbudRefs) => {
    eb.shellMat.color.set(finish.shellHex);
    eb.tipMat.color.set(finish.tipHex);
    eb.metalMat.color.set(finish.metalHex);
  };
  refs.shellMat.color.set(finish.shellHex);
  refs.cradleMat.color.set(finish.cradleHex);
  refs.metalMat.color.set(finish.metalHex);
  applyEarbud(refs.leftBud);
  applyEarbud(refs.rightBud);
}

/**
 * Builds the sleek tiered dark metallic pedestal with glowing neon purple halo ring
 * seen in Sections 3 and 5 of the reference design.
 */
export function createNeonPedestal(
  topRadius = 1.65,
  height = 0.42,
  emissiveHex = '#A855F7',
): { group: THREE.Group; ringMat: THREE.MeshStandardMaterial } {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0x110b1d,
    roughness: 0.28,
    metalness: 0.72,
    clearcoat: 0.75,
    clearcoatRoughness: 0.2,
    envMapIntensity: 1.2,
  });

  const stepMat = new THREE.MeshPhysicalMaterial({
    color: 0x19102b,
    roughness: 0.2,
    metalness: 0.85,
    clearcoat: 0.9,
    clearcoatRoughness: 0.14,
  });

  const ringMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(emissiveHex),
    emissive: new THREE.Color(emissiveHex),
    emissiveIntensity: 2.6,
    roughness: 0.2,
  });

  // Lower base plinth
  const baseGeo = new THREE.CylinderGeometry(topRadius, topRadius * 1.05, height, 64);
  const baseMesh = new THREE.Mesh(baseGeo, bodyMat);
  baseMesh.position.y = -height * 0.5;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Upper beveled deck
  const upperGeo = new THREE.CylinderGeometry(topRadius * 0.82, topRadius * 0.85, height * 0.26, 64);
  const upperMesh = new THREE.Mesh(upperGeo, stepMat);
  upperMesh.position.y = height * 0.12;
  upperMesh.receiveShadow = true;
  group.add(upperMesh);

  // Glowing neon perimeter torus around the plinth edge
  const rimGeo = new THREE.TorusGeometry(topRadius * 0.99, 0.018, 16, 96);
  const rimMesh = new THREE.Mesh(rimGeo, ringMat);
  rimMesh.rotation.x = Math.PI / 2;
  rimMesh.position.y = -0.01;
  group.add(rimMesh);

  // Inner subtle luminous ring
  const innerRimGeo = new THREE.TorusGeometry(topRadius * 0.835, 0.009, 12, 96);
  const innerRimMesh = new THREE.Mesh(innerRimGeo, ringMat);
  innerRimMesh.rotation.x = Math.PI / 2;
  innerRimMesh.position.y = height * 0.25;
  group.add(innerRimMesh);

  return { group, ringMat };
}
