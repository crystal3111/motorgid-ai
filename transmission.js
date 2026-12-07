/* =========================================================================
   МоторГид AI — transmissions.js
   Отвечает за: каталог трансмиссий (фильтрация), X-Ray справки,
   анимацию прогресс-баров. IIFE, ES5-стиль.
   ========================================================================= */
(function () {
  "use strict";

  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  function barClass(v) {
    return v >= 82 ? "g" : v >= 65 ? "b" : v >= 45 ? "a" : "r";
  }

  /* ---------------------------------------------------------
     ДАННЫЕ: КАТАЛОГ ТРАНСМИССИЙ
     --------------------------------------------------------- */
  var TRANSMISSIONS = [
    {
      id: "at",
      filter: ["at"],
      tag: "Автомат · гидротрансформатор",
      title: "Классический гидротрансформаторный автомат",
      principle:
        "Момент передаётся через поток ATF-жидкости между насосным и турбинным " +
        "колёсами гидротрансформатора. Планетарные ряды переключают передаточные " +
        "числа. Жёсткой связи двигателя и колёс нет — отсюда плавность и умение " +
        "гасить рывки.",
      design:
        "6–9 ступеней, гидротрансформатор с блокировкой, планетарные ряды, " +
        "гидроблок с соленоидами, ATF-жидкость под давлением 10–20 бар, " +
        "дополнительный радиатор охлаждения.",
      resource: "300–500 тыс. км",
      resourceNote:
        "при замене ATF каждые 60–80 тыс. км, регулярном контроле уровня и чистом радиаторе",
      metrics: { durability: 85, smoothness: 92, dynamics: 65, reparability: 45 },
      pros: [
        "Плавность и комфорт в городе",
        "Прощает ошибки водителя и перегрузки",
        "Ресурс 400+ тыс. км при уходе"
      ],
      cons: [
        "Потеря КПД 8–15% на гидротрансформаторе",
        "Дорогой ремонт гидроблока и фрикционов",
        "Чувствителен к перегреву и грязному ATF"
      ]
    },
    {
      id: "cvt",
      filter: ["cvt"],
      tag: "Вариатор · CVT / Xtronic",
      title: "Вариатор (клиноремённый и цепной)",
      principle:
        "Два конуса с изменяемым диаметром и ремень или цепь между ними. " +
        "Передаточное число меняется плавно, без фиксированных ступеней. " +
        "Двигатель всегда держится в оптимальном режиме, но нагрузка на ремень " +
        "или цепь — постоянная.",
      design:
        "Клиноремённый (Jatco, Bosch) или цепной (Audi, Subaru) вариант, " +
        "шкивы с гидроприводом, гидротрансформатор или многодисковое сцепление " +
        "на входе, CVT-жидкость как рабочее тело.",
      resource: "200–300 тыс. км",
      resourceNote:
        "при замене CVT-жидкости каждые 40–60 тыс. км и спокойной езде без резких стартов",
      metrics: { durability: 55, smoothness: 96, dynamics: 55, reparability: 35 },
      pros: [
        "Идеальная плавность без рывков",
        "Экономия топлива на 5–10% в городе",
        "Компактнее и легче классического AT"
      ],
      cons: [
        "Ремень/цепь тянется — ресурс 150–250 тыс. км",
        "Шкивы (конусы) не ремонтируются, только замена",
        "Не любит резких стартов и перегрева"
      ]
    },
    {
      id: "dct",
      filter: ["dct"],
      tag: "Робот · DSG / DCT",
      title: "Преселективный робот (DSG / DCT)",
      principle:
        "Два сцепления — одно на нечётные передачи, другое на чётные. Следующая " +
        "передача уже включена, нужно только переключить сцепление. Время смены " +
        "передачи — 20–40 мс без разрыва потока мощности. Быстрее только " +
        "гоночные секвенталки.",
      design:
        "Мокрое сцепление (в масляной ванне, охлаждается) или сухое (как на " +
        "механике, без охлаждения). Мехатроник — гидроблок + электроника. " +
        "Два входных вала: один на чётные, второй на нечётные передачи.",
      resource: "150–350 тыс. км",
      resourceNote:
        "сухое сцепление 120–180 тыс. км, мокрое 250–350 тыс. км; замена масла мехатроника каждые 60 тыс.",
      metrics: { durability: 55, smoothness: 78, dynamics: 95, reparability: 30 },
      pros: [
        "Мгновенные переключения и лучшая динамика",
        "Экономия топлива до 10–15% против AT",
        "Спортивный характер, отклик на педаль"
      ],
      cons: [
        "Сухое сцепление перегревается в пробках",
        "Мехатроник — самая уязвимая часть",
        "Дорогой ремонт сцепления и мехатроника"
      ]
    },
    {
      id: "mt",
      filter: ["mt"],
      tag: "Механика · MT",
      title: "Механическая коробка передач",
      principle:
        "Шестерни постоянного зацепления, синхронизаторы выравнивают скорости " +
        "валов при переключении. Сцепление разъединяет двигатель и коробку на " +
        "момент смены передачи. Максимально прозрачная связь водителя с машиной.",
      design:
        "5–6 ступеней, однодисковое сухое сцепление с гидроприводом, " +
        "синхронизаторы на каждой передаче, кулиса с тросовым или " +
        "штанг-приводом.",
      resource: "300–500 тыс. км",
      resourceNote:
        "при замене сцепления каждые 150–200 тыс. км и масла в КПП каждые 100 тыс. км",
      metrics: { durability: 95, smoothness: 40, dynamics: 80, reparability: 95 },
      pros: [
        "Самый высокий ресурс и дешёвый ремонт",
        "Полный контроль над машиной",
        "Нет электроники — нечему ломаться"
      ],
      cons: [
        "Усталость в пробках, физическая нагрузка",
        "Плавность зависит от водителя",
        "Сцепление — расходник каждые 150 тыс. км"
      ]
    },
    {
      id: "hybrid",
      filter: ["hybrid"],
      tag: "Гибридная · e-CVT / планетарный ряд",
      title: "Гибридная трансмиссия (e-CVT)",
      principle:
        "Планетарный ряд соединяет ДВС, генератор и электромотор без физического " +
        "переключения передач. Электроника распределяет момент между колёсами " +
        "и генератором, а ДВС работает в оптимальном режиме. Нет фрикционов " +
        "и ремня — нечему изнашиваться.",
      design:
        "Планетарный ряд (power-split), два электромотора (MG1 — генератор, " +
        "MG2 — тяговый), тяговая батарея, инвертор. Никаких сцеплений и " +
        "ременных передач.",
      resource: "300+ тыс. км",
      resourceNote:
        "ДВС 300–400 тыс. км, планетарный ряд 400+ тыс. км, батарея 10–15 лет без существенной деградации",
      metrics: { durability: 88, smoothness: 98, dynamics: 70, reparability: 50 },
      pros: [
        "Идеальная плавность, никаких рывков",
        "Минимум изнашиваемых деталей",
        "Ресурс выше, чем у любого другого типа"
      ],
      cons: [
        "Сложная диагностика гибридной части",
        "Дорогая замена инвертора/батареи",
        "Меньше динамики, чем у DCT"
      ]
    }
  ];

  /* ---------------------------------------------------------
     ДАННЫЕ: X-RAY СПРАВКИ
     --------------------------------------------------------- */
  var XRAY = {
    clutch: {
      title: "Сухое vs мокрое сцепление в роботах",
      physics:
        "Сухое сцепление — как на механике: фрикционный диск работает в воздухе, " +
        "без масла. Простое, дешёвое, но перегревается при частых переключениях. " +
        "Мокрое — пакет фрикционов в масляной ванне с принудительной циркуляцией. " +
        "Рассеивает в 3–4 раза больше тепла и держит больший момент.",
      choose:
        "Для максимального ресурса и города — мокрое сцепление (DSG-6, DCT-7 wet). " +
        "Ходит 250–350 тыс. км при замене масла каждые 60 тыс. км. Для трека и " +
        "активного драйва — тоже мокрое, но с усиленным радиатором охлаждения.",
      risk:
        "Сухое (DSG-7 DQ200, Ford Powershift) — самая проблемная часть. В пробках " +
        "перегревается, мехатроник выходит из строя к 100–150 тыс. км, замена " +
        "сцепления — 40–80 тыс. руб., мехатроника — 80–200 тыс. руб. На вторичке " +
        "проверяйте рывки при трогании и историю ремонта мехатроника."
    },
    cvt: {
      title: "Клиноремённый vs цепной вариатор",
      physics:
        "Клиновой ремень — стальные полосы и толкающие элементы, работает на " +
        "сжатие. Цепь — пластинчатая, работает на растяжение, выдерживает больший " +
        "момент. Ремень тише, цепь прочнее. У обеих схем — два шкива с изменяемым " +
        "диаметром.",
      choose:
        "Для ресурса и тяжёлых авто — цепной (Audi Multitronic, Subaru Lineartronic) " +
        "держит до 400 Н·м. Для лёгких седанов с атмо-мотором хватает ремня " +
        "(Jatco JF011E) с моментом до 250–300 Н·м.",
      risk:
        "Ремень растягивается — теряется динамика и растёт расход. Цепь шумит при " +
        "износе. Замена ремня/цепи — 60–120 тыс. руб. Шкивы — самая дорогая часть: " +
        "при задирах замена 150–250 тыс. руб. Проверяйте на вторичке рывки при " +
        "разгоне и ошибки по проскальзыванию."
    },
    "at-vs-dct": {
      title: "Планетарный автомат vs робот DCT",
      physics:
        "AT передаёт момент через гидротрансформатор — масляная связь с " +
        "проскальзыванием, которое сглаживает рывки. DCT — через два сцепления, " +
        "жёсткая связь с разрывом потока мощности на 20–40 мс. AT мягче, DCT быстрее.",
      choose:
        "Для ресурса и города — AT. Для трека и активного драйва — DCT. AT прощает " +
        "ошибки водителя (перегрев, буксование), DCT — нет. Если выбираете " +
        "подержанную машину для семьи — берите AT или e-CVT.",
      risk:
        "AT: износ фрикционов при перегреве, отказ соленоидов гидроблока. " +
        "DCT: износ сцеплений, отказ мехатроника. Ремонт AT — 150–400 тыс. руб., " +
        "DCT — 100–300 тыс. руб. Мехатроник DCT — самая частая причина капремонта."
    },
    lockup: {
      title: "Блокировка гидротрансформатора: зачем и почему изнашивается",
      physics:
        "На скорости 60–80 км/ч фрикцион блокирует турбинное колесо к насосному — " +
        "исчезает проскальзывание, КПД растёт с 85% до 98%. Расход падает на " +
        "0.5–1 л/100 км, температура ATF — на 10–15 °C. При разгоне и на низких " +
        "скоростях блокировка снимается.",
      choose:
        "Современные AT с ранней блокировкой (ZF 8HP, Aisin) — гидротрансформатор " +
        "ходит 400+ тыс. км. Чем раньше включается блокировка, тем выше КПД " +
        "и ниже температура.",
      risk:
        "Фрикцион блокировки изнашивается при частых переключениях и грязном ATF. " +
        "Симптомы — вибрация на 40–70 км/ч под нагрузкой, ошибки по проскальзыванию, " +
        "толчки на скорости 60+. Ремонт — замена гидротрансформатора 60–120 тыс. руб. " +
        "При покупке проверяйте поведение на скорости 60–80 км/ч: не должно быть " +
        "вибрации."
    }
  };

  /* ---------------------------------------------------------
     РЕНДЕР КАРТОЧЕК
     --------------------------------------------------------- */
  function metricHTML(label, value) {
    return '<div class="metric">' +
      '<div class="metric-head">' +
        '<span class="metric-label">' + label + '</span>' +
        '<span class="metric-value">' + value + '</span>' +
      '</div>' +
      '<div class="bar"><i class="' + barClass(value) + '" data-w="' + value + '"></i></div>' +
    '</div>';
  }

  function transCardHTML(t) {
    var prosHtml = t.pros.map(function (p) { return "<li>" + p + "</li>"; }).join("");
    var consHtml = t.cons.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    var metricsHtml =
      metricHTML("Ресурс", t.metrics.durability) +
      metricHTML("Плавность", t.metrics.smoothness) +
      metricHTML("Динамика", t.metrics.dynamics) +
      metricHTML("Ремонт", t.metrics.reparability);

    return '<article class="engine-panel trans-card" data-filter="' + t.filter.join(",") + '">' +
      '<div class="trans-card-head">' +
        '<span class="engine-tag">' + t.tag + '</span>' +
        '<h3>' + t.title + '</h3>' +
      '</div>' +
      '<p class="trans-card-principle">' + t.principle + '</p>' +
      '<div class="trans-design"><b>Конструкция</b>' + t.design + '</div>' +
      '<div class="resource">' +
        '<span class="resource-label">Реальный ресурс</span>' +
        '<span class="resource-value">' + t.resource + '</span>' +
        '<span class="resource-note">' + t.resourceNote + '</span>' +
      '</div>' +
      '<div class="trans-metrics">' + metricsHtml + '</div>' +
      '<div class="engine-lists">' +
        '<div class="list pros"><h4>Сильные стороны</h4><ul>' + prosHtml + '</ul></div>' +
        '<div class="list cons"><h4>Типичные риски</h4><ul>' + consHtml + '</ul></div>' +
      '</div>' +
    '</article>';
  }

  /* ---------------------------------------------------------
     ФИЛЬТРАЦИЯ
     --------------------------------------------------------- */
  function applyFilter(filter) {
    var cards = $$("#transGrid .trans-card");
    Array.prototype.forEach.call(cards, function (card) {
      var cats = card.getAttribute("data-filter").split(",");
      var show = (filter === "all") || (cats.indexOf(filter) !== -1);
      var wasHidden = card.classList.contains("trans-hidden");
      card.classList.toggle("trans-hidden", !show);
      if (show && wasHidden) {
        card.classList.remove("trans-showing");
        void card.offsetWidth;
        card.classList.add("trans-showing");
      }
    });
  }

  /* ---------------------------------------------------------
     АНИМАЦИЯ БАРОВ
     --------------------------------------------------------- */
  function initBarAnimation() {
    var grid = document.getElementById("transGrid");
    if (!grid) return;
    var animated = false;

    function run() {
      if (animated) return;
      animated = true;
      var bars = $$(".bar i", grid);
      bars.forEach(function (bar, i) {
        var w = bar.getAttribute("data-w");
        setTimeout(function () { bar.style.width = w + "%"; }, i * 30);
      });
    }

    if ("IntersectionObserver" in window) {
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) { run(); obs.disconnect(); }
        });
      }, { threshold: 0.1 });
      obs.observe(grid);
    } else {
      setTimeout(run, 200);
    }
  }

  /* ---------------------------------------------------------
     X-RAY
     --------------------------------------------------------- */
  function renderXray(id) {
    var data = XRAY[id];
    var panel = document.getElementById("xrayPanel");
    if (!data || !panel) return;

    panel.innerHTML =
      '<h3>' + data.title + '</h3>' +
      '<div class="xray-grid">' +
        '<div class="xray-block physics"><h4>Физика</h4><p>' + data.physics + '</p></div>' +
        '<div class="xray-block choose"><h4>Для ресурса</h4><p>' + data.choose + '</p></div>' +
        '<div class="xray-block risk"><h4>Риски на вторичке</h4><p>' + data.risk + '</p></div>' +
      '</div>';

    panel.classList.remove("animate");
    void panel.offsetWidth;
    panel.classList.add("animate");
  }

  function initXray() {
    var tabs = document.getElementById("xrayTabs");
    if (!tabs) return;

    tabs.addEventListener("click", function (e) {
      var btn = e.target.closest(".tab");
      if (!btn) return;
      var id = btn.getAttribute("data-xray");
      if (!id) return;

      $$(".tab", tabs).forEach(function (el) {
        var isActive = el === btn;
        el.classList.toggle("active", isActive);
        el.setAttribute("aria-selected", isActive ? "true" : "false");
      });
      renderXray(id);
    });

    renderXray("clutch");
  }

  /* ---------------------------------------------------------
     СТАРТ
     --------------------------------------------------------- */
  function initAll() {
    var grid = document.getElementById("transGrid");
    if (grid) {
      grid.innerHTML = TRANSMISSIONS.map(transCardHTML).join("");
      initBarAnimation();

      var filterTabs = document.getElementById("transFilterTabs");
      if (filterTabs) {
        filterTabs.addEventListener("click", function (e) {
          var btn = e.target.closest(".tab");
          if (!btn) return;
          var filter = btn.getAttribute("data-filter");
          if (!filter) return;
          $$(".tab", filterTabs).forEach(function (el) {
            var isActive = el === btn;
            el.classList.toggle("active", isActive);
            el.setAttribute("aria-pressed", isActive ? "true" : "false");
          });
          applyFilter(filter);
        });
      }
    }

    initXray();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();