/* =========================================================================
   МоторГид AI — script.js (index.html)
   Без Three.js. Hero = интерактивный SVG X-Ray конфигуратор шасси.
   Содержит:
     1) X-Ray конфигуратор шасси (4 пресета + инженерные справки)
     2) Быстрый анализ двигателей (табы)
     3) Таблица трансмиссий
     4) AI-мастер подбора + интеграция с конфигуратором
   ========================================================================= */
(function () {
  "use strict";

  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* =====================================================================
     1. X-RAY КОНФИГУРАТОР ШАССИ
     ===================================================================== */

  var NODE_INFO = {
    engine: {
      title: "Двигатель внутреннего сгорания",
      subtitle: "Поперечный 4-цилиндровый, турбо",
      stats: [
        { label: "КПД",  value: "33–38%" },
        { label: "Вес",  value: "~120–160 кг" }
      ],
      pro:  "Высокая тяга с низов, доступное обслуживание в любом сервисе",
      risk: "Нагар на клапанах при коротких поездках, износ цепи ГРМ к 150 тыс. км"
    },
    transmission: {
      title: "Коробка передач",
      subtitle: "Гидротрансформаторный автомат (AT)",
      stats: [
        { label: "КПД",  value: "88–92%" },
        { label: "Вес",  value: "~80–110 кг" }
      ],
      pro:  "Плавность и надёжность при регулярной замене масла",
      risk: "Перегрев при буксировке, износ фрикционов при агрессивной езде"
    },
    clutch: {
      title: "Многодисковая муфта / кардан",
      subtitle: "Подключаемый полный привод",
      stats: [
        { label: "КПД",  value: "90–94%" },
        { label: "Вес",  value: "~40–70 кг" }
      ],
      pro:  "Подключает заднюю ось только по необходимости — экономия топлива",
      risk: "Перегрев фрикционов при пробуксовке, регламент замены масла"
    },
    "rear-diff": {
      title: "Задний редуктор",
      subtitle: "Главная пара и дифференциал",
      stats: [
        { label: "Передат. число", value: "3.5–4.1" },
        { label: "Вес",            value: "~35–50 кг" }
      ],
      pro:  "Распределяет момент между колёсами, повышает проходимость",
      risk: "Износ при неверном масле, шум при износе подшипников"
    },
    driveshaft: {
      title: "Карданный вал",
      subtitle: "Передача момента на заднюю ось",
      stats: [
        { label: "КПД",  value: "96–98%" },
        { label: "Вес",  value: "~15–25 кг" }
      ],
      pro:  "Простая и надёжная передача момента на большое расстояние",
      risk: "Вибрации при износе крестовин и подвесного подшипника"
    },
    exhaust: {
      title: "Выхлопная система",
      subtitle: "Приёмная труба, катализатор, глушитель",
      stats: [
        { label: "Противодавление", value: "среднее" },
        { label: "Вес",             value: "~20–35 кг" }
      ],
      pro:  "Снижает токсичность, шум и вибрации",
      risk: "Засорение катализатора, прогорание гофры, коррозия"
    },
    battery: {
      title: "Тяговая батарея",
      subtitle: "Литий-ионная, под полом салона",
      stats: [
        { label: "Ёмкость", value: "60–100 кВт·ч" },
        { label: "Вес",     value: "~350–550 кг" }
      ],
      pro:  "Низкий центр тяжести, тихая работа, рекуперация энергии",
      risk: "Деградация 2–4% в год, дорогая замена при выходе из строя"
    },
    "motor-front": {
      title: "Передний электромотор",
      subtitle: "Тяговый, с редуктором",
      stats: [
        { label: "КПД",      value: "92–96%" },
        { label: "Мощность", value: "150–250 кВт" }
      ],
      pro:  "Мгновенный крутящий момент, минимум обслуживания",
      risk: "Перегрев при длительной нагрузке, износ подшипников"
    },
    "motor-rear": {
      title: "Задний электромотор",
      subtitle: "Тяговый, с редуктором (e-AWD)",
      stats: [
        { label: "КПД",      value: "92–96%" },
        { label: "Мощность", value: "150–250 кВт" }
      ],
      pro:  "Полный привод e-AWD без кардана, точное распределение момента",
      risk: "Перегрев при длительной нагрузке, износ подшипников"
    },
    generator: {
      title: "Стартер-генератор",
      subtitle: "Часть гибридной установки",
      stats: [
        { label: "КПД",      value: "90–94%" },
        { label: "Мощность", value: "30–80 кВт" }
      ],
      pro:  "Вырабатывает электроэнергию и запускает ДВС",
      risk: "Износ привода и необходимость жидкостного охлаждения"
    },
    steering: {
      title: "Рулевая рейка",
      subtitle: "Электроусилитель (EPS)",
      stats: [
        { label: "КПД",  value: "95%+" },
        { label: "Вес",  value: "~12–18 кг" }
      ],
      pro:  "Точная обратная связь, экономия топлива по сравнению с ГУР",
      risk: "Износ рейки при попадании воды, сбои датчика угла"
    }
  };

  var chassis = {
    svg: null,
    switcher: null,
    infoEmpty: null,
    infoContent: null,
    nodes: [],
    currentPreset: "fwd",
    activeNode: null
  };

  function initChassis() {
    var svg = document.getElementById("chassisSvg");
    var switcher = document.getElementById("layoutSwitcher");
    if (!svg || !switcher) return;

    chassis.svg = svg;
    chassis.switcher = switcher;
    chassis.infoEmpty = document.getElementById("nodeInfoEmpty");
    chassis.infoContent = document.getElementById("nodeInfoContent");
    chassis.nodes = $$(".chassis-node", svg);

    /* Переключатель компоновок */
    switcher.addEventListener("click", function (e) {
      var btn = e.target.closest(".layout-btn");
      if (!btn) return;
      var preset = btn.getAttribute("data-preset");
      if (!preset) return;
      setChassisPreset(preset);
    });

    /* Клик по узлу */
    chassis.nodes.forEach(function (node) {
      node.addEventListener("click", function (e) {
        e.stopPropagation();
        var id = node.getAttribute("data-node");
        if (!id) return;
        selectChassisNode(id);
      });
    });

    /* Клик по пустому месту SVG — снимаем выделение */
    svg.addEventListener("click", function (e) {
      if (!e.target.closest(".chassis-node")) {
        clearChassisSelection();
      }
    });

    /* Стартовое состояние */
    setChassisPreset("fwd");
  }

  function setChassisPreset(preset) {
    if (!chassis.svg) return;
    chassis.currentPreset = preset;

    chassis.svg.classList.remove("preset-fwd", "preset-4wd", "preset-hybrid", "preset-electric");
    chassis.svg.classList.add("preset-" + preset);

    /* Видимость узлов */
    chassis.nodes.forEach(function (node) {
      var list = (node.getAttribute("data-presets") || "").split(",");
      var show = list.indexOf(preset) !== -1;
      node.style.opacity = show ? "1" : "0";
      node.style.pointerEvents = show ? "auto" : "none";
    });

    /* Энергопотоки */
    $$(".energy-flows", chassis.svg).forEach(function (flow) {
      var list = (flow.getAttribute("data-presets") || "").split(",");
      var show = list.indexOf(preset) !== -1;
      flow.style.opacity = show ? "1" : "0";
    });

    /* Векторы тяги */
    $$(".torque-front", chassis.svg).forEach(function (t) {
      t.style.opacity = "1";
      t.classList.toggle("torque-electric", preset === "electric" || preset === "hybrid");
    });
    $$(".torque-rear", chassis.svg).forEach(function (t) {
      var show = (preset === "4wd" || preset === "hybrid" || preset === "electric");
      t.style.opacity = show ? "1" : "0";
      t.classList.toggle("torque-electric", preset === "electric" || preset === "hybrid");
    });

    /* UI переключателя */
    $$(".layout-btn", chassis.switcher).forEach(function (btn) {
      var isActive = btn.getAttribute("data-preset") === preset;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
    });

    /* Если выбранный узел больше не виден — снимаем выделение */
    if (chassis.activeNode) {
      var activeEl = chassis.svg.querySelector('.chassis-node[data-node="' + chassis.activeNode + '"]');
      var list = activeEl ? (activeEl.getAttribute("data-presets") || "").split(",") : [];
      if (list.indexOf(preset) === -1) clearChassisSelection();
    }
  }

  function selectChassisNode(nodeId) {
    var info = NODE_INFO[nodeId];
    if (!info) return;
    chassis.activeNode = nodeId;

    chassis.nodes.forEach(function (n) {
      n.classList.toggle("active", n.getAttribute("data-node") === nodeId);
    });

    if (!chassis.infoContent) return;
    chassis.infoContent.innerHTML = buildNodeInfoHTML(info);
    chassis.infoContent.hidden = false;
    if (chassis.infoEmpty) chassis.infoEmpty.hidden = true;
  }

  function clearChassisSelection() {
    chassis.activeNode = null;
    chassis.nodes.forEach(function (n) { n.classList.remove("active"); });
    if (chassis.infoContent) chassis.infoContent.hidden = true;
    if (chassis.infoEmpty) chassis.infoEmpty.hidden = false;
  }

  function buildNodeInfoHTML(info) {
    var statsHtml = info.stats.map(function (s) {
      return '<div class="node-info-stat"><span>' + s.label + '</span><strong>' + s.value + '</strong></div>';
    }).join("");

    return '<h4>' + info.title + '</h4>' +
      '<div class="node-sub">' + info.subtitle + '</div>' +
      '<div class="node-info-grid">' + statsHtml + '</div>' +
      '<div class="node-info-rows">' +
        '<div class="node-info-row pro"><span class="lbl">Плюс</span><span>' + info.pro + '</span></div>' +
        '<div class="node-info-row risk"><span class="lbl">Риск</span><span>' + info.risk + '</span></div>' +
      '</div>';
  }

  /* =====================================================================
     2. БЫСТРЫЙ АНАЛИЗ ДВИГАТЕЛЕЙ
     ===================================================================== */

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

  var engineTabsEl = document.getElementById("engineTabs");
  var enginePanelEl = document.getElementById("enginePanel");
  var activeEngine = "petrol";

  function renderEngineTabs() {
    if (!engineTabsEl) return;
    var html = "";
    Object.keys(ENGINES).forEach(function (key) {
      html += '<button class="tab' + (key === activeEngine ? " active" : "") + '"' +
              ' role="tab" aria-selected="' + (key === activeEngine) + '"' +
              ' data-key="' + key + '">' + ENGINES[key].tab + "</button>";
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

    enginePanelEl.classList.remove("fade-in");
    void enginePanelEl.offsetWidth;
    enginePanelEl.classList.add("fade-in");
  }

  function initEngines() {
    if (!engineTabsEl || !enginePanelEl) return;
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

  /* =====================================================================
     3. ТАБЛИЦА ТРАНСМИССИЙ
     ===================================================================== */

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

  function barClass(v) { return v >= 82 ? "g" : v >= 65 ? "b" : v >= 45 ? "a" : "r"; }

  function metricCell(label, value) {
    return '<td data-label="' + label + '"><div class="metric">' +
      '<div class="bar"><i class="' + barClass(value) + '" data-w="' + value + '"></i></div>' +
      '<span>' + value + '</span></div></td>';
  }

  function initTransmissions() {
    var body = document.getElementById("transmissionBody");
    if (!body) return;

    body.innerHTML = TRANSMISSIONS.map(function (t) {
      return "<tr>" +
        '<td class="name-cell" data-label="Трансмиссия"><div class="t-name">' +
          '<span class="t-ico">' + (ICONS[t.icon] || "") + "</span>" +
          "<span><b>" + t.name + "</b><small>" + t.sub + "</small></span>" +
        "</div></td>" +
        metricCell("Надёжность", t.reliability) +
        metricCell("Плавность", t.smoothness) +
        metricCell("Динамика", t.dynamics) +
        metricCell("Доступность ремонта", t.repair) +
      "</tr>";
    }).join("");

    var barsAnimated = false;
    function animateBars() {
      if (barsAnimated) return;
      barsAnimated = true;
      $$(".bar i", body).forEach(function (bar) {
        setTimeout(function () { bar.style.width = bar.getAttribute("data-w") + "%"; }, 60);
      });
    }

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { animateBars(); obs.disconnect(); }
        });
      }, { threshold: 0.15 });
      obs.observe(body);
    } else {
      animateBars();
    }
  }

