import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =========================================================
   УТИЛИТЫ
   ========================================================= */
var $$ = function (sel, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(sel));
};
var lerp = function (a, b, t) { return a + (b - a) * t; };
var easeInOut = function (t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

/* =========================================================
   1. HERO — 3D-СЦЕНА THREE.JS
   ========================================================= */

/* Каждый класс = набор 11 параметров.
   Всё остальное (позиции фар, бамперов, кабины) вычисляется из них. */
var CAR_TYPES = [
  { name: "Бизнес-седан",
    length: 4.2, width: 1.82, bodyHeight: 0.52, clearance: 0.22,
    hoodLen: 1.2, cabinLen: 1.7, trunkLen: 1.1,
    cabinH: 0.58, trunkH: 0.3,
    wheelRadius: 0.34, wheelWidth: 0.22,
    wheelFrontX: -1.35, wheelRearX: 1.35 },
  { name: "Универсал / Shooting Brake",
    length: 4.55, width: 1.84, bodyHeight: 0.52, clearance: 0.22,
    hoodLen: 1.2, cabinLen: 1.9, trunkLen: 1.2,
    cabinH: 0.6, trunkH: 0.55,
    wheelRadius: 0.34, wheelWidth: 0.22,
    wheelFrontX: -1.45, wheelRearX: 1.45 },
  { name: "Среднеразмерный кроссовер",
    length: 4.4, width: 1.9, bodyHeight: 0.62, clearance: 0.32,
    hoodLen: 1.3, cabinLen: 1.8, trunkLen: 0.9,
    cabinH: 0.7, trunkH: 0.5,
    wheelRadius: 0.4, wheelWidth: 0.26,
    wheelFrontX: -1.4, wheelRearX: 1.4 },
  { name: "Рамный внедорожник",
    length: 4.25, width: 1.9, bodyHeight: 0.78, clearance: 0.42,
    hoodLen: 1.25, cabinLen: 1.85, trunkLen: 0.75,
    cabinH: 0.72, trunkH: 0.7,
    wheelRadius: 0.46, wheelWidth: 0.3,
    wheelFrontX: -1.35, wheelRearX: 1.35 },
  { name: "Бизнес-минивэн",
    length: 4.9, width: 1.9, bodyHeight: 0.55, clearance: 0.25,
    hoodLen: 0.95, cabinLen: 2.4, trunkLen: 1.05,
    cabinH: 0.78, trunkH: 0.68,
    wheelRadius: 0.36, wheelWidth: 0.24,
    wheelFrontX: -1.55, wheelRearX: 1.55 }
];

var MORPH_DURATION = 1.2;
var AUTO_MORPH_DELAY = 3.5;

function cloneParams(p) {
  var copy = {};
  Object.keys(p).forEach(function (k) {
    copy[k] = (typeof p[k] === "number") ? p[k] : p[k];
  });
  copy.name = p.name;
  return copy;
}

function interpolateParams(a, b, t) {
  var r = {};
  Object.keys(a).forEach(function (k) {
    if (typeof a[k] === "number") r[k] = lerp(a[k], b[k], t);
    else r[k] = t < 0.5 ? a[k] : b[k];
  });
  r.name = t < 0.5 ? a.name : b.name;
  return r;
}

/* ---- Layout: считаем позицию и размер всех деталей по параметрам ---- */
function layoutBody(p) {
  var L = p.length, W = p.width, H = p.bodyHeight, clr = p.clearance;
  var hoodLen = p.hoodLen, cabinLen = p.cabinLen, trunkLen = p.trunkLen;
  var cabinH = p.cabinH, trunkH = p.trunkH;

  var frontX = -L / 2;
  var rearX = L / 2;
  var hoodStartX = frontX;
  var hoodEndX = hoodStartX + hoodLen;
  var cabinStartX = hoodEndX;
  var cabinEndX = cabinStartX + cabinLen;
  var trunkStartX = cabinEndX;
  var trunkEndX = rearX;

  // Позиция "грунта" (низ кузова)
  var bottomY = clr;

  return {
    lowerBody:  { pos: [(frontX + rearX) / 2, bottomY + H / 2, 0], scale: [L, H, W] },
    hood:       { pos: [(hoodStartX + hoodEndX) / 2, bottomY + H + 0.06, 0], scale: [hoodLen, 0.16, W * 0.94] },
    cabin:      { pos: [(cabinStartX + cabinEndX) / 2, bottomY + H + cabinH / 2, 0], scale: [cabinLen, cabinH, W * 0.92] },
    trunk:      { pos: [(trunkStartX + trunkEndX) / 2, bottomY + H + trunkH / 2, 0], scale: [trunkLen, trunkH, W * 0.94] },
    roof:       { pos: [(cabinStartX + cabinEndX) / 2, bottomY + H + cabinH, 0], scale: [cabinLen * 0.98, 0.04, W * 0.88] },
    windshield: { pos: [cabinStartX + 0.03, bottomY + H + cabinH * 0.5, 0], scale: [0.04, cabinH * 0.7, W * 0.82] },
    rearWindow: { pos: [cabinEndX - 0.03, bottomY + H + cabinH * 0.5, 0], scale: [0.04, cabinH * 0.7, W * 0.82] },
    sideWindowL:{ pos: [(cabinStartX + cabinEndX) / 2, bottomY + H + cabinH * 0.55, W * 0.47], scale: [cabinLen * 0.9, cabinH * 0.5, 0.03] },
    sideWindowR:{ pos: [(cabinStartX + cabinEndX) / 2, bottomY + H + cabinH * 0.55, -W * 0.47], scale: [cabinLen * 0.9, cabinH * 0.5, 0.03] },
    frontBumper:{ pos: [frontX + 0.05, bottomY + H * 0.5, 0], scale: [0.16, H * 0.7, W * 1.01] },
    rearBumper: { pos: [rearX - 0.05, bottomY + H * 0.5, 0], scale: [0.16, H * 0.7, W * 1.01] },
    grille:     { pos: [frontX + 0.02, bottomY + H * 0.55, 0], scale: [0.04, 0.18, W * 0.5] },
    headlightL: { pos: [frontX + 0.04, bottomY + H * 0.78, W * 0.32], scale: [0.06, 0.1, 0.32] },
    headlightR: { pos: [frontX + 0.04, bottomY + H * 0.78, -W * 0.32], scale: [0.06, 0.1, 0.32] },
    taillightL: { pos: [rearX - 0.04, bottomY + H * 0.78, W * 0.32], scale: [0.06, 0.1, 0.32] },
    taillightR: { pos: [rearX - 0.04, bottomY + H * 0.78, -W * 0.32], scale: [0.06, 0.1, 0.32] },
    mirrorL:    { pos: [cabinStartX + 0.1, bottomY + H + 0.25, W * 0.55], scale: [0.14, 0.1, 0.12] },
    mirrorR:    { pos: [cabinStartX + 0.1, bottomY + H + 0.25, -W * 0.55], scale: [0.14, 0.1, 0.12] },
    // Агрегаты
    engine:     { pos: [hoodStartX + hoodLen * 0.45, bottomY + H * 0.6, 0], scale: [0.5, 0.36, 0.5] },
    transmission:{ pos: [hoodStartX + hoodLen * 0.85 + 0.2, bottomY + H * 0.55, 0], scale: [0.32, 0.3, 0.35] },
    driveshaft: { pos: [(hoodEndX + p.wheelRearX) / 2 + 0.15, bottomY + H * 0.4, 0], scale: [Math.max(0.4, p.wheelRearX - hoodEndX - 0.4), 0.06, 0.06] },
    battery:    { pos: [(p.wheelFrontX + p.wheelRearX) / 2, bottomY + 0.1, 0], scale: [Math.max(0.6, p.wheelRearX - p.wheelFrontX - 0.7), 0.09, W * 0.7] },
    // Колёса
    wheelFL:    { pos: [p.wheelFrontX, p.wheelRadius,  W / 2 + p.wheelWidth / 2], scale: [p.wheelRadius, p.wheelRadius, p.wheelWidth] },
    wheelFR:    { pos: [p.wheelFrontX, p.wheelRadius, -W / 2 - p.wheelWidth / 2], scale: [p.wheelRadius, p.wheelRadius, p.wheelWidth] },
    wheelRL:    { pos: [p.wheelRearX,  p.wheelRadius,  W / 2 + p.wheelWidth / 2], scale: [p.wheelRadius, p.wheelRadius, p.wheelWidth] },
    wheelRR:    { pos: [p.wheelRearX,  p.wheelRadius, -W / 2 - p.wheelWidth / 2], scale: [p.wheelRadius, p.wheelRadius, p.wheelWidth] }
  };
}

/* ---- Вспомогательные материалы ---- */
function boxMaterial(color, emissive, emissiveIntensity, opacity) {
  return new THREE.MeshStandardMaterial({
    color: color,
    emissive: emissive || 0x000000,
    emissiveIntensity: emissiveIntensity || 0,
    metalness: 0.25,
    roughness: 0.55,
    transparent: opacity !== undefined && opacity < 1,
    opacity: opacity === undefined ? 1 : opacity,
    depthWrite: opacity === undefined || opacity >= 1,
    flatShading: true
  });
}

function boxEdgeMaterial(color, opacity) {
  return new THREE.LineBasicMaterial({
    color: color,
    transparent: true,
    opacity: opacity === undefined ? 0.9 : opacity
  });
}

/* Создаёт Box-меш с рёбрами */
function createBox(size, material, edgeMat) {
  var geo = new THREE.BoxGeometry(size[0], size[1], size[2]);
  var mesh = new THREE.Mesh(geo, material);
  var edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 20), edgeMat);
  mesh.add(edges);
  return mesh;
}

