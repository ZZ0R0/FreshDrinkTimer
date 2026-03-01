/**
 * 3D model builders for FreshDrinkTimer — real Three.js geometry
 * All models use orange wireframe/edge style on transparent background
 */
import * as THREE from 'three';

const ORANGE = 0xFF8C00;
const ORANGE_DIM = 0xFF6200;

// Shared materials
function edgeMat(opacity = 0.9): THREE.LineBasicMaterial {
  return new THREE.LineBasicMaterial({
    color: ORANGE,
    transparent: true,
    opacity,
  });
}

function solidMat(opacity = 0.25): THREE.MeshPhongMaterial {
  return new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity,
    side: THREE.DoubleSide,
    shininess: 80,
    emissive: ORANGE_DIM,
    emissiveIntensity: 0.15,
  });
}

/** Add wireframe mesh + visible edge lines for clean look */
function addWireframeEdges(group: THREE.Group, geometry: THREE.BufferGeometry, position?: THREE.Vector3, rotation?: THREE.Euler) {
  const mesh = new THREE.Mesh(geometry, solidMat(0.12));
  if (position) mesh.position.copy(position);
  if (rotation) mesh.rotation.copy(rotation);
  group.add(mesh);

  const edges = new THREE.EdgesGeometry(geometry, 15);
  const line = new THREE.LineSegments(edges, edgeMat(0.85));
  if (position) line.position.copy(position);
  if (rotation) line.rotation.copy(rotation);
  group.add(line);
}

// ─── CONTAINERS ──────────────────────────────────────────────

/** Build a can (cylinder with pull-tab on top) */
export function buildCan(volumeCl: number): THREE.Group {
  const group = new THREE.Group();
  // Scale height by volume (33cl base)
  const baseH = 1.6;
  const scale = volumeCl / 33;
  const h = baseH * Math.pow(scale, 0.5);
  const r = 0.45 * Math.pow(scale, 0.25);

  // Main body
  const bodyGeo = new THREE.CylinderGeometry(r, r, h, 24, 1);
  addWireframeEdges(group, bodyGeo, new THREE.Vector3(0, 0, 0));

  // Top lid — slightly larger
  const lidGeo = new THREE.CylinderGeometry(r * 1.02, r * 1.02, 0.04, 24);
  addWireframeEdges(group, lidGeo, new THREE.Vector3(0, h / 2 + 0.02, 0));

  // Bottom
  const botGeo = new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.04, 24);
  addWireframeEdges(group, botGeo, new THREE.Vector3(0, -h / 2 - 0.02, 0));

  // Pull tab (small torus on top)
  const tabGeo = new THREE.TorusGeometry(0.1, 0.02, 8, 12);
  const tabMesh = new THREE.Mesh(tabGeo, solidMat(0.4));
  tabMesh.position.set(0, h / 2 + 0.08, 0);
  tabMesh.rotation.x = Math.PI / 2;
  group.add(tabMesh);
  const tabEdges = new THREE.LineSegments(new THREE.EdgesGeometry(tabGeo, 15), edgeMat(0.9));
  tabEdges.position.copy(tabMesh.position);
  tabEdges.rotation.copy(tabMesh.rotation);
  group.add(tabEdges);

  // Volume label ring (decorative)
  const ringGeo = new THREE.TorusGeometry(r + 0.01, 0.008, 8, 32);
  const ringLine = new THREE.LineSegments(new THREE.EdgesGeometry(ringGeo, 15), edgeMat(0.4));
  ringLine.position.set(0, 0, 0);
  ringLine.rotation.x = Math.PI / 2;
  group.add(ringLine);

  group.position.y = -0.2;
  return group;
}