/* =========================================================
   4. AI-МАСТЕР
   ========================================================= */
var state = {
  mode: null,
  charging: null,
  horizon: null,
  climate: null,
  load: null,
  priority: null
};
var wizardGrid = document.getElementById("wizardGrid");
var calcBtn = document.getElementById("calcBtn");
var resultZone = document.getElementById("resultZone");
var wizardHint = document.getElementById("wizardHint");

var MODE_TEXT = { city: "город с пробками", highway: "трасса", mixed: "смешанный цикл", offroad: "бездорожье" };
var HORIZON_TEXT = { short: "1–2 года", mid: "3–5 лет", long: "5+ лет" };
var CLIMATE_TEXT = { mild: "мягкая зима (до −15 °C)", harsh: "морозы ниже −25 °C" };
var LOAD_TEXT = { light: "езда налегке", heavy: "полная загрузка / прицеп" };
var ENGINE_LABEL = {
  petrol: "Бензиновый ДВС (атмосферный / турбо)",
  diesel: "Турбодизель",
  hybrid: "Гибрид (HEV / PHEV)",
  electric: "Электромобиль (BEV)"
};

var WIZARD_STEPS = ["mode", "charging", "horizon", "climate", "load", "priority"];

/* --- Инициализация обработчика кликов --- */
function initWizard() {
  if (!wizardGrid) return;

  wizardGrid.addEventListener("click", function (e) {
    var btn = e.target.closest(".option");
    if (!btn) return;
    var key = btn.getAttribute("data-step");
    var val = btn.getAttribute("data-value");
    $$('.option[data-step="' + key + '"]', wizardGrid).forEach(function (el) {
      el.classList.remove("active");
    });
    btn.classList.add("active");
    state[key] = val;
    var box = btn.closest(".step");
    if (box) box.classList.remove("invalid");
    var answered = WIZARD_STEPS.filter(function (k) { return state[k]; }).length;
    if (wizardHint) wizardHint.textContent = "Заполнено " + answered + " из 6 шагов";
  });

  if (calcBtn) {
    calcBtn.addEventListener("click", onCalcClick);
  }
}

