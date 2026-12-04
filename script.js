/* =========================================================================
   МоторГид AI — script.js (index.html)
   Включает:
     1) Hero 3D-сцена на Three.js
     2) Табы двигателей
     3) Таблица трансмиссий
     4) AI-мастер подбора
   ========================================================================= */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

/* =========================================================================
   УТИЛИТЫ
   ========================================================================= */
var $$ = function (sel, root) {
  return Array.prototype.slice.call((root || document).querySelectorAll(sel));
};
var lerp = function (a, b, t) { return a + (b - a) * t; };
var easeInOut = function (t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
};

/* =========================================================================
   1. HERO — 3D-СЦЕНА THREE.JS
   ========================================================================= */

/* ---- Данные пяти европейских классов ---- */
var CAR_TYPES = [
  {
    name: "Бизнес-седан",
    stations: [
      { x: -2.45, y: [0.25, 0.35, 0.55, 0.62], w: [0.40, 0.55, 0.52, 0.35] },
      { x: -2.25, y: [0.20, 0.30, 0.62, 0.72], w: [0.60, 0.75, 0.72, 0.55] },
      { x: -1.95, y: [0.15, 0.28, 0.72, 0.82], w: [0.72, 0.88, 0.85, 0.72] },
      { x: -1.40, y: [0.15, 0.28, 0.82, 0.90], w: [0.78, 0.92, 0.88, 0.78] },
      { x: -0.50, y: [0.15, 0.28, 0.85, 0.95], w: [0.78, 0.92, 0.90, 0.78] },
      { x:  0.20, y: [0.15, 0.28, 0.88, 1.42], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  1.00, y: [0.15, 0.28, 0.88, 1.42], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  1.70, y: [0.15, 0.28, 0.86, 1.35], w: [0.76, 0.90, 0.88, 0.70] },
      { x:  2.15, y: [0.20, 0.30, 0.82, 0.92], w: [0.70, 0.85, 0.82, 0.68] },
      { x:  2.45, y: [0.25, 0.35, 0.70, 0.75], w: [0.50, 0.65, 0.62, 0.45] }
    ],
    wheelFront: -1.45, wheelRear: 1.50,
    wheelRadius: 0.35, wheelWidth: 0.25
  },
  {
    name: "Универсал / Shooting Brake",
    stations: [
      { x: -2.50, y: [0.25, 0.35, 0.55, 0.62], w: [0.40, 0.55, 0.52, 0.35] },
      { x: -2.30, y: [0.20, 0.30, 0.62, 0.72], w: [0.60, 0.75, 0.72, 0.55] },
      { x: -2.00, y: [0.15, 0.28, 0.72, 0.82], w: [0.72, 0.88, 0.85, 0.72] },
      { x: -1.40, y: [0.15, 0.28, 0.82, 0.90], w: [0.78, 0.92, 0.88, 0.78] },
      { x: -0.50, y: [0.15, 0.28, 0.85, 0.95], w: [0.78, 0.92, 0.90, 0.78] },
      { x:  0.20, y: [0.15, 0.28, 0.88, 1.45], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  1.20, y: [0.15, 0.28, 0.88, 1.45], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  2.10, y: [0.15, 0.28, 0.86, 1.40], w: [0.76, 0.90, 0.88, 0.70] },
      { x:  2.40, y: [0.20, 0.30, 0.82, 0.90], w: [0.70, 0.85, 0.82, 0.65] },
      { x:  2.55, y: [0.25, 0.35, 0.70, 0.75], w: [0.50, 0.65, 0.62, 0.45] }
    ],
    wheelFront: -1.50, wheelRear: 1.50,
    wheelRadius: 0.35, wheelWidth: 0.25
  },
  {
    name: "Среднеразмерный кроссовер",
    stations: [
      { x: -2.45, y: [0.35, 0.45, 0.72, 0.82], w: [0.45, 0.60, 0.58, 0.40] },
      { x: -2.20, y: [0.30, 0.42, 0.82, 0.95], w: [0.65, 0.82, 0.78, 0.60] },
      { x: -1.95, y: [0.30, 0.42, 0.90, 1.02], w: [0.78, 0.95, 0.90, 0.75] },
      { x: -1.40, y: [0.30, 0.42, 0.95, 1.08], w: [0.85, 1.00, 0.95, 0.80] },
      { x: -0.50, y: [0.30, 0.42, 1.00, 1.15], w: [0.85, 1.00, 0.98, 0.80] },
      { x:  0.30, y: [0.30, 0.42, 1.02, 1.70], w: [0.85, 1.00, 0.98, 0.78] },
      { x:  1.10, y: [0.30, 0.42, 1.02, 1.70], w: [0.85, 1.00, 0.98, 0.78] },
      { x:  1.80, y: [0.30, 0.42, 1.00, 1.62], w: [0.82, 0.98, 0.95, 0.75] },
      { x:  2.20, y: [0.35, 0.45, 0.92, 1.05], w: [0.72, 0.90, 0.88, 0.65] },
      { x:  2.45, y: [0.40, 0.50, 0.80, 0.88], w: [0.50, 0.68, 0.65, 0.45] }
    ],
    wheelFront: -1.50, wheelRear: 1.55,
    wheelRadius: 0.42, wheelWidth: 0.28
  },
  {
    name: "Рамный внедорожник",
    stations: [
      { x: -2.30, y: [0.45, 0.55, 0.78, 0.88], w: [0.55, 0.70, 0.68, 0.50] },
      { x: -2.10, y: [0.40, 0.52, 0.92, 1.05], w: [0.75, 0.90, 0.88, 0.72] },
      { x: -1.90, y: [0.40, 0.52, 1.00, 1.15], w: [0.85, 0.98, 0.95, 0.80] },
      { x: -1.40, y: [0.40, 0.52, 1.05, 1.20], w: [0.90, 1.00, 0.98, 0.85] },
      { x: -0.50, y: [0.40, 0.52, 1.10, 1.25], w: [0.90, 1.00, 0.98, 0.85] },
      { x:  0.40, y: [0.40, 0.52, 1.12, 1.88], w: [0.90, 1.00, 0.98, 0.85] },
      { x:  1.20, y: [0.40, 0.52, 1.12, 1.88], w: [0.90, 1.00, 0.98, 0.85] },
      { x:  1.85, y: [0.40, 0.52, 1.10, 1.85], w: [0.88, 0.98, 0.95, 0.82] },
      { x:  2.20, y: [0.45, 0.55, 1.05, 1.15], w: [0.75, 0.90, 0.88, 0.72] },
      { x:  2.35, y: [0.50, 0.60, 0.92, 0.98], w: [0.55, 0.70, 0.68, 0.50] }
    ],
    wheelFront: -1.45, wheelRear: 1.45,
    wheelRadius: 0.46, wheelWidth: 0.30
  },
  {
    name: "Бизнес-минивэн",
    stations: [
      { x: -2.50, y: [0.30, 0.40, 0.60, 0.70], w: [0.45, 0.60, 0.58, 0.40] },
      { x: -2.30, y: [0.25, 0.38, 0.75, 0.85], w: [0.65, 0.80, 0.78, 0.65] },
      { x: -2.05, y: [0.25, 0.38, 0.88, 0.98], w: [0.78, 0.92, 0.90, 0.78] },
      { x: -1.50, y: [0.25, 0.38, 0.95, 1.08], w: [0.85, 0.98, 0.95, 0.85] },
      { x: -0.60, y: [0.25, 0.38, 1.00, 1.20], w: [0.85, 0.98, 0.96, 0.85] },
      { x:  0.30, y: [0.25, 0.38, 1.02, 1.88], w: [0.85, 0.98, 0.96, 0.85] },
      { x:  1.20, y: [0.25, 0.38, 1.02, 1.88], w: [0.85, 0.98, 0.96, 0.85] },
      { x:  1.90, y: [0.25, 0.38, 1.00, 1.85], w: [0.82, 0.96, 0.94, 0.82] },
      { x:  2.30, y: [0.30, 0.42, 0.92, 1.02], w: [0.72, 0.90, 0.88, 0.70] },
      { x:  2.50, y: [0.35, 0.45, 0.78, 0.85], w: [0.50, 0.68, 0.65, 0.45] }
    ],
    wheelFront: -1.55, wheelRear: 1.55,
    wheelRadius: 0.36, wheelWidth: 0.25
  }
];

