=========================================================================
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
      { x:  0.20, y: [0.15, 0.28, 0.88, 1.42], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  1.00, y: [0.15, 0.28, 0.88, 1.42], w: [0.78, 0.92, 0.90, 0.72] },
      { x:  1.70, y: [0.15, 0.28, 0.86, 1.35], w: [0.76, 0.90, 0.88, 0.70] },
      { x:  2.20, y: [0.15, 0.28, 0.82, 1.25], w: [0.72, 0.86, 0.84, 0.68] },
      { x:  2.60, y: [0.15, 0.28, 0.75, 1.15], w: [0.68, 0.82, 0.80, 0.65] },
      { x:  2.85, y: [0.20, 0.30, 0.65, 0.95], w: [0.60, 0.75, 0.72, 0.58] }
    ],
    wheelFront: -1.50, wheelRear: 1.60,
    wheelRadius: 0.36, wheelWidth: 0.26
  },
  {
    name: "Кроссовер",
    stations: [
      { x: -2.40, y: [0.30, 0.40, 0.60, 0.68], w: [0.42, 0.58, 0.55, 0.38] },
      { x: -2.20, y: [0.25, 0.35, 0.68, 0.78], w: [0.62, 0.78, 0.75, 0.58] },
      { x: -1.90, y: [0.20, 0.32, 0.78, 0.88], w: [0.75, 0.92, 0.88, 0.75] },
      { x: -1.40, y: [0.20, 0.32, 0.88, 0.96], w: [0.82, 0.98, 0.94, 0.82] },
      { x: -0.50, y: [0.20, 0.32, 0.92, 1.02], w: [0.82, 0.98, 0.94, 0.82] },
      { x:  0.20, y: [0.20, 0.32, 0.95, 1.48], w: [0.82, 0.98, 0.94, 0.78] },
      { x:  1.00, y: [0.20, 0.32, 0.95, 1.48], w: [0.82, 0.98, 0.94, 0.78] },
      { x:  1.70, y: [0.20, 0.32, 0.92, 1.42], w: [0.80, 0.96, 0.92, 0.76] },
      { x:  2.15, y: [0.25, 0.35, 0.88, 1.05], w: [0.75, 0.90, 0.86, 0.72] },
      { x:  2.45, y: [0.30, 0.40, 0.75, 0.85], w: [0.55, 0.70, 0.68, 0.50] }
    ],
    wheelFront: -1.45, wheelRear: 1.55,
    wheelRadius: 0.38, wheelWidth: 0.28
  },
  {
    name: "Рамный внедорожник",
    stations: [
      { x: -2.50, y: [0.35, 0.45, 0.65, 0.72], w: [0.45, 0.62, 0.58, 0.42] },
      { x: -2.30, y: [0.30, 0.40, 0.72, 0.82], w: [0.65, 0.82, 0.78, 0.62] },
      { x: -2.00, y: [0.25, 0.38, 0.82, 0.92], w: [0.78, 0.95, 0.92, 0.78] },
      { x: -1.40, y: [0.25, 0.38, 0.92, 1.02], w: [0.85, 1.02, 0.98, 0.85] },
      { x: -0.50, y: [0.25, 0.38, 0.95, 1.05], w: [0.85, 1.02, 0.98, 0.85] },
      { x:  0.20, y: [0.25, 0.38, 0.98, 1.55], w: [0.85, 1.02, 0.98, 0.82] },
      { x:  1.00, y: [0.25, 0.38, 0.98, 1.55], w: [0.85, 1.02, 0.98, 0.82] },
      { x:  1.70, y: [0.25, 0.38, 0.95, 1.50], w: [0.83, 1.00, 0.96, 0.80] },
      { x:  2.20, y: [0.30, 0.40, 0.90, 1.15], w: [0.78, 0.95, 0.90, 0.75] },
      { x:  2.50, y: [0.35, 0.45, 0.78, 0.92], w: [0.58, 0.75, 0.72, 0.55] }
    ],
    wheelFront: -1.55, wheelRear: 1.65,
    wheelRadius: 0.42, wheelWidth: 0.30
  },
  {
    name: "Минивэн",
    stations: [
      { x: -2.35, y: [0.32, 0.42, 0.62, 0.70], w: [0.44, 0.60, 0.56, 0.40] },
      { x: -2.15, y: [0.28, 0.38, 0.70, 0.80], w: [0.64, 0.80, 0.76, 0.60] },
      { x: -1.85, y: [0.22, 0.35, 0.80, 0.90], w: [0.76, 0.94, 0.90, 0.76] },
      { x: -1.40, y: [0.22, 0.35, 0.90, 1.00], w: [0.84, 1.02, 0.98, 0.84] },
      { x: -0.50, y: [0.22, 0.35, 0.94, 1.04], w: [0.84, 1.02, 0.98, 0.84] },
      { x:  0.20, y: [0.22, 0.35, 0.96, 1.58], w: [0.84, 1.02, 0.98, 0.82] },
      { x:  1.00, y: [0.22, 0.35, 0.96, 1.58], w: [0.84, 1.02, 0.98, 0.82] },
      { x:  1.70, y: [0.22, 0.35, 0.94, 1.55], w: [0.82, 1.00, 0.96, 0.80] },
      { x:  2.20, y: [0.22, 0.35, 0.88, 1.45], w: [0.78, 0.96, 0.92, 0.76] },
      { x:  2.55, y: [0.28, 0.38, 0.72, 1.20], w: [0.68, 0.85, 0.80, 0.65] },
      { x:  2.75, y: [0.32, 0.42, 0.58, 0.90], w: [0.52, 0.68, 0.65, 0.50] }
    ],
    wheelFront: -1.40, wheelRear: 1.60,
    wheelRadius: 0.37, wheelWidth: 0.27
  }
];