/* --- Скоринг двигателей с учётом климата и нагрузки --- */
function scoreEngines(s) {
  var sc = { petrol: 0, diesel: 0, hybrid: 0, electric: 0 };

  /* Режим езды */
  if (s.mode === "city")         { sc.petrol += 1; sc.hybrid += 3; sc.electric += 3; }
  else if (s.mode === "highway") { sc.petrol += 2; sc.diesel += 3; sc.hybrid += 1; sc.electric += 1; }
  else if (s.mode === "mixed")   { sc.petrol += 2; sc.diesel += 2; sc.hybrid += 2; sc.electric += 1; }
  else if (s.mode === "offroad") { sc.petrol += 2; sc.diesel += 4; sc.electric -= 4; }

  /* Розетка */
  if (s.charging === "yes") { sc.electric += 4; sc.hybrid += 2; }
  else { sc.electric -= 6; }

  /* Горизонт */
  if (s.horizon === "short")      { sc.hybrid += 1; sc.electric += 1; }
  else if (s.horizon === "mid")   { sc.petrol += 1; sc.diesel += 1; }
  else if (s.horizon === "long")  { sc.petrol += 2; sc.diesel += 2; sc.electric -= 1; }

  /* Климат */
  if (s.climate === "harsh") {
    sc.electric -= 4;   // −30–40% хода + проблемы зарядки
    sc.diesel += 1;     // дизель тянет, но нужен подогреватель
    sc.petrol += 1;     // у бензина проще холодный пуск
    sc.hybrid -= 1;     // батарея теряет ёмкость, но не критично
  } else {
    sc.electric += 1;
    sc.hybrid += 1;
  }

  /* Нагрузка */
  if (s.load === "heavy") {
    sc.diesel += 2;
    sc.petrol += 1;
    sc.hybrid -= 1;
    sc.electric -= 2;   // запас хода под нагрузкой падает
  } else {
    sc.hybrid += 1;
    sc.electric += 1;
  }

  /* Приоритет */
  if (s.priority === "resource")      { sc.petrol += 2; sc.diesel += 2; sc.hybrid -= 1; }
  else if (s.priority === "dynamics") { sc.petrol += 2; sc.electric += 2; sc.hybrid += 1; sc.diesel += 1; }
  else if (s.priority === "economy")  { sc.hybrid += 3; sc.electric += 2; sc.diesel += 2; sc.petrol -= 1; }

  var best = "petrol";
  Object.keys(sc).forEach(function (k) { if (sc[k] > sc[best]) best = k; });
  return best;
}