var VPS = 8;                 // вершин на станцию (4 уровня × 2 стороны)
var NUM_LEVELS = 4;
var MORPH_DURATION = 1.2;    // сек
var AUTO_MORPH_DELAY = 3.5;  // сек

/* ---- Клонирование / интерполяция параметров ---- */
function cloneParams(p) {
  return {
    name: p.name,
    stations: p.stations.map(function (s) {
      return { x: s.x, y: s.y.slice(), w: s.w.slice() };
    }),
    wheelFront: p.wheelFront, wheelRear: p.wheelRear,
    wheelRadius: p.wheelRadius, wheelWidth: p.wheelWidth
  };
}

function interpolateParams(a, b, t) {
  var result = {
    name: t < 0.5 ? a.name : b.name,
    stations: [],
    wheelFront: lerp(a.wheelFront, b.wheelFront, t),
    wheelRear:  lerp(a.wheelRear,  b.wheelRear,  t),
    wheelRadius: lerp(a.wheelRadius, b.wheelRadius, t),
    wheelWidth: lerp(a.wheelWidth, b.wheelWidth, t)
  };
  for (var i = 0; i < a.stations.length; i++) {
    var sa = a.stations[i], sb = b.stations[i];
    var y = [], w = [];
    for (var j = 0; j < NUM_LEVELS; j++) {
      y.push(lerp(sa.y[j], sb.y[j], t));
      w.push(lerp(sa.w[j], sb.w[j], t));
    }
    result.stations.push({ x: lerp(sa.x, sb.x, t), y: y, w: w });
  }
  return result;
}