/* =========================================================
   КОЛЕСО
   ========================================================= */
function createWheel() {
  var group = new THREE.Group();
  var rotor = new THREE.Group();
  group.add(rotor);

  // Шина (единичный цилиндр, повёрнутый по Z)
  var tireGeo = new THREE.CylinderGeometry(1, 1, 1, 24);
  tireGeo.rotateX(Math.PI / 2);
  var tire = new THREE.Mesh(tireGeo, new THREE.MeshStandardMaterial({
    color: 0x0f172a, metalness: 0.1, roughness: 0.95
  }));
  rotor.add(tire);
  rotor.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(tireGeo, 40),
    new THREE.LineBasicMaterial({ color: 0x1e293b, transparent: true, opacity: 0.7 })
  ));

  // Обод
  var rimGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.92, 24);
  rimGeo.rotateX(Math.PI / 2);
  var rim = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({
    color: 0x3b82f6, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.55
  }));
  rotor.add(rim);
  rotor.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(rimGeo, 30),
    new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.85 })
  ));

  // 10 спиц (5 полных диаметров)
  var spokeMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa, metalness: 0.85, roughness: 0.25
  });
  var spokeEdge = new THREE.LineBasicMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.8 });
  for (var i = 0; i < 5; i++) {
    var sg = new THREE.BoxGeometry(1.3, 0.08, 0.06);
    var spoke = new THREE.Mesh(sg, spokeMat);
    spoke.rotation.z = (i / 5) * Math.PI;
    rotor.add(spoke);
    rotor.add(new THREE.LineSegments(new THREE.EdgesGeometry(sg), spokeEdge).copy(spoke));
  }

  // Ступица
  var hubGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.9, 16);
  hubGeo.rotateX(Math.PI / 2);
  rotor.add(new THREE.Mesh(hubGeo, spokeMat));

  // Тормозной диск (сбоку, внутри обода)
  var discGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.03, 20);
  discGeo.rotateX(Math.PI / 2);
  var disc = new THREE.Mesh(discGeo, new THREE.MeshStandardMaterial({
    color: 0xe2e8f0, metalness: 0.9, roughness: 0.2
  }));
  disc.position.z = 0.35;
  rotor.add(disc);

  // Суппорт
  var calGeo = new THREE.BoxGeometry(0.15, 0.28, 0.1);
  var caliper = new THREE.Mesh(calGeo, new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.6, metalness: 0.4, roughness: 0.5
  }));
  caliper.position.set(0.25, 0.35, 0.4);
  rotor.add(caliper);

  return { group: group, rotor: rotor };
}

/* =========================================================
   МОДЕЛЬ АВТОМОБИЛЯ
   ========================================================= */