/** Build a bottle (lathe shape with neck) */
export function buildBottle(volumeCl: number): THREE.Group {
  const group = new THREE.Group();
  const scale = volumeCl / 33;
  const bodyH = 1.4 * Math.pow(scale, 0.45);
  const bodyR = 0.4 * Math.pow(scale, 0.25);
  const neckH = 0.6;
  const neckR = 0.12;
  const capR = 0.14;

  // Create bottle profile for LatheGeometry
  const points: THREE.Vector2[] = [];
  // Bottom
  points.push(new THREE.Vector2(0, 0));
  points.push(new THREE.Vector2(bodyR * 0.95, 0));
  points.push(new THREE.Vector2(bodyR, 0.05));
  // Body
  points.push(new THREE.Vector2(bodyR, bodyH));
  // Shoulder (smooth curve to neck)
  const steps = 8;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * Math.PI / 2;
    const x = bodyR - (bodyR - neckR) * Math.sin(angle);
    const y = bodyH + (neckH * 0.4) * (1 - Math.cos(angle));
    points.push(new THREE.Vector2(x, y));
  }
  // Neck
  points.push(new THREE.Vector2(neckR, bodyH + neckH));
  // Lip
  points.push(new THREE.Vector2(capR, bodyH + neckH));
  points.push(new THREE.Vector2(capR, bodyH + neckH + 0.08));
  points.push(new THREE.Vector2(neckR * 0.8, bodyH + neckH + 0.08));
  points.push(new THREE.Vector2(0, bodyH + neckH + 0.08));

  const latheGeo = new THREE.LatheGeometry(points, 24);
  // Center vertically
  const totalH = bodyH + neckH + 0.08;
  addWireframeEdges(group, latheGeo, new THREE.Vector3(0, -totalH / 2, 0));

  // Cap on top
  const capGeo = new THREE.CylinderGeometry(capR, capR, 0.12, 16);
  addWireframeEdges(group, capGeo, new THREE.Vector3(0, totalH / 2 + 0.04, 0));

  group.position.y = -0.3;
  return group;
}

// ─── COOLING MODES ──────────────────────────────────────────

/** Build a fridge (upright box with door, shelves, handle) */
export function buildFridge(): THREE.Group {
  const group = new THREE.Group();
  const w = 1.0, h = 2.0, d = 0.8;

  // Main body
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  addWireframeEdges(group, bodyGeo);

  // Door line (vertical split)
  const doorLineGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(w / 2, -h / 2, d / 2 + 0.001),
    new THREE.Vector3(w / 2, h / 2, d / 2 + 0.001),
  ]);
  group.add(new THREE.Line(doorLineGeo, edgeMat(0.5)));

  // Divider (freezer compartment top)
  const divGeo = new THREE.PlaneGeometry(w * 0.96, d * 0.96);
  const divMesh = new THREE.Mesh(divGeo, solidMat(0.08));
  divMesh.position.set(0, h * 0.25, 0);
  divMesh.rotation.x = Math.PI / 2;
  group.add(divMesh);
  const divEdge = new THREE.LineSegments(new THREE.EdgesGeometry(divGeo), edgeMat(0.4));
  divEdge.position.copy(divMesh.position);
  divEdge.rotation.copy(divMesh.rotation);
  group.add(divEdge);

  // Shelves
  for (const sy of [-0.15, -0.55]) {
    const shelfGeo = new THREE.PlaneGeometry(w * 0.92, d * 0.9);
    const shelf = new THREE.Mesh(shelfGeo, solidMat(0.06));
    shelf.position.set(0, sy, 0);
    shelf.rotation.x = Math.PI / 2;
    group.add(shelf);
    const se = new THREE.LineSegments(new THREE.EdgesGeometry(shelfGeo), edgeMat(0.3));
    se.position.copy(shelf.position);
    se.rotation.copy(shelf.rotation);
    group.add(se);
  }

  // Handle (front right)
  const handleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.5, 8);
  const handle = new THREE.Mesh(handleGeo, solidMat(0.5));
  handle.position.set(w / 2 + 0.04, 0, d / 2 + 0.04);
  group.add(handle);
  const he = new THREE.LineSegments(new THREE.EdgesGeometry(handleGeo, 15), edgeMat(0.8));
  he.position.copy(handle.position);
  group.add(he);

  group.position.y = -0.2;
  return group;
}