/* ---- Геометрия кузова: позиции + индексы ---- */
function computePositions(params) {
  var ns = params.stations.length;
  var numVerts = ns * VPS + 2;
  var arr = new Float32Array(numVerts * 3);

  for (var i = 0; i < ns; i++) {
    var s = params.stations[i];
    for (var j = 0; j < NUM_LEVELS; j++) {
      var b = (i * VPS + j * 2) * 3;
      // Right (z = +w)
      arr[b]     = s.x;
      arr[b + 1] = s.y[j];
      arr[b + 2] = s.w[j];
      // Left (z = -w)
      arr[b + 3] = s.x;
      arr[b + 4] = s.y[j];
      arr[b + 5] = -s.w[j];
    }
  }

  // Центр переднего среза
  var f = params.stations[0];
  var fBase = ns * VPS * 3;
  var fy = 0;
  for (var jj = 0; jj < NUM_LEVELS; jj++) fy += f.y[jj];
  arr[fBase]     = f.x;
  arr[fBase + 1] = fy / NUM_LEVELS;
  arr[fBase + 2] = 0;

  // Центр заднего среза
  var r = params.stations[ns - 1];
  var rBase = (ns * VPS + 1) * 3;
  var ry = 0;
  for (var kk = 0; kk < NUM_LEVELS; kk++) ry += r.y[kk];
  arr[rBase]     = r.x;
  arr[rBase + 1] = ry / NUM_LEVELS;
  arr[rBase + 2] = 0;

  return arr;
}