function CarModel() {
  this.group = new THREE.Group();
  this.rotorSpin = 0;

  this.currentParams = cloneParams(CAR_TYPES[0]);
  this.targetParams  = cloneParams(CAR_TYPES[0]);
  this.morphT = 1;

  var bodyMat    = boxMaterial(0x60a5fa, 0x1e3a8a, 0.15, 0.22);
  var accentMat  = boxMaterial(0x3b82f6, 0x1e40af, 0.2, 0.4);
  var glassMat   = boxMaterial(0x93c5fd, 0x1e40af, 0.25, 0.55);
  var headMat    = boxMaterial(0x22d3ee, 0x22d3ee, 1.0, 0.95);
  var tailMat    = boxMaterial(0xef4444, 0xef4444, 1.0, 0.95);
  var grilleMat  = boxMaterial(0x1e293b, 0x000000, 0, 1);

  var edgeBody   = boxEdgeMaterial(0x1e40af, 0.95);
  var edgeGlass  = boxEdgeMaterial(0x60a5fa, 0.8);
  var edgeHead   = boxEdgeMaterial(0x67e8f9, 1.0);
  var edgeTail   = boxEdgeMaterial(0xfca5a5, 1.0);
  var edgeAccent = boxEdgeMaterial(0x1d4ed8, 0.9);
  var edgeGrille = boxEdgeMaterial(0x0f172a, 1.0);

  // Кузов
  this.lowerBody   = createBox([1, 1, 1], bodyMat, edgeBody);
  this.hood        = createBox([1, 1, 1], bodyMat, edgeBody);
  this.cabin       = createBox([1, 1, 1], bodyMat, edgeBody);
  this.trunk       = createBox([1, 1, 1], bodyMat, edgeBody);
  this.roof        = createBox([1, 1, 1], accentMat, edgeAccent);
  this.windshield  = createBox([1, 1, 1], glassMat, edgeGlass);
  this.rearWindow  = createBox([1, 1, 1], glassMat, edgeGlass);
  this.sideWindowL = createBox([1, 1, 1], glassMat, edgeGlass);
  this.sideWindowR = createBox([1, 1, 1], glassMat, edgeGlass);
  this.frontBumper = createBox([1, 1, 1], accentMat, edgeAccent);
  this.rearBumper  = createBox([1, 1, 1], accentMat, edgeAccent);
  this.grille      = createBox([1, 1, 1], grilleMat, edgeGrille);
  this.headlightL  = createBox([1, 1, 1], headMat, edgeHead);
  this.headlightR  = createBox([1, 1, 1], headMat, edgeHead);
  this.taillightL  = createBox([1, 1, 1], tailMat, edgeTail);
  this.taillightR  = createBox([1, 1, 1], tailMat, edgeTail);
  this.mirrorL     = createBox([1, 1, 1], accentMat, edgeAccent);
  this.mirrorR     = createBox([1, 1, 1], accentMat, edgeAccent);

  // Агрегаты
  this.engine       = createBox([1, 1, 1],
    boxMaterial(0xef4444, 0xb91c1c, 1.0, 1),
    boxEdgeMaterial(0xfca5a5, 1.0));
  this.transmission = createBox([1, 1, 1],
    boxMaterial(0xf59e0b, 0xb45309, 0.9, 1),
    boxEdgeMaterial(0xfde68a, 1.0));
  this.driveshaft   = createBox([1, 1, 1],
    boxMaterial(0xfbbf24, 0xb45309, 0.6, 1),
    boxEdgeMaterial(0xfde68a, 0.9));
  this.battery      = createBox([1, 1, 1],
    boxMaterial(0x22d3ee, 0x0891b2, 1.0, 1),
    boxEdgeMaterial(0xa5f3fc, 1.0));

  // Колёса
  this.wheelFL = createWheel();
  this.wheelFR = createWheel();
  this.wheelRL = createWheel();
  this.wheelRR = createWheel();

  // Сборка
  var parts = [
    this.lowerBody, this.hood, this.cabin, this.trunk, this.roof,
    this.windshield, this.rearWindow, this.sideWindowL, this.sideWindowR,
    this.frontBumper, this.rearBumper, this.grille,
    this.headlightL, this.headlightR, this.taillightL, this.taillightR,
    this.mirrorL, this.mirrorR,
    this.engine, this.transmission, this.driveshaft, this.battery,
    this.wheelFL.group, this.wheelFR.group, this.wheelRL.group, this.wheelRR.group
  ];
  var i;
  for (i = 0; i < parts.length; i++) this.group.add(parts[i]);

  // Свет от агрегатов (реальный, чтобы «просвечивали» через кузов)
  this.engineLight = new THREE.PointLight(0xff5544, 2.0, 2.5);
  this.batteryLight = new THREE.PointLight(0x22d3ee, 1.5, 3);
  this.group.add(this.engineLight);
  this.group.add(this.batteryLight);

  // Применяем стартовую раскладку
  this.applyLayout(this.currentParams);
}

CarModel.prototype.applyLayout = function (p) {
  var L = layoutBody(p);

  // Все детали кузова
  var parts = {
    lowerBody: this.lowerBody, hood: this.hood, cabin: this.cabin,
    trunk: this.trunk, roof: this.roof,
    windshield: this.windshield, rearWindow: this.rearWindow,
    sideWindowL: this.sideWindowL, sideWindowR: this.sideWindowR,
    frontBumper: this.frontBumper, rearBumper: this.rearBumper,
    grille: this.grille,
    headlightL: this.headlightL, headlightR: this.headlightR,
    taillightL: this.taillightL, taillightR: this.taillightR,
    mirrorL: this.mirrorL, mirrorR: this.mirrorR,
    engine: this.engine, transmission: this.transmission,
    driveshaft: this.driveshaft, battery: this.battery
  };
  Object.keys(parts).forEach(function (k) {
    var d = L[k];
    if (!d) return;
    parts[k].position.set(d.pos[0], d.pos[1], d.pos[2]);
    parts[k].scale.set(d.scale[0], d.scale[1], d.scale[2]);
  });

  // Колёса — позиция и масштаб
  var wheels = {
    wheelFL: this.wheelFL, wheelFR: this.wheelFR,
    wheelRL: this.wheelRL, wheelRR: this.wheelRR
  };
  Object.keys(wheels).forEach(function (k) {
    var d = L[k];
    wheels[k].group.position.set(d.pos[0], d.pos[1], d.pos[2]);
    wheels[k].group.scale.set(d.scale[0], d.scale[1], d.scale[2]);
  });

  // Свет
  this.engineLight.position.set(
    L.engine.pos[0], L.engine.pos[1], L.engine.pos[2]);
  this.batteryLight.position.set(
    L.battery.pos[0], L.battery.pos[1], L.battery.pos[2]);
};

CarModel.prototype.morphTo = function (carType) {
  this.targetParams = cloneParams(carType);
  this.morphT = 0;
};

CarModel.prototype.update = function (dt) {
  if (this.morphT < 1) {
    this.morphT = Math.min(1, this.morphT + dt / MORPH_DURATION);
    var t = easeInOut(this.morphT);
    var p = interpolateParams(this.currentParams, this.targetParams, t);
    this.applyLayout(p);
    if (this.morphT >= 1) {
      this.currentParams = cloneParams(this.targetParams);
    }
  }

  // Вращение колёс (ось Z — поперёк машины)
  this.rotorSpin -= dt * 3.0;
  this.wheelFL.rotor.rotation.z = this.rotorSpin;
  this.wheelFR.rotor.rotation.z = this.rotorSpin;
  this.wheelRL.rotor.rotation.z = this.rotorSpin;
  this.wheelRR.rotor.rotation.z = this.rotorSpin;
};