/** Build a freezer (upright box with ice crystals inside) */
export function buildFreezer(): THREE.Group {
  const group = new THREE.Group();
  const w = 1.0, h = 1.8, d = 0.8;

  // Main body
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  addWireframeEdges(group, bodyGeo);

  // Handle
  const handleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.4, 8);
  const handle = new THREE.Mesh(handleGeo, solidMat(0.5));
  handle.position.set(w / 2 + 0.04, 0, d / 2 + 0.04);
  group.add(handle);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(handleGeo, 15), edgeMat(0.8)).translateX(w / 2 + 0.04).translateZ(d / 2 + 0.04));

  // Ice crystals inside (octahedrons)
  const crystalMat = new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.4,
    emissive: ORANGE_DIM,
    emissiveIntensity: 0.3,
  });
  const positions = [
    [0, 0.3, 0], [-0.2, -0.2, 0.1], [0.25, -0.1, -0.1],
    [0.1, 0.5, 0.15], [-0.15, -0.5, -0.1], [0.2, 0.1, 0.2],
  ];
  for (const [x, y, z] of positions) {
    const cGeo = new THREE.OctahedronGeometry(0.1);
    const crystal = new THREE.Mesh(cGeo, crystalMat);
    crystal.position.set(x, y, z);
    crystal.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    group.add(crystal);
    const ce = new THREE.LineSegments(new THREE.EdgesGeometry(cGeo), edgeMat(0.6));
    ce.position.copy(crystal.position);
    ce.rotation.copy(crystal.rotation);
    group.add(ce);
  }

  // Frost indicator — snowflake particles
  const snowGeo = new THREE.BufferGeometry();
  const snowPositions = new Float32Array(30 * 3);
  for (let i = 0; i < 30; i++) {
    snowPositions[i * 3] = (Math.random() - 0.5) * w * 0.8;
    snowPositions[i * 3 + 1] = (Math.random() - 0.5) * h * 0.8;
    snowPositions[i * 3 + 2] = (Math.random() - 0.5) * d * 0.6;
  }
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({
    color: ORANGE,
    size: 0.04,
    transparent: true,
    opacity: 0.5,
  }));
  group.add(snow);

  group.position.y = -0.1;
  return group;
}

/** Build a deep/chest freezer (wide horizontal box) */
export function buildDeepFreezer(): THREE.Group {
  const group = new THREE.Group();
  const w = 1.6, h = 0.9, d = 0.7;

  // Body
  const bodyGeo = new THREE.BoxGeometry(w, h, d);
  addWireframeEdges(group, bodyGeo);

  // Lid (hinged top — slightly open)
  const lidGeo = new THREE.BoxGeometry(w * 0.98, 0.06, d * 0.96);
  const lidGroup = new THREE.Group();
  const lidMesh = new THREE.Mesh(lidGeo, solidMat(0.15));
  lidMesh.position.set(0, 0.03, -d * 0.48);
  lidGroup.add(lidMesh);
  const lidEdge = new THREE.LineSegments(new THREE.EdgesGeometry(lidGeo), edgeMat(0.8));
  lidEdge.position.copy(lidMesh.position);
  lidGroup.add(lidEdge);
  lidGroup.position.set(0, h / 2, d * 0.48);
  lidGroup.rotation.x = -0.25; // slightly open
  group.add(lidGroup);

  // Ice crystals inside
  const crystalMat2 = new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.35,
    emissive: ORANGE_DIM,
    emissiveIntensity: 0.3,
  });
  for (let i = 0; i < 10; i++) {
    const cGeo = new THREE.OctahedronGeometry(0.08 + Math.random() * 0.06);
    const crystal = new THREE.Mesh(cGeo, crystalMat2);
    crystal.position.set(
      (Math.random() - 0.5) * w * 0.7,
      (Math.random() - 0.5) * h * 0.5,
      (Math.random() - 0.5) * d * 0.5,
    );
    crystal.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    group.add(crystal);
    const ce = new THREE.LineSegments(new THREE.EdgesGeometry(cGeo), edgeMat(0.5));
    ce.position.copy(crystal.position);
    ce.rotation.copy(crystal.rotation);
    group.add(ce);
  }

  // Legs
  const legGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.2, 6);
  for (const [x, z] of [[-w / 2 + 0.1, d / 2 - 0.1], [w / 2 - 0.1, d / 2 - 0.1], [-w / 2 + 0.1, -d / 2 + 0.1], [w / 2 - 0.1, -d / 2 + 0.1]]) {
    addWireframeEdges(group, legGeo, new THREE.Vector3(x, -h / 2 - 0.1, z));
  }

  group.position.y = 0.1;
  return group;
}

// ─── TEMPERATURE SCENES ──────────────────────────────────────