function computeIndices(ns) {
  var idx = [];

  // Боковины (3 уровня × 2 стороны)
  for (var i = 0; i < ns - 1; i++) {
    for (var j = 0; j < NUM_LEVELS - 1; j++) {
      // Правая сторона
      var r0 = i * VPS + j * 2;
      var r1 = (i + 1) * VPS + j * 2;
      var r2 = (i + 1) * VPS + (j + 1) * 2;
      var r3 = i * VPS + (j + 1) * 2;
      idx.push(r0, r1, r2, r0, r2, r3);

      // Левая сторона (обратная намотка)
      var l0 = i * VPS + j * 2 + 1;
      var l1 = (i + 1) * VPS + j * 2 + 1;
      var l2 = (i + 1) * VPS + (j + 1) * 2 + 1;
      var l3 = i * VPS + (j + 1) * 2 + 1;
      idx.push(l0, l3, l2, l0, l2, l1);
    }
  }

  // Крыша
  for (var a = 0; a < ns - 1; a++) {
    var tr0 = a * VPS + 6;
    var tr1 = (a + 1) * VPS + 6;
    var tl1 = (a + 1) * VPS + 7;
    var tl0 = a * VPS + 7;
    idx.push(tr0, tr1, tl1, tr0, tl1, tl0);
  }

  // Дно
  for (var b = 0; b < ns - 1; b++) {
    var br0 = b * VPS + 0;
    var br1 = (b + 1) * VPS + 0;
    var bl1 = (b + 1) * VPS + 1;
    var bl0 = b * VPS + 1;
    idx.push(br0, bl0, bl1, br0, bl1, br1);
  }

  // Передняя заглушка (веер)
  var fc = ns * VPS;
  var order = [0, 2, 4, 6, 7, 5, 3, 1];
  for (var k = 0; k < 8; k++) {
    var va = order[k];
    var vb = order[(k + 1) % 8];
    idx.push(fc, vb, va);
  }

  // Задняя заглушка
  var rc = ns * VPS + 1;
  var off = (ns - 1) * VPS;
  for (var m = 0; m < 8; m++) {
    var wa = off + order[m];
    var wb = off + order[(m + 1) % 8];
    idx.push(rc, wa, wb);
  }

  return new Uint16Array(idx);
}

/* ---- Материалы ---- */
var bodyMaterial = new THREE.MeshStandardMaterial({
  color: 0x3b82f6,
  transparent: true,
  opacity: 0.09,
  side: THREE.DoubleSide,
  depthWrite: false,
  flatShading: true,
  metalness: 0.2,
  roughness: 0.6
});

var edgesMaterial = new THREE.LineBasicMaterial({
  color: 0x2563eb,
  transparent: true,
  opacity: 0.9
});

var detailEdgesMaterial = new THREE.LineBasicMaterial({
  color: 0x0ea5e9,
  transparent: true,
  opacity: 0.55
});

/* ---- Класс модели автомобиля ---- */
function CarModel() {
  this.group = new THREE.Group();

  this.currentParams = cloneParams(CAR_TYPES[0]);
  this.targetParams  = cloneParams(CAR_TYPES[0]);
  this.morphT = 1;

  var ns = this.currentParams.stations.length;
  this.numStations = ns;
  this.numVertices = ns * VPS + 2;

  // ---- Кузов ----
  this.bodyGeo = new THREE.BufferGeometry();
  var pos = computePositions(this.currentParams);
  this.bodyGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  this.bodyGeo.setIndex(computeIndices(ns));
  this.bodyGeo.computeVertexNormals();

  this.bodyMesh = new THREE.Mesh(this.bodyGeo, bodyMaterial);
  this.bodyMesh.renderOrder = 10;
  this.group.add(this.bodyMesh);

  this.edgesLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(this.bodyGeo, 1),
    edgesMaterial
  );
  this.edgesLines.renderOrder = 11;
  this.group.add(this.edgesLines);

  // Дополнительная сетка «полигонов»
  this.meshLines = new THREE.LineSegments(
    new THREE.WireframeGeometry(this.bodyGeo),
    detailEdgesMaterial
  );
  this.meshLines.renderOrder = 9;
  this.group.add(this.meshLines);

  // ---- Агрегаты (рентген) ----
  this.buildInternals();
  this.updateInternals(this.currentParams);

  // ---- Колёса ----
  this.buildWheels();
  this.updateWheels(this.currentParams);
}