/* ---- Создание геометрии кузова из stations ---- */
function createCarBody(carType) {
  var group = new THREE.Group();
  var stations = carType.stations;
  
  // Создаем wireframe каркас
  var material = new THREE.LineBasicMaterial({ 
    color: 0x00aaff, 
    linewidth: 2,
    transparent: true,
    opacity: 0.8
  });
  
  // Создаем поперечные сечения
  for (var i = 0; i < stations.length; i++) {
    var station = stations[i];
    var points = [];
    
    // Нижняя линия (пол)
    points.push(new THREE.Vector3(station.x, station.y[0], -station.w[0]));
    points.push(new THREE.Vector3(station.x, station.y[0], station.w[0]));
    
    // Левая боковая линия
    points.push(new THREE.Vector3(station.x, station.y[0], -station.w[0]));
    points.push(new THREE.Vector3(station.x, station.y[1], -station.w[1]));
    points.push(new THREE.Vector3(station.x, station.y[2], -station.w[2]));
    points.push(new THREE.Vector3(station.x, station.y[3], -station.w[3]));
    
    // Крыша
    points.push(new THREE.Vector3(station.x, station.y[3], -station.w[3]));
    points.push(new THREE.Vector3(station.x, station.y[3], station.w[3]));
    
    // Правая боковая линия
    points.push(new THREE.Vector3(station.x, station.y[3], station.w[3]));
    points.push(new THREE.Vector3(station.x, station.y[2], station.w[2]));
    points.push(new THREE.Vector3(station.x, station.y[1], station.w[1]));
    points.push(new THREE.Vector3(station.x, station.y[0], station.w[0]));
    
    var geometry = new THREE.BufferGeometry().setFromPoints(points);
    var line = new THREE.Line(geometry, material);
    group.add(line);
  }
  
  // Создаем продольные линии (соединяем соседние сечения)
  for (var i = 0; i < stations.length - 1; i++) {
    var s1 = stations[i];
    var s2 = stations[i + 1];
    
    // Нижние продольные линии
    var bottomLeft = [
      new THREE.Vector3(s1.x, s1.y[0], -s1.w[0]),
      new THREE.Vector3(s2.x, s2.y[0], -s2.w[0])
    ];
    var bottomRight = [
      new THREE.Vector3(s1.x, s1.y[0], s1.w[0]),
      new THREE.Vector3(s2.x, s2.y[0], s2.w[0])
    ];
    
    // Боковые продольные линии (нижняя часть)
    var sideLeft1 = [
      new THREE.Vector3(s1.x, s1.y[1], -s1.w[1]),
      new THREE.Vector3(s2.x, s2.y[1], -s2.w[1])
    ];
    var sideRight1 = [
      new THREE.Vector3(s1.x, s1.y[1], s1.w[1]),
      new THREE.Vector3(s2.x, s2.y[1], s2.w[1])
    ];
    
    // Боковые продольные линии (средняя часть)
    var sideLeft2 = [
      new THREE.Vector3(s1.x, s1.y[2], -s1.w[2]),
      new THREE.Vector3(s2.x, s2.y[2], -s2.w[2])
    ];
    var sideRight2 = [
      new THREE.Vector3(s1.x, s1.y[2], s1.w[2]),
      new THREE.Vector3(s2.x, s2.y[2], s2.w[2])
    ];
    
    // Крыша продольные линии
    var roofLeft = [
      new THREE.Vector3(s1.x, s1.y[3], -s1.w[3]),
      new THREE.Vector3(s2.x, s2.y[3], -s2.w[3])
    ];
    var roofRight = [
      new THREE.Vector3(s1.x, s1.y[3], s1.w[3]),
      new THREE.Vector3(s2.x, s2.y[3], s2.w[3])
    ];
    
    var lines = [bottomLeft, bottomRight, sideLeft1, sideRight1, 
                 sideLeft2, sideRight2, roofLeft, roofRight];
    
    for (var j = 0; j < lines.length; j++) {
      var geometry = new THREE.BufferGeometry().setFromPoints(lines[j]);
      var line = new THREE.Line(geometry, material);
      group.add(line);
    }
  }
  
  return group;
}