/** Build a house scene (room temperature) */
export function buildHouse(): THREE.Group {
  const group = new THREE.Group();

  // Walls
  const wallGeo = new THREE.BoxGeometry(1.4, 1.0, 1.0);
  addWireframeEdges(group, wallGeo, new THREE.Vector3(0, -0.2, 0));

  // Roof (pyramid / cone)
  const roofGeo = new THREE.ConeGeometry(1.1, 0.7, 4);
  const roofPos = new THREE.Vector3(0, 0.65, 0);
  addWireframeEdges(group, roofGeo, roofPos, new THREE.Euler(0, Math.PI / 4, 0));

  // Door
  const doorGeo = new THREE.PlaneGeometry(0.3, 0.5);
  const door = new THREE.Mesh(doorGeo, solidMat(0.2));
  door.position.set(0, -0.45, 0.501);
  group.add(door);
  const doorEdge = new THREE.LineSegments(new THREE.EdgesGeometry(doorGeo), edgeMat(0.7));
  doorEdge.position.copy(door.position);
  group.add(doorEdge);

  // Windows
  for (const xOff of [-0.4, 0.4]) {
    const winGeo = new THREE.PlaneGeometry(0.25, 0.25);
    const win = new THREE.Mesh(winGeo, solidMat(0.15));
    win.position.set(xOff, 0, 0.501);
    group.add(win);
    const we = new THREE.LineSegments(new THREE.EdgesGeometry(winGeo), edgeMat(0.6));
    we.position.copy(win.position);
    group.add(we);
    // Cross
    const crossH = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(xOff - 0.125, 0, 0.502),
      new THREE.Vector3(xOff + 0.125, 0, 0.502),
    ]);
    group.add(new THREE.Line(crossH, edgeMat(0.4)));
    const crossV = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(xOff, -0.125, 0.502),
      new THREE.Vector3(xOff, 0.125, 0.502),
    ]);
    group.add(new THREE.Line(crossV, edgeMat(0.4)));
  }

  // Chimney
  const chimGeo = new THREE.BoxGeometry(0.15, 0.4, 0.15);
  addWireframeEdges(group, chimGeo, new THREE.Vector3(0.45, 0.8, -0.2));

  // Ground plane
  const groundGeo = new THREE.PlaneGeometry(3, 3);
  const ground = new THREE.Mesh(groundGeo, solidMat(0.05));
  ground.position.set(0, -0.7, 0);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  group.position.y = -0.1;
  return group;
}

/** Build an outdoor scene (tree, sun, ground) */
export function buildOutdoor(): THREE.Group {
  const group = new THREE.Group();

  // Tree trunk
  const trunkGeo = new THREE.CylinderGeometry(0.08, 0.12, 0.8, 8);
  addWireframeEdges(group, trunkGeo, new THREE.Vector3(-0.3, -0.3, 0));

  // Tree foliage (stacked cones)
  for (let i = 0; i < 3; i++) {
    const coneGeo = new THREE.ConeGeometry(0.45 - i * 0.1, 0.55, 8);
    addWireframeEdges(group, coneGeo, new THREE.Vector3(-0.3, 0.3 + i * 0.35, 0));
  }

  // Sun (sphere with rays)
  const sunGeo = new THREE.SphereGeometry(0.25, 16, 12);
  const sunPos = new THREE.Vector3(0.7, 0.8, -0.3);
  const sunMesh = new THREE.Mesh(sunGeo, new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.3,
    emissive: ORANGE,
    emissiveIntensity: 0.5,
  }));
  sunMesh.position.copy(sunPos);
  group.add(sunMesh);
  const sunEdge = new THREE.LineSegments(new THREE.EdgesGeometry(sunGeo, 15), edgeMat(0.7));
  sunEdge.position.copy(sunPos);
  group.add(sunEdge);

  // Sun rays
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const ray = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(
        sunPos.x + Math.cos(angle) * 0.3,
        sunPos.y + Math.sin(angle) * 0.3,
        sunPos.z,
      ),
      new THREE.Vector3(
        sunPos.x + Math.cos(angle) * 0.5,
        sunPos.y + Math.sin(angle) * 0.5,
        sunPos.z,
      ),
    ]);
    group.add(new THREE.Line(ray, edgeMat(0.4)));
  }

  // Ground
  const groundGeo = new THREE.PlaneGeometry(3, 3);
  const ground = new THREE.Mesh(groundGeo, solidMat(0.05));
  ground.position.set(0, -0.7, 0);
  ground.rotation.x = -Math.PI / 2;
  group.add(ground);

  // Small hill
  const hillGeo = new THREE.SphereGeometry(0.8, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  const hill = new THREE.Mesh(hillGeo, solidMat(0.06));
  hill.position.set(0.5, -0.7, 0.2);
  hill.scale.y = 0.3;
  group.add(hill);
  const hillEdge = new THREE.LineSegments(new THREE.EdgesGeometry(hillGeo, 20), edgeMat(0.25));
  hillEdge.position.copy(hill.position);
  hillEdge.scale.copy(hill.scale);
  group.add(hillEdge);

  group.position.y = -0.1;
  return group;
}