/* =========================================================
   ИНИЦИАЛИЗАЦИЯ СЦЕНЫ
   ========================================================= */
var scene, camera, renderer, controls, carModel;
var heroCurrentIndex = 0;
var heroMorphTimer = 0;
var isDragging = false;
var lastFrameTime = 0;

function initHero3D() {
  var container = document.getElementById('car3dContainer');
  if (!container) return;

  var width  = container.clientWidth  || 600;
  var height = container.clientHeight || 420;

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(-5.5, 3.2, 5.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Свет
  scene.add(new THREE.AmbientLight(0xffffff, 0.85));

  var key = new THREE.DirectionalLight(0xffffff, 1.2);
  key.position.set(6, 8, 6);
  scene.add(key);

  var fill = new THREE.DirectionalLight(0x60a5fa, 0.8);
  fill.position.set(-6, 4, -5);
  scene.add(fill);

  var rim = new THREE.DirectionalLight(0x22d3ee, 0.6);
  rim.position.set(0, 2, -8);
  scene.add(rim);

  // Сетка-подиум
  var grid = new THREE.GridHelper(12, 24, 0x3b82f6, 0xbfdbfe);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  // OrbitControls
  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.minPolarAngle = 0.3;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.target.set(0, 0.85, 0);

  controls.addEventListener('start', function () { isDragging = true; });
  controls.addEventListener('end',   function () { isDragging = false; });

  // Модель
  carModel = new CarModel();
  scene.add(carModel.group);

  // Точки-переключатели
  buildHeroDots();

  // Resize
  window.addEventListener('resize', onHeroResize);

  // Двойной ре-сайз — на случай, если контейнер ещё не размечен
  requestAnimationFrame(function () { onHeroResize(); });
  setTimeout(onHeroResize, 100);

  // Старт анимации
  requestAnimationFrame(animateHero);
}

function onHeroResize() {
  var container = document.getElementById('car3dContainer');
  if (!container || !renderer || !camera) return;
  var w = container.clientWidth;
  var h = container.clientHeight;
  if (w === 0 || h === 0) return;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
}

function animateHero(time) {
  requestAnimationFrame(animateHero);

  var dt = lastFrameTime ? Math.min(0.05, (time - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = time;

  if (!isDragging && carModel && carModel.morphT >= 1) {
    heroMorphTimer += dt;
    if (heroMorphTimer >= AUTO_MORPH_DELAY) {
      heroMorphTimer = 0;
      heroNextType();
    }
  }

  if (carModel) carModel.update(dt);
  if (controls) controls.update();
  if (renderer) renderer.render(scene, camera);
}

function heroNextType() {
  heroCurrentIndex = (heroCurrentIndex + 1) % CAR_TYPES.length;
  carModel.morphTo(CAR_TYPES[heroCurrentIndex]);
  updateHeroLabel(CAR_TYPES[heroCurrentIndex].name);
  updateHeroDots(heroCurrentIndex);
}

function buildHeroDots() {
  var dotsEl = document.getElementById('heroBodyDots');
  if (!dotsEl) return;
  dotsEl.innerHTML = '';
  CAR_TYPES.forEach(function (b, i) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-label', b.name);
    btn.title = b.name;
    btn.addEventListener('click', function () {
      if (i === heroCurrentIndex || (carModel && carModel.morphT < 1)) return;
      heroCurrentIndex = i;
      carModel.morphTo(CAR_TYPES[i]);
      updateHeroLabel(CAR_TYPES[i].name);
      updateHeroDots(i);
      heroMorphTimer = 0;
    });
    dotsEl.appendChild(btn);
  });
  updateHeroDots(heroCurrentIndex);
}

function updateHeroDots(idx) {
  var dotsEl = document.getElementById('heroBodyDots');
  if (!dotsEl) return;
  Array.prototype.forEach.call(dotsEl.children, function (btn, i) {
    btn.classList.toggle('active', i === idx);
    btn.setAttribute('aria-selected', i === idx ? 'true' : 'false');
  });
}

function updateHeroLabel(name) {
  var labelEl = document.getElementById('heroBodyLabel');
  if (!labelEl) return;
  labelEl.textContent = name;
  labelEl.classList.remove('pop');
  void labelEl.offsetWidth;
  labelEl.classList.add('pop');
}

/* =========================================================
   2. БЫСТРЫЙ АНАЛИЗ ДВИГАТЕЛЕЙ
   ========================================================= */
var ENGINES = {
  petrol: {
    tab: "Бензин",
    tag: "Внутреннее сгорание · искровое зажигание",
    title: "Бензиновый двигатель",
    principle: "Топливо смешивается с воздухом и поджигается искрой от свечи. Расширяющиеся газы толкают поршень вниз, тот вращает коленвал. Конструкция простая и предсказуемая: понятна любому сервису, а диагностика давно отлажена.",
    pros: ["Дешёвое обслуживание и доступные запчасти","Уверенный запуск в мороз и мягкая работа","Высокая удельная мощность при наддуве"],
    cons: ["Заметно выше расход в городском цикле","Требователен к качеству топлива","Меньше тяги на низких оборотах, чем у дизеля"],
    resource: "250 000 – 350 000 км",
    resourceNote: "при замене масла каждые 10 000 – 15 000 км и контроле нагара"
  },
  diesel: {
    tab: "Дизель",
    tag: "Внутреннее сгорание · воспламенение от сжатия",
    title: "Дизельный двигатель",
    principle: "Воздух сжимается до высокой степени сжатия и сильно нагревается — топливо впрыскивается в камеру и воспламеняется само, без свечи. Отсюда высокий КПД и мощный крутящий момент уже с самых низких оборотов.",
    pros: ["Расход на 25–30% ниже, чем у бензинового аналога","Высокий крутящий момент с низов — тяга и прицеп","Большой ресурс блока при качественном топливе"],
    cons: ["Дорогая топливная аппаратура: ТНВД и форсунки","Чувствителен к качеству солярки и зимним условиям","Сажевый фильтр страдает от коротких городских поездок"],
    resource: "350 000 – 500 000 км",
    resourceNote: "при исправной топливной системе и регулярной замене масла"
  },
  hybrid: {
    tab: "Гибрид",
    tag: "Комбинированная установка · ДВС + электромотор",
    title: "Гибридная силовая установка",
    principle: "Бензиновый мотор работает в паре с электромотором и тяговой батареей. Электричество берёт на себя старты и пробки, ДВС подключается на трассе. При торможении кинетическая энергия возвращается в батарею.",
    pros: ["Расход в городе 4–6 л/100 км","Тихий и плавный старт без рывков","Тяговая батарея живёт 10+ лет"],
    cons: ["Выше базовая цена автомобиля","Сложнее конструкция — дороже ремонт","На трассе экономия существенно падает"],
    resource: "300 000 – 400 000 км (ДВС)",
    resourceNote: "тяговая батарея — 10–15 лет, деградация 2–4% в год"
  },
  electric: {
    tab: "Электромобиль",
    tag: "Тяговая батарея · электромотор",
    title: "Электромобиль (BEV)",
    principle: "Батарея питает электромотор, тот напрямую крутит колёса. Нет коробки передач, сцепления и выхлопа. Максимальный крутящий момент доступен с нуля оборотов, а рекуперация возвращает энергию при замедлении.",
    pros: ["Копейки на километр при зарядке дома","Мгновенная тяга и почти полная тишина","Минимум обслуживания"],
    cons: ["Зависимость от зарядной инфраструктуры","Потеря 25–40% запаса хода зимой","Дорогая замена батареи вне гарантии"],
    resource: "Батарея: 8–15 лет",
    resourceNote: "эквивалент 300 000 – 500 000 км до деградации ниже 80%"
  }
};

var engineTabsEl = document.getElementById('engineTabs');
var enginePanelEl = document.getElementById('enginePanel');
var activeEngine = 'petrol';

function renderEngineTabs() {
  if (!engineTabsEl) return;
  var html = '';
  Object.keys(ENGINES).forEach(function (key) {
    html += '<button class="tab' + (key === activeEngine ? ' active' : '') + '"' +
            ' role="tab" aria-selected="' + (key === activeEngine) + '"' +
            ' data-key="' + key + '">' + ENGINES[key].tab + '</button>';
  });
  engineTabsEl.innerHTML = html;
}

function renderEnginePanel(key) {
  if (!enginePanelEl) return;
  var e = ENGINES[key];
  var prosHtml = e.pros.map(function (p) { return '<li>' + p + '</li>'; }).join('');
  var consHtml = e.cons.map(function (c) { return '<li>' + c + '</li>'; }).join('');

  enginePanelEl.innerHTML =
    '<div class="engine-grid">' +
      '<div class="engine-principle">' +
        '<span class="engine-tag">' + e.tag + '</span>' +
        '<h3>' + e.title + '</h3>' +
        '<p>' + e.principle + '</p>' +
        '<div class="resource">' +
          '<span class="resource-label">Реальный ресурс</span>' +
          '<span class="resource-value">' + e.resource + '</span>' +
          '<span class="resource-note">' + e.resourceNote + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="engine-lists">' +
        '<div class="list pros"><h4>Плюсы</h4><ul>' + prosHtml + '</ul></div>' +
        '<div class="list cons"><h4>Минусы</h4><ul>' + consHtml + '</ul></div>' +
      '</div>' +
    '</div>' +
    '<div class="engine-footer">' +
      '<a href="engines.html" class="btn-link">Подробный разбор всех ДВС' +
        '<svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '</a>' +
    '</div>';

  enginePanelEl.classList.remove('fade-in');
  void enginePanelEl.offsetWidth;
  enginePanelEl.classList.add('fade-in');
}

if (engineTabsEl && enginePanelEl) {
  renderEngineTabs();
  renderEnginePanel(activeEngine);
  engineTabsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('.tab');
    if (!btn) return;
    var key = btn.getAttribute('data-key');
    if (!key || key === activeEngine) return;
    activeEngine = key;
    renderEngineTabs();
    renderEnginePanel(key);
  });
}

