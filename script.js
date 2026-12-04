/**
 * МоторГид AI — скрипт главной страницы (index.html).
 * Включает: 3D-сцену Three.js (Hero), табы двигателей, таблицу трансмиссий, AI-мастер.
 */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

(function () {
  "use strict";

  /* =========================================================
     УТИЛИТЫ
     ========================================================= */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var easeInOut = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* =========================================================
     1. HERO — 3D CAD-СЦЕНА THREE.JS
     ========================================================= */
  var container = document.getElementById("canvas-container");
  var labelEl = document.getElementById("heroBodyLabel");
  var dotsEl = document.getElementById("heroBodyDots");

  if (container && labelEl && dotsEl) {
    // --- Конфигурации 5 классов кузова ---
    var CAR_TYPES = [
      { 
        name: "Бизнес-седан", 
        bodyLen: 4.8, bodyWidth: 1.85, bodyHeight: 1.45, cabinOffset: 0.2, rearOverhang: 1.0,
        wheelRadius: 0.35, rideHeight: 0.15, color: 0x2563eb 
      },
      { 
        name: "Универсал / Shooting Brake", 
        bodyLen: 5.0, bodyWidth: 1.85, bodyHeight: 1.55, cabinOffset: 0.1, rearOverhang: 1.3,
        wheelRadius: 0.36, rideHeight: 0.18, color: 0x0ea5e9 
      },
      { 
        name: "Среднеразмерный кроссовер", 
        bodyLen: 4.7, bodyWidth: 1.90, bodyHeight: 1.70, cabinOffset: 0.3, rearOverhang: 0.9,
        wheelRadius: 0.40, rideHeight: 0.25, color: 0x10b981 
      },
      { 
        name: "Рамный внедорожник", 
        bodyLen: 4.9, bodyWidth: 1.95, bodyHeight: 1.90, cabinOffset: 0.4, rearOverhang: 1.0,
        wheelRadius: 0.45, rideHeight: 0.35, color: 0xf59e0b 
      },
      { 
        name: "Бизнес-минивэн", 
        bodyLen: 5.1, bodyWidth: 1.90, bodyHeight: 1.85, cabinOffset: -0.2, rearOverhang: 1.1,
        wheelRadius: 0.38, rideHeight: 0.20, color: 0x8b5cf6 
      }
    ];

    // --- Инициализация сцены ---
    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0xf8fafc); // Светлый фон под стиль blueprint

    var camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(5, 3.5, 6);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Освещение
    var ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);
    var dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 8, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    scene.add(dirLight);
    var rimLight = new THREE.DirectionalLight(0x3b82f6, 0.5);
    rimLight.position.set(-5, 2, -5);
    scene.add(rimLight);

    // Пол (координатная сетка)
    var gridHelper = new THREE.GridHelper(12, 24, 0xcbd5e1, 0xe2e8f0);
    scene.add(gridHelper);
    var planeGeo = new THREE.PlaneGeometry(12, 12);
    var planeMat = new THREE.ShadowMaterial({ opacity: 0.1 });
    var plane = new THREE.Mesh(planeGeo, planeMat);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.01;
    plane.receiveShadow = true;
    scene.add(plane);

    // Контролы
    var controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 1.5;
    controls.minDistance = 4;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI / 2 - 0.05; // Не даём уйти под пол

    // --- Материалы ---
    var glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd, transparent: true, opacity: 0.25, roughness: 0.1, metalness: 0.1, transmission: 0.6, thickness: 0.5
    });
    var bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1e3a8a, transparent: true, opacity: 0.15, roughness: 0.2, metalness: 0.8, clearcoat: 1.0
    });
    var edgeMaterial = new THREE.LineBasicMaterial({ color: 0x1d4ed8, linewidth: 1.5 });
    var highlightEdgeMaterial = new THREE.LineBasicMaterial({ color: 0x60a5fa, linewidth: 2 });
    
    // Рентген-материалы
    var engineMat = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.5, roughness: 0.4 });
    var batteryMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x065f46, emissiveIntensity: 0.6, roughness: 0.3 });
    var motorMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0369a1, emissiveIntensity: 0.5, roughness: 0.3 });
    var driveshaftMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x92400e, emissiveIntensity: 0.4 });

    // --- Группа автомобиля ---
    var carGroup = new THREE.Group();
    scene.add(carGroup);

    // Хранилище ссылок на меши для анимации морфинга
    var carParts = {
      mainBody: null, cabin: null, hood: null,
      wheels: [], calipers: [],
      engine: null, battery: null, motor: null, driveshaft: null
    };

    // --- Функция создания CAD-геометрии с рёбрами ---
    function createWireframeMesh(geometry, material, edgeMat) {
      var group = new THREE.Group();
      var mesh = new THREE.Mesh(geometry, material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
      
      var edges = new THREE.EdgesGeometry(geometry, 15); // 15 градусов порог для чётких граней
      var line = new THREE.LineSegments(edges, edgeMat || edgeMaterial);
      group.add(line);
      return group;
    }

    // --- Сборка автомобиля ---
    function buildCar() {
      // 1. Основной кузов (низ)
      var bodyGeo = new THREE.BoxGeometry(1, 1, 1);
      carParts.mainBody = createWireframeMesh(bodyGeo, bodyMaterial, highlightEdgeMaterial);
      carGroup.add(carParts.mainBody);

      // 2. Кабина (стекло)
      var cabinGeo = new THREE.BoxGeometry(1, 1, 1);
      carParts.cabin = createWireframeMesh(cabinGeo, glassMaterial, highlightEdgeMaterial);
      carGroup.add(carParts.cabin);

      // 3. Капот (выштамповка)
      var hoodGeo = new THREE.BoxGeometry(1, 1, 1);
      carParts.hood = createWireframeMesh(hoodGeo, bodyMaterial, edgeMaterial);
      carGroup.add(carParts.hood);

      // 4. Колёса и суппорты
      for (var i = 0; i < 4; i++) {
        var wheelGroup = new THREE.Group();
        var tireGeo = new THREE.CylinderGeometry(1, 1, 0.25, 24);
        tireGeo.rotateZ(Math.PI / 2);
        var tire = createWireframeMesh(tireGeo, new THREE.MeshStandardMaterial({color: 0x1e293b, roughness: 0.9}), highlightEdgeMaterial);
        wheelGroup.add(tire);

        // Диск (упрощённый)
        var rimGeo = new THREE.CylinderGeometry(0.7, 0.7, 0.26, 8);
        rimGeo.rotateZ(Math.PI / 2);
        var rim = new THREE.Mesh(rimGeo, new THREE.MeshStandardMaterial({color: 0x94a3b8, metalness: 0.9, roughness: 0.2}));
        wheelGroup.add(rim);

        // Тормозной суппорт (за спицами)
        var caliperGeo = new THREE.BoxGeometry(0.15, 0.4, 0.3);
        var caliper = new THREE.Mesh(caliperGeo, new THREE.MeshStandardMaterial({color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.3}));
        caliper.position.set(0, 0.3, 0.15);
        wheelGroup.add(caliper);
        carParts.calipers.push(caliper);

        wheelGroup.castShadow = true;
        carGroup.add(wheelGroup);
        carParts.wheels.push(wheelGroup);
      }

      // 5. Рентген-агрегаты
      // ДВС (спереди)
      carParts.engine = createWireframeMesh(new THREE.BoxGeometry(1, 1, 1), engineMat, highlightEdgeMaterial);
      carGroup.add(carParts.engine);
      
      // Электромотор (для гибридов/электро, позиционируется рядом)
      carParts.motor = createWireframeMesh(new THREE.CylinderGeometry(0.4, 0.4, 0.6, 16), motorMat, highlightEdgeMaterial);
      carParts.motor.rotation.z = Math.PI / 2;
      carGroup.add(carParts.motor);

      // Батарея (в полу)
      carParts.battery = createWireframeMesh(new THREE.BoxGeometry(1, 1, 1), batteryMat, highlightEdgeMaterial);
      carGroup.add(carParts.battery);

      // Карданный вал / приводы
      var shaftGeo = new THREE.CylinderGeometry(0.05, 0.05, 1, 8);
      shaftGeo.rotateZ(Math.PI / 2);
      carParts.driveshaft = new THREE.Mesh(shaftGeo, driveshaftMat);
      carGroup.add(carParts.driveshaft);
    }

    buildCar();

    // --- Логика морфинга (плавное изменение параметров) ---
    var currentConfig = { ...CAR_TYPES[0] };
    var targetConfig = { ...CAR_TYPES[0] };
    var isMorphing = false;
    var morphProgress = 0;
    var currentIndex = 0;

    function updateCarGeometry() {
      var t = easeInOut(Math.min(1, morphProgress));
      
      // Интерполяция текущих значений к целевым
      var c = {
        bodyLen: lerp(currentConfig.bodyLen, targetConfig.bodyLen, t),
        bodyWidth: lerp(currentConfig.bodyWidth, targetConfig.bodyWidth, t),
        bodyHeight: lerp(currentConfig.bodyHeight, targetConfig.bodyHeight, t),
        cabinOffset: lerp(currentConfig.cabinOffset, targetConfig.cabinOffset, t),
        rearOverhang: lerp(currentConfig.rearOverhang, targetConfig.rearOverhang, t),
        wheelRadius: lerp(currentConfig.wheelRadius, targetConfig.wheelRadius, t),
        rideHeight: lerp(currentConfig.rideHeight, targetConfig.rideHeight, t),
        color: targetConfig.color // Цвет меняем мгновенно или можно добавить lerp цвета
      };

      var wheelBase = 2.8; // Фиксированная колёсная база для простоты
      var frontX = -wheelBase / 2;
      var rearX = wheelBase / 2;
      var totalLen = c.bodyLen;
      var frontOverhang = (totalLen - wheelBase - c.rearOverhang) / 2 + 0.2;
      var rearOverhangActual = totalLen - wheelBase - frontOverhang;

      var bodyY = c.rideHeight + c.bodyHeight / 2;
      var cabinY = c.rideHeight + c.bodyHeight + 0.35;

      // 1. Основной кузов
      carParts.mainBody.scale.set(totalLen, c.bodyHeight, c.bodyWidth);
      carParts.mainBody.position.set((rearOverhangActual - frontOverhang) / 2, bodyY, 0);

      // 2. Кабина
      var cabinLen = wheelBase * 0.75;
      var cabinWidth = c.bodyWidth * 0.92;
      carParts.cabin.scale.set(cabinLen, 0.7, cabinWidth);
      carParts.cabin.position.set(c.cabinOffset, cabinY, 0);

      // 3. Капот
      carParts.hood.scale.set(frontOverhang * 0.8, c.bodyHeight * 0.3, c.bodyWidth * 0.95);
      carParts.hood.position.set(-wheelBase / 2 - frontOverhang * 0.4, bodyY + c.bodyHeight * 0.1, 0);

      // 4. Колёса
      var wheelY = c.wheelRadius;
      var wheelZ = c.bodyWidth / 2 - 0.05;
      var wheelPositions = [
        { x: frontX, z: -wheelZ }, { x: frontX, z: wheelZ },
        { x: rearX, z: -wheelZ },  { x: rearX, z: wheelZ }
      ];
      
      carParts.wheels.forEach(function(wheel, i) {
        wheel.scale.set(c.wheelRadius, c.wheelRadius, 1);
        wheel.position.set(wheelPositions[i].x, wheelY, wheelPositions[i].z);
      });

      // 5. Рентген-агрегаты
      // ДВС спереди
      carParts.engine.scale.set(0.6, 0.5, 0.7);
      carParts.engine.position.set(frontX + 0.4, c.rideHeight + 0.4, 0);
      
      // Электромотор (рядом с ДВС или сзади для электромобилей, тут универсально)
      carParts.motor.scale.set(c.wheelRadius * 0.8, c.wheelRadius * 0.8, 0.5);
      carParts.motor.position.set(rearX - 0.3, c.rideHeight + 0.3, 0);

      // Батарея в полу
      var batLen = wheelBase * 0.8;
      carParts.battery.scale.set(batLen, 0.15, c.bodyWidth * 0.85);
      carParts.battery.position.set(0, c.rideHeight + 0.08, 0);

      // Карданный вал
      carParts.driveshaft.scale.set(1, 1, wheelBase * 0.9);
      carParts.driveshaft.position.set(0, c.rideHeight + 0.25, 0);

      // Обновление цвета рёбер
      var edgeColor = new THREE.Color(c.color);
      highlightEdgeMaterial.color = edgeColor;
      bodyMaterial.color = edgeColor;

      if (morphProgress < 1) {
        morphProgress += 0.025; // Скорость морфинга
      } else {
        isMorphing = false;
        currentConfig = { ...targetConfig };
      }
    }

    function switchCarType(index) {
      if (index === currentIndex && !isMorphing) return;
      currentIndex = index;
      targetConfig = CAR_TYPES[index];
      currentConfig = { 
        bodyLen: carParts.mainBody.scale.x,
        bodyWidth: carParts.mainBody.scale.z,
        bodyHeight: carParts.mainBody.scale.y,
        cabinOffset: carParts.cabin.position.x,
        rearOverhang: 1.0, // Упрощённо
        wheelRadius: carParts.wheels[0].scale.x,
        rideHeight: carParts.mainBody.position.y - carParts.mainBody.scale.y / 2
      };
      morphProgress = 0;
      isMorphing = true;
      
      // Анимация текста
      labelEl.textContent = CAR_TYPES[index].name;
      labelEl.classList.remove("pop");
      void labelEl.offsetWidth; // Триггер reflow
      labelEl.classList.add("pop");

      // Обновление кнопок
      $$(".body-dots button", dotsEl).forEach(function(btn, i) {
        btn.classList.toggle("active", i === index);
      });
    }

    // --- Генерация кнопок ---
    CAR_TYPES.forEach(function(type, i) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.title = type.name;
      btn.addEventListener("click", function() {
        controls.autoRotate = false; // Остановить вращение при ручном выборе
        setTimeout(function() { controls.autoRotate = true; }, 4000);
        switchCarType(i);
      });
      dotsEl.appendChild(btn);
    });
    // Активируем первую кнопку
    dotsEl.children[0].classList.add("active");

    // --- Обработчики событий ---
    controls.addEventListener('start', function() { controls.autoRotate = false; });
    controls.addEventListener('end', function() { 
      setTimeout(function() { controls.autoRotate = true; }, 3000); 
    });

    window.addEventListener("resize", function() {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    });

    // --- Главный цикл анимации ---
    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      
      if (isMorphing) {
        updateCarGeometry();
      }
      
      // Лёгкое покачивание агрегатов для эффекта "рентгена"
      var time = Date.now() * 0.002;
      if (carParts.battery) carParts.battery.material.emissiveIntensity = 0.4 + Math.sin(time) * 0.2;
      if (carParts.engine) carParts.engine.material.emissiveIntensity = 0.3 + Math.cos(time * 1.5) * 0.2;

      renderer.render(scene, camera);
    }
    animate();
  }

  /* =========================================================
     2. ДВИГАТЕЛИ (Осталось без изменений, как в оригинале)
     ========================================================= */
  var ENGINES = {
    petrol: {
      tab: "Бензин", tag: "Внутреннее сгорание · искровое зажигание", title: "Бензиновый двигатель",
      principle: "Топливо смешивается с воздухом и поджигается искрой от свечи. Расширяющиеся газы толкают поршень вниз, тот вращает коленвал.",
      pros: ["Дешёвое обслуживание и доступные запчасти", "Уверенный запуск в мороз", "Высокая удельная мощность при наддуве"],
      cons: ["Заметно выше расход в городском цикле", "Требователен к качеству топлива", "Меньше тяги на низких оборотах"],
      resource: "250 000 – 350 000 км", resourceNote: "при замене масла каждые 10 000 – 15 000 км"
    },
    diesel: {
      tab: "Дизель", tag: "Внутреннее сгорание · воспламенение от сжатия", title: "Дизельный двигатель",
      principle: "Воздух сжимается до высокой степени и нагревается — топливо впрыскивается и воспламеняется само, без свечи.",
      pros: ["Расход на 25–30% ниже, чем у бензинового", "Высокий крутящий момент с низов", "Большой ресурс блока"],
      cons: ["Дорогая топливная аппаратура: ТНВД и форсунки", "Чувствителен к качеству солярки", "Сажевый фильтр страдает от коротких поездок"],
      resource: "350 000 – 500 000 км", resourceNote: "при исправной топливной системе"
    },
    hybrid: {
      tab: "Гибрид", tag: "Комбинированная установка · ДВС + электромотор", title: "Гибридная силовая установка",
      principle: "Бензиновый мотор работает в паре с электромотором и батареей. Электричество берёт на себя старты и пробки.",
      pros: ["Расход в городе 4–6 л/100 км", "Тихий и плавный старт без рывков", "Тяговая батарея живёт 10+ лет"],
      cons: ["Выше базовая цена автомобиля", "Сложнее конструкция — дороже ремонт", "На трассе экономия падает"],
      resource: "300 000 – 400 000 км (ДВС)", resourceNote: "тяговая батарея — 10–15 лет"
    },
    electric: {
      tab: "Электромобиль", tag: "Тяговая батарея · электромотор", title: "Электромобиль (BEV)",
      principle: "Батарея питает электромотор, тот напрямую крутит колёса. Нет КПП и выхлопа. Момент доступен с нуля оборотов.",
      pros: ["Копейки на километр при зарядке дома", "Мгновенная тяга и почти полная тишина", "Минимум обслуживания"],
      cons: ["Зависимость от зарядной инфраструктуры", "Потеря 25–40% запаса хода зимой", "Дорогая замена батареи вне гарантии"],
      resource: "Батарея: 8–15 лет", resourceNote: "эквивалент 300 000 – 500 000 км до деградации ниже 80%"
    }
  };

  var engineTabsEl = document.getElementById("engineTabs");
  var enginePanelEl = document.getElementById("enginePanel");
  var activeEngine = "petrol";

  function renderEngineTabs() {
    if (!engineTabsEl) return;
    var html = "";
    Object.keys(ENGINES).forEach(function (key) {
      html += '<button class="tab' + (key === activeEngine ? " active" : "") + '" role="tab" aria-selected="' + (key === activeEngine) + '" data-key="' + key + '">' + ENGINES[key].tab + '</button>';
    });
    engineTabsEl.innerHTML = html;
  }

  function renderEnginePanel(key) {
    if (!enginePanelEl) return;
    var e = ENGINES[key];
    var prosHtml = e.pros.map(function (p) { return "<li>" + p + "</li>"; }).join("");
    var consHtml = e.cons.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    enginePanelEl.innerHTML =
      '<div class="engine-grid">' +
        '<div class="engine-principle">' +
          '<span class="engine-tag">' + e.tag + "</span>" +
          "<h3>" + e.title + "</h3>" +
          "<p>" + e.principle + "</p>" +
          '<div class="resource">' +
            '<span class="resource-label">Реальный ресурс</span>' +
            '<span class="resource-value">' + e.resource + "</span>" +
            '<span class="resource-note">' + e.resourceNote + "</span>" +
          "</div>" +
        "</div>" +
        '<div class="engine-lists">' +
          '<div class="list pros"><h4>Плюсы</h4><ul>' + prosHtml + "</ul></div>" +
          '<div class="list cons"><h4>Минусы</h4><ul>' + consHtml + "</ul></div>" +
        "</div>" +
      "</div>" +
      '<div class="engine-footer">' +
        '<a href="engines.html" class="btn-link">Подробный разбор всех ДВС ' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        "</a>" +
      "</div>";
    enginePanelEl.classList.remove("fade-in");
    void enginePanelEl.offsetWidth;
    enginePanelEl.classList.add("fade-in");
  }

  if (engineTabsEl && enginePanelEl) {
    renderEngineTabs();
    renderEnginePanel(activeEngine);
    engineTabsEl.addEventListener("click", function (e) {
      var btn = e.target.closest(".tab");
      if (!btn) return;
      var key = btn.getAttribute("data-key");
      if (!key || key === activeEngine) return;
      activeEngine = key;
      renderEngineTabs();
      renderEnginePanel(key);
    });
  }

  /* =========================================================
     3. ТАБЛИЦА ТРАНСМИССИЙ (Осталось без изменений)
     ========================================================= */
  var TRANSMISSIONS = [
    { name: "Классический автомат", sub: "Гидротрансформатор (AT)", icon: "gear", reliability: 85, smoothness: 92, dynamics: 65, repair: 45 },
    { name: "Вариатор CVT", sub: "Клиноремённая / цепная передача", icon: "cone", reliability: 62, smoothness: 96, dynamics: 55, repair: 55 },
    { name: "Робот DSG / DCT", sub: "Два сцепления, преселектив", icon: "bolt", reliability: 60, smoothness: 78, dynamics: 95, repair: 30 },
    { name: "Механика MT", sub: "Ручное управление, сцепление", icon: "stick", reliability: 95, smoothness: 40, dynamics: 80, repair: 95 }
  ];
  var ICONS = {
    gear: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8"/><path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.9 1.9M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    cone: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 4h3l4 16h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M6.4 9h11M5.6 14h11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" opacity=".65"/></svg>',
    bolt: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M13.4 2.4L5.6 13.2h5.2l-1.4 8.4 8-11.2h-5.3l1.3-8z" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
    stick: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="5" r="2" stroke="currentColor" stroke-width="1.8"/><path d="M12 7v11M9 21h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'
  };

  function barClass(value) {
    if (value >= 82) return "g";
    if (value >= 65) return "b";
    if (value >= 45) return "a";
    return "r";
  }

  function metricCell(label, value) {
    return '<td data-label="' + label + '"><div class="metric"><div class="bar"><i class="' + barClass(value) + '" data-w="' + value + '"></i></div><span>' + value + '</span></div></td>';
  }

  var transmissionBody = document.getElementById("transmissionBody");
  if (transmissionBody) {
    var rowsHtml = TRANSMISSIONS.map(function (t) {
      return "<tr><td class=\"name-cell\" data-label=\"Трансмиссия\"><div class=\"t-name\"><span class=\"t-ico\">" + (ICONS[t.icon] || "") + "</span><span><b>" + t.name + "</b><small>" + t.sub + "</small></span></div></td>" +
        metricCell("Надёжность", t.reliability) + metricCell("Плавность", t.smoothness) + metricCell("Динамика", t.dynamics) + metricCell("Доступность ремонта", t.repair) + "</tr>";
    }).join("");
    transmissionBody.innerHTML = rowsHtml;
    
    var barsAnimated = false;
    function animateBars() {
      if (barsAnimated) return;
      barsAnimated = true;
      $$(".bar i", transmissionBody).forEach(function (bar) {
        var w = bar.getAttribute("data-w");
        setTimeout(function () { bar.style.width = w + "%"; }, 60);
      });
    }
    if ("IntersectionObserver" in window) {
      var tableObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { animateBars(); tableObserver.disconnect(); }
        });
      }, { threshold: 0.15 });
      tableObserver.observe(transmissionBody);
    } else {
      animateBars();
    }
  }

  /* =========================================================
     4. AI-МАСТЕР (Осталось без изменений)
     ========================================================= */
  var state = { mode: null, charging: null, horizon: null, priority: null };
  var wizardGrid = document.getElementById("wizardGrid");
  var calcBtn = document.getElementById("calcBtn");
  var resultZone = document.getElementById("resultZone");
  var wizardHint = document.getElementById("wizardHint");
  var MODE_TEXT = { city: "город с пробками", highway: "трасса", mixed: "смешанный цикл", offroad: "бездорожье" };
  var HORIZON_TEXT = { short: "1–2 года (быстрая смена)", mid: "3–5 лет (среднесрочное)", long: "5+ лет (долгосрочное)" };
  var ENGINE_LABEL = { petrol: "Бензиновый ДВС", diesel: "Турбодизель", hybrid: "Гибрид (HEV/PHEV)", electric: "Электромобиль (BEV)" };

  if (wizardGrid) {
    wizardGrid.addEventListener("click", function (e) {
      var btn = e.target.closest(".option");
      if (!btn) return;
      var stepKey = btn.getAttribute("data-step");
      var value = btn.getAttribute("data-value");
      $$('.option[data-step="' + stepKey + '"]', wizardGrid).forEach(function (el) { el.classList.remove("active"); });
      btn.classList.add("active");
      state[stepKey] = value;
      var stepBox = btn.closest(".step");
      if (stepBox) stepBox.classList.remove("invalid");
      var answered = Object.keys(state).filter(function (k) { return state[k]; }).length;
      if (wizardHint) wizardHint.textContent = "Заполнено " + answered + " из 4 шагов";
    });
  }

  function scoreEngines(s) {
    var score = { petrol: 0, diesel: 0, hybrid: 0, electric: 0 };
    if (s.mode === "city") { score.petrol += 1; score.hybrid += 3; score.electric += 3; }
    else if (s.mode === "highway") { score.petrol += 2; score.diesel += 3; score.hybrid += 1; score.electric += 1; }
    else if (s.mode === "mixed") { score.petrol += 2; score.diesel += 2; score.hybrid += 2; score.electric += 1; }
    else if (s.mode === "offroad") { score.petrol += 2; score.diesel += 4; score.electric -= 4; }
    if (s.charging === "yes") { score.electric += 4; score.hybrid += 2; } else { score.electric -= 6; }
    if (s.horizon === "short") { score.hybrid += 1; score.electric += 1; }
    else if (s.horizon === "mid") { score.petrol += 1; score.diesel += 1; }
    else if (s.horizon === "long") { score.petrol += 2; score.diesel += 2; score.electric -= 1; }
    if (s.priority === "resource") { score.petrol += 2; score.diesel += 2; score.hybrid -= 1; }
    else if (s.priority === "dynamics") { score.petrol += 2; score.electric += 2; score.hybrid += 1; score.diesel += 1; }
    else if (s.priority === "economy") { score.hybrid += 3; score.electric += 2; score.diesel += 2; score.petrol -= 1; }
    var best = "petrol";
    Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
    return best;
  }

  function pickGearbox(s, engine) {
    if (engine === "electric") return "Одноступенчатый редуктор";
    if (s.mode === "offroad") return "Классический гидротрансформатор (AT)";
    if (s.priority === "dynamics") return "Робот DSG/DCT с двумя сцеплениями";
    if (s.priority === "economy") return engine === "hybrid" ? "Гибридная e-CVT" : "Вариатор CVT";
    return "Классический автомат (AT)";
  }

  function pickDrivetrain(s, engine) {
    if (s.mode === "offroad") return "Полный привод 4WD с блокировкой";
    if (engine === "electric" && s.priority === "dynamics") return "Полный привод e-AWD (два мотора)";
    if (engine === "electric") return "Задний привод RWD";
    if (s.priority === "dynamics") return "Полный привод AWD";
    return "Передний привод FWD";
  }

  function buildReason(s, engine) {
    var parts = [];
    parts.push("Режим «" + MODE_TEXT[s.mode] + "» задаёт базовые требования к тяге и тепловому режиму.");
    if (s.charging === "yes") parts.push("Доступ к розетке открывает электротягу и гибриды без риска «пустого бака».");
    else parts.push("Розетки нет, поэтому ставка сделана на силовую установку без внешней зарядки.");
    if (s.priority === "resource") parts.push("Приоритет «максимальный ресурс» смещает выбор к простым, ремонтопригодным решениям.");
    else if (s.priority === "dynamics") parts.push("Приоритет «динамика» требует быстрого отклика и современных алгоритмов управления.");
    else parts.push("Приоритет «минимальный расход» выводит на первый план КПД установки.");
    parts.push("Горизонт владения (" + HORIZON_TEXT[s.horizon] + ") учтён в оценке ресурса и остаточной стоимости.");
    return parts.join(" ");
  }

  function validateWizard() {
    var missing = [];
    ["mode", "charging", "horizon", "priority"].forEach(function (key) {
      if (!state[key]) {
        missing.push(key);
        var box = wizardGrid.querySelector('.step[data-step="' + key + '"]');
        if (box) box.classList.add("invalid");
      }
    });
    return missing;
  }

  function renderResult(engine) {
    if (!resultZone) return;
    var gearbox = pickGearbox(state, engine);
    var drivetrain = pickDrivetrain(state, engine);
    var reason = buildReason(state, engine);
    resultZone.innerHTML =
      '<div class="result-card">' +
        '<div class="result-head"><span class="badge-ico"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 2.5l2.2 6.1L20.5 10l-6.3 1.9L12 18l-2.2-6.1L3.5 10l6.3-1.4L12 2.5z" fill="#ffffff"/></svg></span><div><small>Рекомендуемая связка</small><h3>Персональная конфигурация</h3></div></div>' +
        '<div class="result-grid">' +
          '<div class="result-item"><span>Двигатель</span><strong>' + ENGINE_LABEL[engine] + "</strong></div>" +
          '<div class="result-item"><span>Коробка передач</span><strong>' + gearbox + "</strong></div>" +
          '<div class="result-item"><span>Привод</span><strong>' + drivetrain + "</strong></div>" +
        "</div>" +
        '<div class="result-reason"><b>Инженерное обоснование</b><p>' + reason + "</p></div>" +
        '<div class="result-cta">' +
          '<a href="engines.html" class="btn btn-ghost btn-sm">Разбор двигателей</a>' +
          '<a href="transmissions.html" class="btn btn-ghost btn-sm">Разбор КПП</a>' +
        "</div>" +
      "</div>";
  }

  if (calcBtn) {
    calcBtn.addEventListener("click", function () {
      var missing = validateWizard();
      if (missing.length > 0) {
        if (wizardHint) wizardHint.textContent = "Осталось ответить на " + missing.length + " вопроса";
        if (resultZone) resultZone.innerHTML = "";
        var firstStep = wizardGrid.querySelector('.step[data-step="' + missing[0] + '"]');
        if (firstStep) firstStep.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      var originalHTML = calcBtn.innerHTML;
      calcBtn.disabled = true;
      calcBtn.innerHTML = '<span class="spin"></span> AI анализирует…';
      if (wizardHint) wizardHint.textContent = "Сопоставляем параметры с инженерной базой…";
      if (resultZone) {
        resultZone.innerHTML = '<div class="analyzing"><span>Обработка 4 параметров…</span><span class="analyzing-bar"><i></i></span></div>';
      }
      setTimeout(function () {
        var engine = scoreEngines(state);
        renderResult(engine);
        calcBtn.disabled = false;
        calcBtn.innerHTML = originalHTML;
        if (wizardHint) wizardHint.textContent = "Готово. Конфигурацию можно пересчитать.";
        if (resultZone) resultZone.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 800);
    });
  }

})();