/** Build a snowflake / cold crystal (already cold temp) */
export function buildSnowflake(): THREE.Group {
  const group = new THREE.Group();

  // Central icosahedron
  const coreGeo = new THREE.IcosahedronGeometry(0.2, 0);
  const coreMesh = new THREE.Mesh(coreGeo, new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.25,
    emissive: ORANGE,
    emissiveIntensity: 0.3,
  }));
  group.add(coreMesh);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(coreGeo), edgeMat(0.9)));

  // 6-fold symmetry arms
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const armLen = 1.0;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);

    // Main arm
    const arm = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(dx * armLen, dy * armLen, 0),
    ]);
    group.add(new THREE.Line(arm, edgeMat(0.8)));

    // Branches at 60% length
    for (const dir of [-1, 1]) {
      const bAngle = angle + dir * 0.6;
      const bx = dx * armLen * 0.6;
      const by = dy * armLen * 0.6;
      const branch = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(bx, by, 0),
        new THREE.Vector3(bx + Math.cos(bAngle) * 0.3, by + Math.sin(bAngle) * 0.3, 0),
      ]);
      group.add(new THREE.Line(branch, edgeMat(0.5)));
    }

    // Tip crystal
    const tipGeo = new THREE.OctahedronGeometry(0.06);
    const tip = new THREE.Mesh(tipGeo, solidMat(0.3));
    tip.position.set(dx * armLen, dy * armLen, 0);
    group.add(tip);
    const tipEdge = new THREE.LineSegments(new THREE.EdgesGeometry(tipGeo), edgeMat(0.6));
    tipEdge.position.copy(tip.position);
    group.add(tipEdge);
  }

  // Floating particles
  const particleGeo = new THREE.BufferGeometry();
  const particlePositions = new Float32Array(40 * 3);
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 0.3 + Math.random() * 1.0;
    particlePositions[i * 3] = Math.cos(a) * r;
    particlePositions[i * 3 + 1] = Math.sin(a) * r;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
  }
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  group.add(new THREE.Points(particleGeo, new THREE.PointsMaterial({
    color: ORANGE,
    size: 0.03,
    transparent: true,
    opacity: 0.35,
  })));

  return group;
}

// ─── TARGET TEMPERATURES ──────────────────────────────────────

/** Build thermometer with fill level */
function buildThermometer(fillRatio: number, iceLevel: number): THREE.Group {
  const group = new THREE.Group();

  // Bulb at bottom (sphere)
  const bulbGeo = new THREE.SphereGeometry(0.3, 16, 12);
  const bulbMesh = new THREE.Mesh(bulbGeo, new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.35,
    emissive: ORANGE,
    emissiveIntensity: 0.2 * fillRatio,
  }));
  bulbMesh.position.set(0, -0.6, 0);
  group.add(bulbMesh);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(bulbGeo, 15), edgeMat(0.8)).translateY(-0.6));

  // Tube
  const tubeH = 1.6;
  const tubeGeo = new THREE.CylinderGeometry(0.08, 0.08, tubeH, 12);
  addWireframeEdges(group, tubeGeo, new THREE.Vector3(0, tubeH / 2 - 0.2, 0));

  // Fill level (inner cylinder)
  const fillH = tubeH * (1 - fillRatio);
  if (fillH > 0.05) {
    const fillGeo = new THREE.CylinderGeometry(0.06, 0.06, fillH, 12);
    const fill = new THREE.Mesh(fillGeo, new THREE.MeshPhongMaterial({
      color: ORANGE,
      transparent: true,
      opacity: 0.5,
      emissive: ORANGE,
      emissiveIntensity: 0.4,
    }));
    fill.position.set(0, -0.2 + fillH / 2, 0);
    group.add(fill);
  }

  // Scale marks
  for (let i = 0; i < 8; i++) {
    const y = -0.2 + (i / 7) * tubeH;
    const markLen = i % 2 === 0 ? 0.15 : 0.1;
    const mark = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0.09, y, 0),
      new THREE.Vector3(0.09 + markLen, y, 0),
    ]);
    group.add(new THREE.Line(mark, edgeMat(0.3)));
  }

  // Top cap
  const capGeo = new THREE.SphereGeometry(0.09, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2);
  addWireframeEdges(group, capGeo, new THREE.Vector3(0, tubeH - 0.2, 0));

  // Ice crystals around (more = colder)
  const numCrystals = Math.floor(iceLevel * 8);
  for (let i = 0; i < numCrystals; i++) {
    const a = (i / numCrystals) * Math.PI * 2 + Math.random() * 0.3;
    const r = 0.4 + Math.random() * 0.5;
    const y = (Math.random() - 0.3) * 1.5;
    const size = 0.06 + Math.random() * 0.06;
    const cGeo = new THREE.OctahedronGeometry(size);
    const c = new THREE.Mesh(cGeo, solidMat(0.3));
    c.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    c.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    group.add(c);
    const ce = new THREE.LineSegments(new THREE.EdgesGeometry(cGeo), edgeMat(0.5));
    ce.position.copy(c.position);
    ce.rotation.copy(c.rotation);
    group.add(ce);
  }

  group.position.y = -0.2;
  return group;
}