/* ---- Создание колес ---- */
function createWheels(carType) {
  var group = new THREE.Group();
  var wheelMaterial = new THREE.LineBasicMaterial({ 
    color: 0xff6600,
    transparent: true,
    opacity: 0.9
  });
  
  var radius = carType.wheelRadius;
  var width = carType.wheelWidth;
  
  // Передние колеса
  var wheelPositions = [
    { x: carType.wheelFront, z: -width * 2 },
    { x: carType.wheelFront, z: width * 2 },
    { x: carType.wheelRear, z: -width * 2 },
    { x: carType.wheelRear, z: width * 2 }
  ];
  
  for (var i = 0; i < wheelPositions.length; i++) {
    var pos = wheelPositions[i];
    
    // Создаем цилиндр колеса (wireframe)
    var wheelGeometry = new THREE.CylinderGeometry(radius, radius, width, 16, 1, true);
    var wheel = new THREE.LineSegments(
      new THREE.WireframeGeometry(wheelGeometry),
      wheelMaterial
    );
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(pos.x, radius, pos.z);
    group.add(wheel);
    
    // Добавляем диск колеса
    var diskGeometry = new THREE.CircleGeometry(radius * 0.7, 8);
    var disk = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        Array.from({ length: 9 }, function(_, idx) {
          var angle = (idx / 8) * Math.PI * 2;
          return new THREE.Vector3(
            Math.cos(angle) * radius * 0.7,
            Math.sin(angle) * radius * 0.7,
            0
          );
        })
      ),
      wheelMaterial
    );
    disk.rotation.y = Math.PI / 2;
    disk.position.set(pos.x, radius, pos.z);
    group.add(disk);
  }
  
  return group;
}