CarModel.prototype.buildInternals = function () {
  var g = new THREE.Group();

  var engineMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xb91c1c, emissiveIntensity: 0.9,
    metalness: 0.3, roughness: 0.5
  });
  var transMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b, emissive: 0xb45309, emissiveIntensity: 0.75,
    metalness: 0.3, roughness: 0.5
  });
  var batteryMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee, emissive: 0x0891b2, emissiveIntensity: 0.9,
    metalness: 0.2, roughness: 0.4
  });

  var edgeColor = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6 });

  // ДВС / электромотор
  var engGeo = new THREE.BoxGeometry(0.55, 0.42, 0.55);
  this.engine = new THREE.Mesh(engGeo, engineMat);
  this.engine.add(new THREE.LineSegments(new THREE.EdgesGeometry(engGeo), edgeColor));
  g.add(this.engine);

  // КПП
  var trGeo = new THREE.BoxGeometry(0.4, 0.34, 0.45);
  this.transmission = new THREE.Mesh(trGeo, transMat);
  this.transmission.add(new THREE.LineSegments(new THREE.EdgesGeometry(trGeo), edgeColor));
  g.add(this.transmission);

  // Карданный вал (масштабируется по длине)
  var shaftGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
  shaftGeo.rotateZ(Math.PI / 2);
  this.driveshaft = new THREE.Mesh(shaftGeo, transMat);
  g.add(this.driveshaft);

  // Тяговая батарея (плоский блок в полу)
  var batGeo = new THREE.BoxGeometry(1, 0.08, 0.9);
  this.battery = new THREE.Mesh(batGeo, batteryMat);
  this.battery.add(new THREE.LineSegments(new THREE.EdgesGeometry(batGeo), edgeColor));
  g.add(this.battery);

  // Свечение от агрегатов
  this.engineLight = new THREE.PointLight(0xff5544, 2.2, 3);
  g.add(this.engineLight);

  this.batteryLight = new THREE.PointLight(0x22d3ee, 1.5, 3);
  g.add(this.batteryLight);

  this.internalsGroup = g;
  this.group.add(g);
};

CarModel.prototype.updateInternals = function (p) {
  var clr = p.stations[0].y[0];
  var wfx = p.wheelFront;
  var wrx = p.wheelRear;

  // ДВС — в подкапотном пространстве
  var engX = wfx - 0.15;
  var engY = clr + 0.45;
  this.engine.position.set(engX, engY, 0);
  this.engineLight.position.set(engX, engY, 0);

  // КПП — сразу за ДВС
  var trX = engX + 0.55;
  this.transmission.position.set(trX, clr + 0.4, 0);

  // Карданный вал: от КПП к заднему мосту
  var shaftStart = trX + 0.25;
  var shaftLen = Math.max(0.2, wrx - shaftStart);
  this.driveshaft.position.set((shaftStart + wrx) / 2, clr + 0.36, 0);
  this.driveshaft.scale.set(shaftLen, 1, 1);

  // Батарея в полу между осями
  var batX = (wfx + wrx) / 2;
  var batW = Math.max(0.4, (wrx - wfx) * 0.62);
  this.battery.position.set(batX, clr + 0.14, 0);
  this.battery.scale.set(batW, 1, 1);
  this.batteryLight.position.set(batX, clr + 0.22, 0);
};