/* =========================================================
   3. ТАБЛИЦА ТРАНСМИССИЙ
   ========================================================= */
var TRANSMISSIONS = [
  { name: "Классический автомат", sub: "Гидротрансформатор (AT)", icon: "gear",
    reliability: 85, smoothness: 92, dynamics: 65, repair: 45 },
  { name: "Вариатор CVT", sub: "Клиноремённая / цепная передача", icon: "cone",
    reliability: 62, smoothness: 96, dynamics: 55, repair: 55 },
  { name: "Робот DSG / DCT", sub: "Два сцепления, преселектив", icon: "bolt",
    reliability: 60, smoothness: 78, dynamics: 95, repair: 30 },
  { name: "Механика MT", sub: "Ручное управление, сцепление", icon: "stick",
    reliability: 95, smoothness: 40, dynamics: 80, repair: 95 }
];

var ICONS = {
  gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.9 1.9M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  cone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M7 4h3l4 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.4 9h11M5.6 14h11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".65"/></svg>',
  bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M13.4 2.4L5.6 13.2h5.2l-1.4 8.4 8-11.2h-5.3l1.3-8z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  stick: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="5" r="2" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v11M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
};

function barClass(v) { return v >= 82 ? 'g' : v >= 65 ? 'b' : v >= 45 ? 'a' : 'r'; }
function metricCell(label, value) {
  return '<td data-label="' + label + '"><div class="metric">' +
    '<div class="bar"><i class="' + barClass(value) + '" data-w="' + value + '"></i></div>' +
    '<span>' + value + '</span></div></td>';
}

var transmissionBody = document.getElementById('transmissionBody');
if (transmissionBody) {
  var rowsHtml = TRANSMISSIONS.map(function (t) {
    return '<tr>' +
      '<td class="name-cell" data-label="Трансмиссия"><div class="t-name">' +
        '<span class="t-ico">' + (ICONS[t.icon] || '') + '</span>' +
        '<span><b>' + t.name + '</b><small>' + t.sub + '</small></span>' +
      '</div></td>' +
      metricCell('Надёжность', t.reliability) +
      metricCell('Плавность', t.smoothness) +
      metricCell('Динамика', t.dynamics) +
      metricCell('Доступность ремонта', t.repair) +
    '</tr>';
  }).join('');
  transmissionBody.innerHTML = rowsHtml;

  var barsAnimated = false;
  function animateBars() {
    if (barsAnimated) return;
    barsAnimated = true;
    $$('.bar i', transmissionBody).forEach(function (bar) {
      setTimeout(function () { bar.style.width = bar.getAttribute('data-w') + '%'; }, 60);
    });
  }
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { animateBars(); obs.disconnect(); }
      });
    }, { threshold: 0.15 });
    obs.observe(transmissionBody);
  } else {
    animateBars();
  }
}

/* =========================================================
   4. AI-МАСТЕР
   ========================================================= */