/* ---- Создание агрегатов (рентген) ---- */
function createComponents(carType) {
  var group = new THREE.Group();
  var componentMaterial = new THREE.LineBasicMaterial({ 
    color: 0x00ff88,
    transparent: true,
    opacity: 0.6
  });
  
  // Двигатель (передняя часть)
  var engineGeometry = new THREE.BoxGeometry(0.8, 0.5, 0.6);
  var engine = new THREE.LineSegments(
    new THREE.WireframeGeometry(engineGeometry),
    componentMaterial
  );
  engine.position.set(-1.8, 0.5, 0);
  group.add(engine);
  
  // Трансмиссия (центр)
  var transmissionGeometry = new THREE.BoxGeometry(1.2, 0.3, 0.4);
  var transmission = new THREE.LineSegments(
    new THREE.WireframeGeometry(transmissionGeometry),
    componentMaterial
  );
  transmission.position.set(0, 0.35, 0);
  group.add(transmission);
  
  // Топливный бак (задняя часть)
  var tankGeometry = new THREE.BoxGeometry(0.6, 0.25, 0.8);
  var tank = new THREE.LineSegments(
    new THREE.WireframeGeometry(tankGeometry),
    componentMaterial
  );
  tank.position.set(1.8, 0.3, 0);
  group.add(tank);
  
  // Выхлопная система
  var exhaustPoints = [
    new THREE.Vector3(-1.4, 0.25, 0.3),
    new THREE.Vector3(0, 0.25, 0.3),
    new THREE.Vector3(1.5, 0.25, 0.3),
    new THREE.Vector3(2.2, 0.25, 0.3)
  ];
  var exhaustGeometry = new THREE.BufferGeometry().setFromPoints(exhaustPoints);
  var exhaust = new THREE.Line(exhaustGeometry, componentMaterial);
  group.add(exhaust);
  
  return group;
}

/* ---- Инициализация 3D-сцены ---- */
function initHeroScene() {
  var container = document.getElementById('hero-3d');
  if (!container) return;
  
  // Сцена
  var scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a0a1a);
  
  // Камера
  var camera = new THREE.PerspectiveCamera(
    45,
    container.clientWidth / container.clientHeight,
    0.1,
    100
  );
  camera.position.set(5, 3, 5);
  camera.lookAt(0, 0.5, 0);
  
  // Рендерер
  var renderer = new THREE.WebGLRenderer({ 
    antialias: true,
    alpha: true
  });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  container.appendChild(renderer.domElement);
  
  // Освещение
  var ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambientLight);
  
  var directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 10, 5);
  scene.add(directionalLight);
  
  // Controls
  var controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;
  controls.minDistance = 3;
  controls.maxDistance = 15;
  controls.maxPolarAngle = Math.PI / 2;
  
  // Создание автомобиля
  var currentCarIndex = 0;
  var carGroup = new THREE.Group();
  scene.add(carGroup);
  
  function buildCar(index) {
    // Очищаем предыдущую модель
    while (carGroup.children.length > 0) {
      carGroup.remove(carGroup.children[0]);
    }
    
    var carType = CAR_TYPES[index];
    
    // Добавляем кузов
    var body = createCarBody(carType);
    carGroup.add(body);
    
    // Добавляем колеса
    var wheels = createWheels(carType);
    carGroup.add(wheels);
    
    // Добавляем агрегаты
    var components = createComponents(carType);
    carGroup.add(components);
    
    // Обновляем название
    var titleEl = document.getElementById('car-type-title');
    if (titleEl) {
      titleEl.textContent = carType.name;
    }
  }
  
  buildCar(currentCarIndex);
  
  // Переключение типов автомобилей
  var buttons = $$('.car-type-btn');
  buttons.forEach(function(btn, idx) {
    btn.addEventListener('click', function() {
      buttons.forEach(function(b) { b.classList.remove('active'); });
      btn.classList.add('active');
      currentCarIndex = idx;
      buildCar(idx);
    });
  });
  
  // Анимация
  var rotationSpeed = 0.005;
  var autoRotate = true;
  
  function animate() {
    requestAnimationFrame(animate);
    
    if (autoRotate) {
      carGroup.rotation.y += rotationSpeed;
    }
    
    controls.update();
    renderer.render(scene, camera);
  }
  
  animate();
  
  // Адаптивность
  window.addEventListener('resize', function() {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  });
  
  // Остановка вращения при взаимодействии
  controls.addEventListener('start', function() {
    autoRotate = false;
  });
  
  controls.addEventListener('end', function() {
    setTimeout(function() {
      autoRotate = true;
    }, 3000);
  });
}