/* --- КПП с учётом нагрузки и морозов --- */
function pickGearbox(s, engine) {
  if (engine === "electric") return "Одноступенчатый редуктор (у электромотора нет классической КПП)";
  if (s.mode === "offroad") return "Классический гидротрансформаторный автомат (AT)";

  /* Морозы и тяжёлая нагрузка исключают CVT — только AT или DCT */
  var avoidCVT = (s.load === "heavy" || s.climate === "harsh");

  if (s.priority === "dynamics") {
    return avoidCVT
      ? "Робот DSG/DCT с мокрым сцеплением (усиленный радиатор)"
      : "Робот DSG/DCT с двумя сцеплениями";
  }

  if (s.priority === "economy" && !avoidCVT) {
    return engine === "hybrid"
      ? "Гибридная e-CVT (планетарный ряд + электромоторы)"
      : "Вариатор CVT";
  }

  return "Классический автомат (AT) с дополнительным радиатором";
}

/* --- Привод с учётом климата и нагрузки --- */
function pickDrivetrain(s, engine) {
  if (s.mode === "offroad") {
    return "Полный привод 4WD с понижающей передачей и блокировкой";
  }

  /* Морозы или тяжёлая нагрузка — приоритет полному приводу */
  if (s.climate === "harsh" || s.load === "heavy") {
    if (engine === "electric") return "Полный привод e-AWD (два электромотора на осях)";
    return "Полный привод AWD (муфта или Torsen)";
  }

  if (engine === "electric" && s.priority === "dynamics") return "Полный привод e-AWD";
  if (engine === "electric") return "Задний привод RWD (мотор на задней оси)";
  if (s.priority === "dynamics") return "Полный привод AWD";
  if (s.priority === "economy") return "Передний привод FWD";
  return "Передний привод FWD (для трассовых седанов допустим RWD)";
}