/* Создание колеса с базовыми размерами (radius=1, width=1) — масштабируется при update */
function makeWheel() {
  var group = new THREE.Group();
  var rotor = new THREE.Group();
  group.add(rotor);

  var tireMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b, metalness: 0.2, roughness: 0.9,
    transparent: true, opacity: 0.9
  });
  var rimMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6, metalness: 0.7, roughness: 0.3,
    transparent: true, opacity: 0.55
  });
  var spokeMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa, metalness: 0.85, roughness: 0.25
  });
  var caliperMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.6,
    metalness: 0.4, roughness: 0.5
  });
  var discMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0, metalness: 0.9, roughness: 0.2
  });

  // Шина
  var tireGeo = new THREE.CylinderGeometry(1, 1, 1, 24);
  tireGeo.rotateZ(Math.PI / 2);
  var tire = new THREE.Mesh(tireGeo, tireMat);
  rotor.add(tire);
  rotor.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(tireGeo, 25),
    new THREE.LineBasicMaterial({ color: 0x0f172a, transparent: true, opacity: 0.7 })
  ));

  // Обод
  var rimGeo = new THREE.CylinderGeometry(0.72, 0.72, 0.92, 24);
  rimGeo.rotateZ(Math.PI / 2);
  var rim = new THREE.Mesh(rimGeo, rimMat);
  rotor.add(rim);
  rotor.add(new THREE.LineSegments(
    new THREE.EdgesGeometry(rimGeo, 15),
    new THREE.LineBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.7 })
  ));

  // Спицы (5 полных диаметров = 10 визуальных)
  for (var i = 0; i < 5; i++) {
    var spokeGeo = new THREE.BoxGeometry(0.92, 1.3, 0.07);
    var spoke = new THREE.Mesh(spokeGeo, spokeMat);
    spoke.rotation.x = (i / 5) * Math.PI * 2;
    rotor.add(spoke);
    rotor.add(new THREE.LineSegments(
      new THREE.EdgesGeometry(spokeGeo),
      new THREE.LineBasicMaterial({ color: 0x1e3a8a, transparent: true, opacity: 0.6 })
    ));
  }

  // Тормозной диск
  var discGeo = new THREE.CylinderGeometry(0.5, 0.5, 0.03, 20);
  discGeo.rotateZ(Math.PI / 2);
  var disc = new THREE.Mesh(discGeo, discMat);
  disc.position.x = 0.18;
  rotor.add(disc);

  // Суппорт
  var calGeo = new THREE.BoxGeometry(0.08, 0.32, 0.12);
  var caliper = new THREE.Mesh(calGeo, caliperMat);
  caliper.position.set(0.22, 0.42, 0);
  rotor.add(caliper);

  return { group: group, rotor: rotor };
}

CarModel.prototype.buildWheels = function () {
  this.wheels = [
    makeWheel(), makeWheel(), makeWheel(), makeWheel()
  ];
  for (var i = 0; i < this.wheels.length; i++) {
    this.group.add(this.wheels[i].group);
  }
};

CarModel.prototype.updateWheels = function (p) {
  var wfx = p.wheelFront, wrx = p.wheelRear;
  var rad = p.wheelRadius, wid = p.wheelWidth;
  var zBody = p.stations[3].w[1] * 0.92;
  var arr = [
    { x: wfx, z:  zBody },
    { x: wfx, z: -zBody },
    { x: wrx, z:  zBody },
    { x: wrx, z: -zBody }
  ];
  for (var i = 0; i < 4; i++) {
    var w = this.wheels[i];
    w.group.position.set(arr[i].x, rad, arr[i].z);
    w.group.scale.set(wid, rad, rad);
  }
};

CarModel.prototype.updateBodyPositions = function (p) {
  var pos = this.bodyGeo.attributes.position.array;
  var newPos = computePositions(p);
  for (var i = 0; i < newPos.length; i++) pos[i] = newPos[i];
  this.bodyGeo.attributes.position.needsUpdate = true;
  this.bodyGeo.computeVertexNormals();

  // Пересобираем рёбра и сетку
  this.edgesLines.geometry.dispose();
  this.edgesLines.geometry = new THREE.EdgesGeometry(this.bodyGeo, 1);

  this.meshLines.geometry.dispose();
  this.meshLines.geometry = new THREE.WireframeGeometry(this.bodyGeo);
};