/* =========================================================================
   2. ТАБЫ ДВИГАТЕЛЕЙ
   ========================================================================= */
function initEngineTabs() {
  var tabs = $$('.engine-tab');
  var contents = $$('.engine-content');
  
  tabs.forEach(function(tab) {
    tab.addEventListener('click', function() {
      var target = tab.getAttribute('data-engine');
      
      tabs.forEach(function(t) { t.classList.remove('active'); });
      tab.classList.add('active');
      
      contents.forEach(function(content) {
        if (content.getAttribute('data-engine') === target) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });
    });
  });
}

/* =========================================================================
   3. ТАБЛИЦА ТРАНСМИССИЙ
   ========================================================================= */
function initTransmissionTable() {
  var rows = $$('.transmission-row');
  
  rows.forEach(function(row) {
    row.addEventListener('mouseenter', function() {
      row.style.backgroundColor = 'rgba(0, 170, 255, 0.1)';
    });
    
    row.addEventListener('mouseleave', function() {
      row.style.backgroundColor = '';
    });
  });
}

/* =========================================================================
   4. AI-МАСТЕР ПОДБОРА
   ========================================================================= */
function initAIMaster() {
  var form = document.getElementById('ai-master-form');
  if (!form) return;
  
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    var budget = document.getElementById('budget').value;
    var usage = document.getElementById('usage').value;
    var priority = document.getElementById('priority').value;
    
    // Симуляция AI-подбора
    var resultDiv = document.getElementById('ai-result');
    resultDiv.innerHTML = '<div class="loading">Анализируем ваш запрос...</div>';
    
    setTimeout(function() {
      var recommendations = generateRecommendations(budget, usage, priority);
      displayRecommendations(recommendations);
    }, 1500);
  });
}

function generateRecommendations(budget, usage, priority) {
  // Упрощенная логика подбора
  var cars = [];
  
  if (budget < 2000000) {
    cars.push({
      name: 'Бизнес-седан Comfort',
      price: '1 850 000 ₽',
      engine: '2.0L Turbo, 190 л.с.',
      transmission: '8-АКПП',
      match: 92
    });
  }
  
  if (usage === 'family' || usage === 'both') {
    cars.push({
      name: 'Универсал Family Plus',
      price: '2 450 000 ₽',
      engine: '2.5L Hybrid, 220 л.с.',
      transmission: 'CVT',
      match: 88
    });
  }
  
  if (priority === 'offroad' || usage === 'offroad') {
    cars.push({
      name: 'Внедорожник Explorer',
      price: '3 200 000 ₽',
      engine: '3.0L V6, 280 л.с.',
      transmission: '9-АКПП',
      match: 95
    });
  }
  
  if (cars.length === 0) {
    cars.push({
      name: 'Кроссовер Urban',
      price: '2 100 000 ₽',
      engine: '1.6L Turbo, 150 л.с.',
      transmission: '7-АКПП',
      match: 85
    });
  }
  
  return cars;
}

function displayRecommendations(cars) {
  var resultDiv = document.getElementById('ai-result');
  var html = '<h3>Рекомендуем:</h3><div class="recommendations">';
  
  cars.forEach(function(car) {
    html += '<div class="recommendation-card">';
    html += '<h4>' + car.name + '</h4>';
    html += '<div class="price">' + car.price + '</div>';
    html += '<div class="specs">';
    html += '<p><strong>Двигатель:</strong> ' + car.engine + '</p>';
    html += '<p><strong>Трансмиссия:</strong> ' + car.transmission + '</p>';
    html += '</div>';
    html += '<div class="match-score">Совпадение: ' + car.match + '%</div>';
    html += '</div>';
  });
  
  html += '</div>';
  resultDiv.innerHTML = html;
}

/* =========================================================================
   ИНИЦИАЛИЗАЦИЯ
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function() {
  initHeroScene();
  initEngineTabs();
  initTransmissionTable();
  initAIMaster();
});