/* --- Пресет X-Ray схемы --- */
function pickChassisPreset(engine, mode, climate, load) {
  if (engine === "electric") return "electric";
  if (engine === "hybrid") return "hybrid";
  if (engine === "diesel") return "4wd";
  /* Бензин + суровые условия → показываем 4WD схему */
  if (climate === "harsh" || load === "heavy" || mode === "offroad") return "4wd";
  return "fwd";
}

/* --- Инженерное обоснование --- */
function buildReason(s, engine) {
  var parts = [];

  parts.push("Режим «" + MODE_TEXT[s.mode] + "» и горизонт «" + HORIZON_TEXT[s.horizon] + "» задают базовые требования к тяге и ресурсу.");

  if (s.charging === "yes") {
    parts.push("Розетка доступна — это открывает электротягу и подключаемые гибриды без риска «пустого бака».");
  } else {
    parts.push("Розетки нет — ставка на установку без внешней зарядки: инфраструктура АЗС полностью закрывает сценарий.");
  }

  if (s.climate === "harsh") {
    if (engine === "diesel") {
      parts.push("Морозы ниже −25 °C: дизелю обязателен предпусковой подогреватель (Webasto/Eberspächer) и зимнее топливо — иначе топливная аппаратура и запуск под угрозой.");
    } else if (engine === "electric") {
      parts.push("Морозы ниже −25 °C: запас хода электромобиля падает на 30–40%, а зарядка замедляется — это учтено в оценке.");
    } else {
      parts.push("Морозы ниже −25 °C: рекомендован предпусковой подогреватель и масло 0W для уверенного холодного пуска.");
    }
  }

  if (s.load === "heavy") {
    parts.push("Полная загрузка / прицеп: нужен момент с низов и запас крутящего — CVT исключён из рассмотрения, приоритет у классического AT и полного привода.");
  }

  if (s.priority === "resource") {
    parts.push("Приоритет «ресурс и дешёвый ремонт» смещает выбор к простым, ремонтопригодным решениям.");
  } else if (s.priority === "dynamics") {
    parts.push("Приоритет «динамика и технологии» требует быстрого отклика и современных алгоритмов управления.");
  } else {
    parts.push("Приоритет «минимальный расход» выводит на первый план КПД установки и эффективность в частотном режиме движения.");
  }

  if (engine === "electric") {
    parts.push("Итог: минимум обслуживания и самая низкая стоимость километра при регулярной зарядке.");
  } else if (engine === "hybrid") {
    parts.push("Итог: лучший компромисс для города — электромотор берёт пробки и старты.");
  } else if (engine === "diesel") {
    parts.push("Итог: максимальная тяга и минимальный расход на трассе и в тяжёлых условиях.");
  } else {
    parts.push("Итог: сбалансированное решение с простым обслуживанием в любом сервисе.");
  }

  return parts.join(" ");
}