/** Fresh — 8°C. Thermometer with low fill, few ice crystals */
export function buildFresh(): THREE.Group {
  return buildThermometer(0.7, 0.3);
}

/** Very fresh — 5°C. Medium fill, more ice */
export function buildVeryFresh(): THREE.Group {
  return buildThermometer(0.45, 0.6);
}

/** Icy — 2°C. Low fill, lots of ice */
export function buildIcy(): THREE.Group {
  return buildThermometer(0.2, 1.0);
}

// ─── ICONS (replacements for emojis) ──────────────────────────

/** Build a beer mug/glass icon for home screen */
export function buildBeerGlass(): THREE.Group {
  const group = new THREE.Group();

  // Glass body (cylinder, slightly tapered)
  const glassGeo = new THREE.CylinderGeometry(0.45, 0.35, 1.2, 16);
  addWireframeEdges(group, glassGeo);

  // Foam on top (torus shapes)
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const foamGeo = new THREE.SphereGeometry(0.15, 8, 6);
    const foam = new THREE.Mesh(foamGeo, solidMat(0.2));
    foam.position.set(Math.cos(a) * 0.25, 0.6, Math.sin(a) * 0.25);
    group.add(foam);
    const fe = new THREE.LineSegments(new THREE.EdgesGeometry(foamGeo, 20), edgeMat(0.4));
    fe.position.copy(foam.position);
    group.add(fe);
  }
  // Center foam
  const cfGeo = new THREE.SphereGeometry(0.18, 8, 6);
  const cf = new THREE.Mesh(cfGeo, solidMat(0.25));
  cf.position.set(0, 0.65, 0);
  group.add(cf);
  group.add(new THREE.LineSegments(new THREE.EdgesGeometry(cfGeo, 20), edgeMat(0.4)).translateY(0.65));

  // Handle
  const handleShape = new THREE.TorusGeometry(0.25, 0.04, 8, 12, Math.PI);
  const handleMesh = new THREE.Mesh(handleShape, solidMat(0.3));
  handleMesh.position.set(0.55, -0.05, 0);
  handleMesh.rotation.z = Math.PI / 2;
  group.add(handleMesh);
  const he = new THREE.LineSegments(new THREE.EdgesGeometry(handleShape, 15), edgeMat(0.7));
  he.position.copy(handleMesh.position);
  he.rotation.copy(handleMesh.rotation);
  group.add(he);

  // Liquid fill inside
  const liquidGeo = new THREE.CylinderGeometry(0.42, 0.32, 1.0, 16);
  const liquid = new THREE.Mesh(liquidGeo, new THREE.MeshPhongMaterial({
    color: ORANGE,
    transparent: true,
    opacity: 0.15,
    emissive: ORANGE,
    emissiveIntensity: 0.2,
  }));
  liquid.position.y = -0.1;
  group.add(liquid);

  group.position.y = -0.2;
  return group;
}