CarModel.prototype.morphTo = function (carType) {
  this.targetParams = cloneParams(carType);
  this.morphT = 0;
};

CarModel.prototype.update = function (dt) {
  // Морфинг
  if (this.morphT < 1) {
    this.morphT = Math.min(1, this.morphT + dt / MORPH_DURATION);
    var t = easeInOut(this.morphT);
    var p = interpolateParams(this.currentParams, this.targetParams, t);
    this.updateBodyPositions(p);
    this.updateInternals(p);
    this.updateWheels(p);

    if (this.morphT >= 1) {
      this.currentParams = cloneParams(this.targetParams);
    }
  }

  // Вращение колёс
  for (var i = 0; i < this.wheels.length; i++) {
    this.wheels[i].rotor.rotation.x -= dt * 2.5;
  }
};

/* ---- Инициализация сцены ---- */
var scene, camera, renderer, controls, carModel;
var heroCurrentIndex = 0;
var heroMorphTimer = 0;
var isDragging = false;
var lastFrameTime = 0;

function initHero3D() {
  var container = document.getElementById('car3dContainer');
  if (!container) return;

  // Гарантируем, что у контейнера есть размер (aspect-ratio может не сработать до layout)
  var width  = container.clientWidth  || 600;
  var height = container.clientHeight || Math.round(width * 0.75);

  scene = new THREE.Scene();

  camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
  camera.position.set(-5.5, 3.4, 5.5);

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  // Свет
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));

  var key = new THREE.DirectionalLight(0xffffff, 1.3);
  key.position.set(6, 8, 6);
  scene.add(key);

  var fill = new THREE.DirectionalLight(0x60a5fa, 0.9);
  fill.position.set(-6, 4, -5);
  scene.add(fill);

  var rim = new THREE.DirectionalLight(0x22d3ee, 0.5);
  rim.position.set(0, 1, -8);
  scene.add(rim);

  var grid = new THREE.GridHelper(10, 20, 0x3b82f6, 0xbfdbfe);
  grid.material.transparent = true;
  grid.material.opacity = 0.35;
  scene.add(grid);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.1;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 14;
  controls.minPolarAngle = 0.25;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.target.set(0, 0.85, 0);

  controls.addEventListener('start', function () { isDragging = true; });
  controls.addEventListener('end',   function () { isDragging = false; });

  carModel = new CarModel();
  scene.add(carModel.group);

  buildHeroDots();

  window.addEventListener('resize', onHeroResize);

  // Гарантированный ре-сайз после того, как браузер всё разложил
  requestAnimationFrame(function () { onHeroResize(); });

  requestAnimationFrame(animateHero);
}

function onHeroResize() {
  var container = document.getElementById('car3dContainer');
  if (!container || !renderer || !camera) return;
  var w = container.clientWidth;
  var h = container.clientHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

function animateHero(time) {
  requestAnimationFrame(animateHero);

  var dt = lastFrameTime ? Math.min(0.05, (time - lastFrameTime) / 1000) : 0.016;
  lastFrameTime = time;

  // Авто-смена класса (только когда пользователь не крутит и морф завершён)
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
      if (i === heroCurrentIndex || carModel.morphT < 1) return;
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

/* =========================================================================
   2. БЫСТРЫЙ АНАЛИЗ ДВИГАТЕЛЕЙ
   ========================================================================= */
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

/* =========================================================================
   3. ТАБЛИЦА ТРАНСМИССИЙ
   ========================================================================= */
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

/* =========================================================================
   4. AI-МАСТЕР
   ========================================================================= */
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

/* =========================================================================
   СТАРТ
   ========================================================================= */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHero3D);
} else {
  initHero3D();
}