/* --- Валидация --- */
function validateWizard() {
  var miss = [];
  WIZARD_STEPS.forEach(function (k) {
    if (!state[k]) {
      miss.push(k);
      var box = wizardGrid.querySelector('.step[data-step="' + k + '"]');
      if (box) box.classList.add("invalid");
    }
  });
  return miss;
}

/* --- Карточка результата --- */
function renderResult(engine, preset) {
  if (!resultZone) return;
  var gearbox = pickGearbox(state, engine);
  var drivetrain = pickDrivetrain(state, engine);
  var reason = buildReason(state, engine);
  var presetLabel = PRESET_LABEL[preset] || preset;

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
        '<a href="#hero" class="btn btn-primary btn-sm result-schema-link" data-preset="' + preset + '">Схема: ' + presetLabel + ' ↑</a>' +
      '</div>' +
    '</div>';

  var schemaLink = resultZone.querySelector(".result-schema-link");
  if (schemaLink) {
    schemaLink.addEventListener("click", function () { setChassisPreset(preset); });
  }

  setChassisPreset(preset);

  // Подбор автомобилей под сценарий (после рендера результата)
  renderCarPicks(state);
}

/* --- Обработчик «Рассчитать» --- */
function onCalcClick() {
  var miss = validateWizard();
  if (miss.length > 0) {
    if (wizardHint) wizardHint.textContent = "Осталось ответить на " + miss.length + " вопрос(а) из 6";
    if (resultZone) resultZone.innerHTML = "";
    var first = wizardGrid.querySelector('.step[data-step="' + miss[0] + '"]');
    if (first) first.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  var orig = calcBtn.innerHTML;
  calcBtn.disabled = true;
  calcBtn.innerHTML = '<span class="spin"></span> AI анализирует…';
  if (wizardHint) wizardHint.textContent = "Сопоставляем 6 параметров с инженерной базой…";
  if (resultZone) {
    resultZone.innerHTML =
      '<div class="analyzing"><span>Обработка 6 параметров…</span><span class="analyzing-bar"><i></i></span></div>';
  }

  setTimeout(function () {
    var engine = scoreEngines(state);
    var preset = pickChassisPreset(engine, state.mode, state.climate, state.load);
    renderResult(engine, preset);
    calcBtn.disabled = false;
    calcBtn.innerHTML = orig;
    if (wizardHint) wizardHint.textContent = "Готово. Схема шасси в Hero обновлена под вашу конфигурацию.";
    if (resultZone) resultZone.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, 500);
}

/* --- Связь с X-Ray схемой (без изменений) --- */
var PRESET_LABEL = {
  fwd: "ДВС + АКПП (FWD)",
  "4wd": "Дизель + 4WD",
  hybrid: "Гибрид",
  electric: "Электро (e-AWD)"
};
  /* =====================================================================
     5. ПОДБОР АВТОМОБИЛЕЙ ПОД СЦЕНАРИЙ (связка с test.html)
     ===================================================================== */

  var CARS_DB = null;

  function loadCarsForPicks() {
    if (CARS_DB) return Promise.resolve(CARS_DB);
    return fetch("cars.json")
      .then(function (res) {
        if (!res.ok) throw new Error("cars.json not loaded");
        return res.json();
      })
      .then(function (data) {
        CARS_DB = data;
        return data;
      })
      .catch(function (e) {
        console.warn("Не удалось загрузить cars.json для подбора:", e);
        return null;
      });
  }

  function pickCarsForScenario(answers, db) {
    if (!db) return [];

    var wantsHybrid   = answers.charging === "yes" && answers.priority === "economy";
    var wantsElectric = answers.charging === "yes" &&
                        (answers.mode === "city" || answers.mode === "mixed") &&
                        answers.climate !== "harsh";
    var wants4wd      = answers.mode === "offroad" || answers.load === "heavy" || answers.climate === "harsh";
    var wantsReliable = answers.priority === "resource";
    var wantsDiesel   = answers.mode === "highway" || answers.load === "heavy";

    var picks = [];

    Object.keys(db).forEach(function (make) {
      var models = db[make];
      Object.keys(models).forEach(function (model) {
        var years = models[model];
        Object.keys(years).forEach(function (yearRange) {
          var engines = years[yearRange];
          engines.forEach(function (eng) {
            var engineName = typeof eng === "string" ? eng : eng.name;
            var fuel = typeof eng === "string" ? guessFuel(eng) : eng.fuel;
            var drive = typeof eng === "string" ? guessDrive(eng) : eng.drive;

            var score = 0;

            // Электро — сильный приоритет, если сценарий это позволяет
            if (wantsElectric && fuel === "electric") score += 5;
            // Если электро не желанно, но всё же попалось — не даём ему выиграть
            if (!wantsElectric && fuel === "electric") score -= 2;

            // Гибрид
            if (wantsHybrid && fuel === "hybrid") score += 4;
            if (answers.mode === "city" && fuel === "hybrid") score += 1;

            // Полный привод
            if (wants4wd && (drive === "awd" || drive === "4wd")) score += 3;

            // Дизель
            if (wantsDiesel && fuel === "diesel") score += 2;

            // Надёжность по марке
            var mk = make.toLowerCase();
            if (wantsReliable && /toyota|mazda|honda|lexus/i.test(mk)) score += 3;

            // Экономичность
            if (answers.priority === "economy" && fuel !== "diesel" && fuel !== "electric" &&
                /1\.[46]|2\.0/.test(engineName)) score += 1;

            // Город
            if (answers.mode === "city" && /1\.[46]|2\.0/.test(engineName)) score += 1;

            // Горизонт владения
            if (answers.horizon === "long" && /toyota|mazda|skoda|volkswagen/i.test(mk)) score += 2;
            if (answers.horizon === "short" && /kia|hyundai|chery|haval|geely/i.test(mk)) score += 2;

            if (score >= 3) {
              picks.push({
                make: make,
                model: model,
                year: yearRange,
                engine: engineName,
                fuel: fuel,
                drive: drive,
                score: score
              });
            }
          });
        });
      });
    });

    picks.sort(function (a, b) { return b.score - a.score; });

    // Сначала — по одной модели от каждой марки
    var seenMake = {};
    var seenModel = {};
    var unique = [];

    picks.forEach(function (p) {
      var mKey = p.make + "|" + p.model;
      if (seenModel[mKey]) return;
      if (seenMake[p.make]) return; // одна модель на марку
      seenModel[mKey] = true;
      seenMake[p.make] = true;
      unique.push(p);
    });

    // Добираем остальные, если меньше 6
    picks.forEach(function (p) {
      if (unique.length >= 6) return;
      var mKey = p.make + "|" + p.model;
      if (seenModel[mKey]) return;
      seenModel[mKey] = true;
      unique.push(p);
    });

    return unique.slice(0, 6);
  }   // ← ЗАКРЫВАЮЩАЯ СКОБКА ФУНКЦИИ pickCarsForScenario

  // Фолбэк для старого формата (если попадётся строка)
  function guessFuel(name) {
    var s = String(name).toLowerCase();
    if (/hybrid/.test(s)) return "hybrid";
    if (/diesel|tdi|dci|d4ha|k9k|tdci/.test(s)) return "diesel";
    if (/electric|ev|bev/.test(s)) return "electric";
    return "petrol";
  }
  function guessDrive(name) {
    var s = String(name).toLowerCase();
    if (/4wd|awd/.test(s)) return "4wd";
    return "fwd";
  }

  function renderCarPicks(answers) {
    loadCarsForPicks().then(function (db) {
      if (!db) return;

      var engine = scoreEngines(answers);

      // Если рекомендован электро, а в базе нет BEV — предупреждаем
      if (engine === "electric") {
        var hasEV = false;
        Object.keys(db).forEach(function (mk) {
          Object.keys(db[mk]).forEach(function (md) {
            Object.keys(db[mk][md]).forEach(function (yr) {
              db[mk][md][yr].forEach(function (eng) {
                var fuel = typeof eng === "string" ? guessFuel(eng) : eng.fuel;
                if (fuel === "electric") hasEV = true;
              });
            });
          });
        });
        if (!hasEV) {
          var zone = document.getElementById("resultZone");
          if (zone) {
            zone.insertAdjacentHTML("beforeend",
              '<div class="picks-block">' +
                '<div class="picks-head">' +
                  '<h4>Автомобили под ваш сценарий</h4>' +
                  '<span class="picks-sub">В базе пока нет электромобилей — выберите гибрид или ДВС для просмотра вариантов.</span>' +
                '</div>' +
              '</div>');
          }
          return;
        }
      }

      var picks = pickCarsForScenario(answers, db);
      if (!picks.length) return;

      var zone = document.getElementById("resultZone");
      if (!zone) return;

      var old = zone.querySelector(".picks-block");
      if (old) old.remove();

      var html =
        '<div class="picks-block">' +
          '<div class="picks-head">' +
            '<h4>Автомобили под ваш сценарий</h4>' +
            '<span class="picks-sub">Нажмите «Проверить надёжность» — откроется детальный разбор с отзывами и ссылками</span>' +
          '</div>' +
          '<div class="picks-grid">' +
            picks.map(function (p) {
              var href = "test.html?make=" + encodeURIComponent(p.make) +
                         "&model=" + encodeURIComponent(p.model) +
                         "&year=" + encodeURIComponent(p.year) +
                         "&engine=" + encodeURIComponent(p.engine);
              return (
                '<div class="pick-card">' +
                  '<div class="pick-title">' + p.make + ' ' + p.model + '</div>' +
                  '<div class="pick-meta">' + p.year + ' · ' + p.engine + '</div>' +
                  '<a class="btn btn-primary btn-sm pick-btn" href="' + href + '">Проверить надёжность</a>' +
                '</div>'
              );
            }).join("") +
          '</div>' +
        '</div>';

      zone.insertAdjacentHTML("beforeend", html);
    });
  }
  /* =====================================================================
     СТАРТ
     ===================================================================== */
  function initAll() {
    initChassis();
    initEngines();
    initTransmissions();
    initWizard();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