var state = { mode: null, charging: null, horizon: null, priority: null };
var wizardGrid = document.getElementById('wizardGrid');
var calcBtn = document.getElementById('calcBtn');
var resultZone = document.getElementById('resultZone');
var wizardHint = document.getElementById('wizardHint');

var MODE_TEXT = { city: "город с пробками", highway: "трасса", mixed: "смешанный цикл", offroad: "бездорожье" };
var HORIZON_TEXT = { short: "1–2 года", mid: "3–5 лет", long: "5+ лет" };
var ENGINE_LABEL = {
  petrol: "Бензиновый ДВС (атмосферный / турбо)",
  diesel: "Турбодизель",
  hybrid: "Гибрид (HEV / PHEV)",
  electric: "Электромобиль (BEV)"
};

if (wizardGrid) {
  wizardGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('.option');
    if (!btn) return;
    var key = btn.getAttribute('data-step');
    var val = btn.getAttribute('data-value');
    $$('.option[data-step="' + key + '"]', wizardGrid).forEach(function (el) { el.classList.remove('active'); });
    btn.classList.add('active');
    state[key] = val;
    var box = btn.closest('.step');
    if (box) box.classList.remove('invalid');
    var answered = Object.keys(state).filter(function (k) { return state[k]; }).length;
    if (wizardHint) wizardHint.textContent = 'Заполнено ' + answered + ' из 4 шагов';
  });
}

function scoreEngines(s) {
  var sc = { petrol: 0, diesel: 0, hybrid: 0, electric: 0 };
  if (s.mode === 'city')         { sc.petrol += 1; sc.hybrid += 3; sc.electric += 3; }
  else if (s.mode === 'highway') { sc.petrol += 2; sc.diesel += 3; sc.hybrid += 1; sc.electric += 1; }
  else if (s.mode === 'mixed')   { sc.petrol += 2; sc.diesel += 2; sc.hybrid += 2; sc.electric += 1; }
  else if (s.mode === 'offroad') { sc.petrol += 2; sc.diesel += 4; sc.electric -= 4; }

  if (s.charging === 'yes') { sc.electric += 4; sc.hybrid += 2; } else { sc.electric -= 6; }

  if (s.horizon === 'short')      { sc.hybrid += 1; sc.electric += 1; }
  else if (s.horizon === 'mid')   { sc.petrol += 1; sc.diesel += 1; }
  else if (s.horizon === 'long')  { sc.petrol += 2; sc.diesel += 2; sc.electric -= 1; }

  if (s.priority === 'resource')      { sc.petrol += 2; sc.diesel += 2; sc.hybrid -= 1; }
  else if (s.priority === 'dynamics') { sc.petrol += 2; sc.electric += 2; sc.hybrid += 1; sc.diesel += 1; }
  else if (s.priority === 'economy')  { sc.hybrid += 3; sc.electric += 2; sc.diesel += 2; sc.petrol -= 1; }

  var best = 'petrol';
  Object.keys(sc).forEach(function (k) { if (sc[k] > sc[best]) best = k; });
  return best;
}

function pickGearbox(s, engine) {
  if (engine === 'electric') return "Одноступенчатый редуктор (у электромотора нет классической КПП)";
  if (s.mode === 'offroad') return "Классический гидротрансформаторный автомат (AT)";
  if (s.priority === 'dynamics') return "Робот DSG/DCT с двумя сцеплениями";
  if (s.priority === 'economy') {
    return engine === 'hybrid'
      ? "Гибридная e-CVT (планетарный ряд + электромоторы)"
      : "Вариатор CVT";
  }
  return "Классический автомат (AT)";
}

function pickDrivetrain(s, engine) {
  if (s.mode === 'offroad') return "Полный привод 4WD с понижающей передачей и блокировкой";
  if (engine === 'electric' && s.priority === 'dynamics') return "Полный привод e-AWD (два электромотора, по одному на ось)";
  if (engine === 'electric') return "Задний привод RWD (мотор на задней оси)";
  if (s.priority === 'dynamics') return "Полный привод AWD";
  if (s.priority === 'economy') return "Передний привод FWD";
  return "Передний привод FWD (для трассовых седанов допустим RWD)";
}

function buildReason(s, engine) {
  var parts = [];
  parts.push("Режим «" + MODE_TEXT[s.mode] + "» задаёт базовые требования к тяге, тепловому режиму и характеру работы агрегатов.");
  parts.push(s.charging === 'yes'
    ? "Доступ к розетке позволяет заряжаться дома — это открывает электротягу и подключаемые гибриды без риска «пустого бака»."
    : "Розетки нет — ставка на установку без внешней зарядки: инфраструктура АЗС полностью закрывает сценарий.");
  if (s.priority === 'resource') parts.push("Приоритет «ресурс и дешёвый ремонт» смещает выбор к простым, ремонтопригодным решениям.");
  else if (s.priority === 'dynamics') parts.push("Приоритет «динамика и технологии» требует быстрого отклика и современных алгоритмов управления.");
  else parts.push("Приоритет «минимальный расход» выводит на первый план КПД установки и эффективность в частотном режиме движения.");
  parts.push("Горизонт владения (" + HORIZON_TEXT[s.horizon] + ") учтён в оценке ресурса и остаточной стоимости.");
  if (engine === 'electric') parts.push("Итог: минимум обслуживания и самая низкая стоимость километра при регулярной зарядке.");
  else if (engine === 'hybrid') parts.push("Итог: лучший компромисс для города — электромотор берёт пробки и старты.");
  else if (engine === 'diesel') parts.push("Итог: максимальная тяга и минимальный расход на трассе и в тяжёлых условиях.");
  else parts.push("Итог: сбалансированное решение с простым обслуживанием в любом сервисе.");
  return parts.join(" ");
}

function validateWizard() {
  var miss = [];
  ['mode','charging','horizon','priority'].forEach(function (k) {
    if (!state[k]) {
      miss.push(k);
      var box = wizardGrid.querySelector('.step[data-step="' + k + '"]');
      if (box) box.classList.add('invalid');
    }
  });
  return miss;
}

function renderResult(engine) {
  if (!resultZone) return;
  var gearbox = pickGearbox(state, engine);
  var drivetrain = pickDrivetrain(state, engine);
  var reason = buildReason(state, engine);

  resultZone.innerHTML =
    '<div class="result-card">' +
      '<div class="result-head">' +
        '<span class="badge-ico"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 2.5l2.2 6.1L20.5 10l-6.3 1.9L12 18l-2.2-6.1L3.5 10l6.3-1.4L12 2.5z" fill="#ffffff"/></svg></span>' +
        '<div><small>Рекомендуемая связка</small><h3>Персональная конфигурация</h3></div>' +
      '</div>' +
      '<div class="result-grid">' +
        '<div class="result-item"><span>Двигатель</span><strong>' + ENGINE_LABEL[engine] + '</strong></div>' +
        '<div class="result-item"><span>Коробка передач</span><strong>' + gearbox + '</strong></div>' +
        '<div class="result-item"><span>Привод</span><strong>' + drivetrain + '</strong></div>' +
      '</div>' +
      '<div class="result-reason"><b>Инженерное обоснование</b><p>' + reason + '</p></div>' +
      '<div class="result-cta">' +
        '<a href="engines.html" class="btn btn-ghost btn-sm">Разбор двигателей</a>' +
        '<a href="transmissions.html" class="btn btn-ghost btn-sm">Разбор КПП</a>' +
        '<a href="drivetrain.html" class="btn btn-ghost btn-sm">Разбор приводов</a>' +
      '</div>' +
    '</div>';
}

if (calcBtn) {
  calcBtn.addEventListener('click', function () {
    var miss = validateWizard();
    if (miss.length > 0) {
      if (wizardHint) wizardHint.textContent = 'Осталось ответить на ' + miss.length + ' вопрос(а)';
      if (resultZone) resultZone.innerHTML = '';
      var first = wizardGrid.querySelector('.step[data-step="' + miss[0] + '"]');
      if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    var orig = calcBtn.innerHTML;
    calcBtn.disabled = true;
    calcBtn.innerHTML = '<span class="spin"></span> AI анализирует…';
    if (wizardHint) wizardHint.textContent = 'Сопоставляем параметры с инженерной базой…';
    if (resultZone) {
      resultZone.innerHTML = '<div class="analyzing"><span>Обработка 4 параметров…</span><span class="analyzing-bar"><i></i></span></div>';
    }

    setTimeout(function () {
      renderResult(scoreEngines(state));
      calcBtn.disabled = false;
      calcBtn.innerHTML = orig;
      if (wizardHint) wizardHint.textContent = 'Готово. Конфигурацию можно пересчитать с другими ответами.';
      if (resultZone) resultZone.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 500);
  });
}

/* =========================================================
   СТАРТ
   ========================================================= */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHero3D);
} else {
  initHero3D();
}

/* ==========================================================
   CHASSIS CONFIGURATOR — ENGINEERING VIEW
   ========================================================== */
(function () {
  'use strict';

  // ---------- Инженерная база узлов ----------
  const SPECS = {
    engine: {
      title: 'ДВС · Поперечный 4-цилиндровый',
      efficiency: '35–40% (бензин) / 42–45% (дизель)',
      weight: '120–160 кг (без навесного)',
      life: '250 000 – 350 000 км',
      plus: 'Отработанная за 100 лет технология, предсказуемый ресурс, ремонтопригодность в любом сервисе.',
      risk: 'Термонагруженность, зависимость КПД от оборотов, необходимость замены масла/фильтров каждые 10–15 тыс. км.'
    },
    gearbox: {
      title: 'АКПП · 8-ступенчатый гидротрансформатор',
      efficiency: '92–94% (прямая передача)',
      weight: '85–110 кг',
      life: '200 000 – 300 000 км при замене масла раз в 60 тыс.',
      plus: 'Плавность, высокий передаваемый момент, отработанная диагностика.',
      risk: 'Чувствительность к перегреву, стоимость капитального ремонта — 120–250 тыс. ₽.'
    },
    clutch: {
      title: 'Муфта подключения полного привода (TOD/Haldex)',
      efficiency: '96–98% в зацеплении',
      weight: '18–25 кг',
      life: '150 000 – 200 000 км',
      plus: 'Автоматическое распределение момента, компактность, быстрый отклик.',
      risk: 'Перегрев при длительном буксовании, износ фрикционов, стоимость замены — 60–120 тыс. ₽.'
    },
    'rear-diff': {
      title: 'Задний редуктор / межосевой дифференциал',
      efficiency: '95–97%',
      weight: '20–30 кг',
      life: '300 000+ км',
      plus: 'Минимальные потери, высокая надёжность при своевременной замене масла.',
      risk: 'Требует регулярного обслуживания, шум при износе пары главная/сателлиты.'
    },
    battery: {
      title: 'Тяговая HV-батарея (NMC / LFP)',
      efficiency: '92–95% (цикл заряд-разряд)',
      weight: '280–550 кг (зависит от ёмкости)',
      life: '1500–3000 циклов до 80% SoH',
      plus: 'Низкий центр тяжести, рекуперация, нулевые локальные выбросы.',
      risk: 'Деградация при экстремальных температурах, высокая стоимость замены — от 400 тыс. ₽.'
    },
    'motor-front': {
      title: 'Электромотор · передняя ось',
      efficiency: '93–96%',
      weight: '35–55 кг',
      life: '500 000+ км',
      plus: 'Мгновенный крутящий момент с 0 об/мин, компактность, минимум движущихся частей.',
      risk: 'Зависит от состояния инвертора, сложность ремонта статора/обмоток.'
    },
    'motor-rear': {
      title: 'Электромотор · задняя ось',
      efficiency: '93–96%',
      weight: '40–65 кг',
      life: '500 000+ км',
      plus: 'Реализует режим e-AWD без механической связи с передней осью.',
      risk: 'Дополнительная масса на задней оси, необходимость охлаждения.'
    },
    steering: {
      title: 'Рулевая рейка с ЭУР',
      efficiency: '—',
      weight: '9–12 кг',
      life: '150 000 – 250 000 км',
      plus: 'Точное управление, адаптивное усиление.',
      risk: 'Износ сайлент-блоков, течи рейки, стоимость замены — 40–90 тыс. ₽.'
    },
    exhaust: {
      title: 'Выхлопная трасса (катколлектор + ГПФ + глушитель)',
      efficiency: '—',
      weight: '18–28 кг',
      life: '120 000 – 200 000 км',
      plus: 'Снижение токсичности, соответствие Euro 6d / Euro 7.',
      risk: 'Коррозия, засорение сажевого фильтра, стоимость замены катализатора — от 80 тыс. ₽.'
    },
    'wheel-fl': { title: 'Колесо · переднее левое', efficiency: '—', weight: '12–16 кг (шина+диск)', life: '40 000 – 70 000 км (шина)', plus: 'Контактное пятно, передача тяги и торможения.', risk: 'Износ шин, риск грыж, балансировка каждые 10–15 тыс. км.' },
    'wheel-fr': { title: 'Колесо · переднее правое', efficiency: '—', weight: '12–16 кг', life: '40 000 – 70 000 км', plus: 'Парное с левым, одинаковые нагрузки.', risk: 'Повышенный износ при нарушении развал-схождения.' },
    'wheel-rl': { title: 'Колесо · заднее левое', efficiency: '—', weight: '12–16 кг', life: '40 000 – 70 000 км', plus: 'Меньшая нагрузка при разгоне — больший ресурс.', risk: 'Коррозия ступичного подшипника.' },
    'wheel-rr': { title: 'Колесо · заднее правое', efficiency: '—', weight: '12–16 кг', life: '40 000 – 70 000 км', plus: 'Аналогично левому заднему.', risk: 'Повышенный износ при агрессивной езде.' }
  };

  // ---------- Маппинг пресет → видимость выхлопа ----------
  const EXHAUST_VISIBLE = { fwd: true, '4wd': true, hybrid: false, ev: false };
  const PRESET_LABELS = {
    fwd: 'ICE_FWD',
    '4wd': 'DIESEL_4WD',
    hybrid: 'HYBRID_PHEV',
    ev: 'BEV_eAWD'
  };

  // ---------- DOM ----------
  const configurator = document.getElementById('chassisConfigurator');
  if (!configurator) return; // блока нет на странице — выходим

  const presetButtons = configurator.querySelectorAll('.preset');
  const powertrains = configurator.querySelectorAll('.powertrain');
  const exhaust = configurator.querySelector('#exhaust');
  const displayPresetLabel = document.getElementById('displayPresetLabel');

  const specPanel = document.getElementById('specPanel');
  const specClose = document.getElementById('specClose');
  const specTitle = document.getElementById('specTitle');
  const specEfficiency = document.getElementById('specEfficiency');
  const specWeight = document.getElementById('specWeight');
  const specLife = document.getElementById('specLife');
  const specPlus = document.getElementById('specPlus');
  const specRisk = document.getElementById('specRisk');
  const specTag = document.getElementById('specTag');

  // ---------- Переключение пресетов ----------
  function setPreset(presetKey, { fromWizard = false } = {}) {
    if (!PRESET_LABELS[presetKey]) return;

    presetButtons.forEach(btn => {
      const isActive = btn.dataset.preset === presetKey;
      btn.classList.toggle('preset--active', isActive);
      btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    powertrains.forEach(g => {
      g.classList.toggle('hidden', g.dataset.preset !== presetKey);
    });

    if (exhaust) {
      exhaust.classList.toggle('hidden', !EXHAUST_VISIBLE[presetKey]);
    }

    if (displayPresetLabel) {
      displayPresetLabel.textContent = 'PRESET: ' + PRESET_LABELS[presetKey];
    }

    // Сбрасываем панель справки при смене пресета
    if (specPanel && !fromWizard) {
      specPanel.classList.add('hidden');
    }
  }

  presetButtons.forEach(btn => {
    btn.addEventListener('click', () => setPreset(btn.dataset.preset));
  });

  // ---------- Интерактивные подсказки ----------
  function showSpec(nodeKey) {
    const data = SPECS[nodeKey];
    if (!data || !specPanel) return;

    specTag.textContent = 'NODE · ' + nodeKey.toUpperCase().replace('-', '_');
    specTitle.textContent = data.title;
    specEfficiency.textContent = data.efficiency;
    specWeight.textContent = data.weight;
    specLife.textContent = data.life;
    specPlus.textContent = data.plus;
    specRisk.textContent = data.risk;

    specPanel.classList.remove('hidden');
  }

  configurator.querySelectorAll('[data-node]').forEach(el => {
    el.addEventListener('click', e => {
      e.stopPropagation();
      showSpec(el.dataset.node);
    });
    el.addEventListener('mouseenter', () => {
      // Лёгкая подсветка подписи
      el.style.cursor = 'pointer';
    });
  });

  if (specClose) {
    specClose.addEventListener('click', () => specPanel.classList.add('hidden'));
  }

  // Клик вне узлов — закрываем панель
  document.addEventListener('click', e => {
    if (!specPanel || specPanel.classList.contains('hidden')) return;
    if (e.target.closest('[data-node]') || e.target.closest('.spec-panel')) return;
    specPanel.classList.add('hidden');
  });

  // ---------- Интеграция с AI-мастером (wizard) ----------
  // Ожидаемая разметка в блоке #wizard:
  //   <input type="radio" name="mode" value="city"> и т.д.
  //   <input type="radio" name="charging" value="yes">
  //   <input type="radio" name="horizon" value="5+">
  //   <input type="radio" name="priority" value="resource">
  //
  // Алгоритм сопоставляет ответы с пресетом:
  //   city + yes + 5+ + efficiency  → ev
  //   city + yes + 3-5 + tech        → hybrid
  //   track + no + any + dynamics    → 4wd
  //   иначе                          → fwd

  function computeRecommendedPreset() {
    const get = name => {
      const el = document.querySelector(`#wizard input[name="${name}"]:checked`);
      return el ? el.value : null;
    };

    const mode = get('mode');
    const charging = get('charging');
    const horizon = get('horizon');
    const priority = get('priority');

    // Электромобиль: городской цикл + есть розетка + долгий горизонт + экономия
    if (mode === 'city' && charging === 'yes' && horizon === '5+' && priority === 'consumption') {
      return 'ev';
    }
    // Гибрид: город/смешанный + розетка + технологии
    if (charging === 'yes' && (mode === 'city' || mode === 'mixed') && priority === 'tech') {
      return 'hybrid';
    }
    // Полный привод: трасса/бездорожье + динамика
    if ((mode === 'track' || mode === 'offroad') && priority === 'dynamics') {
      return '4wd';
    }
    // Бездорожье + ресурс — тоже 4WD
    if (mode === 'offroad' && priority === 'resource') {
      return '4wd';
    }
    // По умолчанию — классический FWD
    return 'fwd';
  }

  // Подписываемся на кнопку «Рассчитать конфигурацию»
  const wizard = document.getElementById('wizard');
  if (wizard) {
    const calcBtn = wizard.querySelector('[data-calculate], button[type="submit"], .wizard__calculate');
    if (calcBtn) {
      calcBtn.addEventListener('click', () => {
        const recommended = computeRecommendedPreset();
        setPreset(recommended, { fromWizard: true });

        // Плавно прокручиваем к конфигуратору, чтобы пользователь увидел результат
        setTimeout(() => {
          configurator.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }, 400);
      });
    }
  }

  // ---------- Инициализация ----------
  setPreset('fwd');

  // Экспортируем API для внешнего использования (например, из других модулей)
  window.MotorGuideChassis = {
    setPreset,
    showSpec,
    getRecommended: computeRecommendedPreset
  };
})();
