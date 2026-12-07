/* =========================================================================
   МоторГид AI — engines.js
   Отвечает за: каталог двигателей (фильтрация), X-Ray справки, анимацию баров.
   IIFE, ES5-стиль — совместимо с остальным проектом.
   ========================================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     УТИЛИТЫ
     --------------------------------------------------------- */
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  function barClass(v) {
    return v >= 82 ? "g" : v >= 65 ? "b" : v >= 45 ? "a" : "r";
  }

  /* ---------------------------------------------------------
     ДАННЫЕ: КАТАЛОГ ДВИГАТЕЛЕЙ
     --------------------------------------------------------- */
  var ENGINES = [
    {
      id: "atmo-petrol",
      filter: ["atmo"],
      tag: "Атмосферный бензин · MPI",
      title: "Атмосферный бензиновый двигатель",
      principle:
        "Простейшая схема: топливо-воздушная смесь подаётся во впускной канал " +
        "и поджигается искрой от свечи. Нет турбины — нет высоких температур " +
        "и давлений в цилиндре. Отсюда предсказуемый износ и минимум требований " +
        "к топливу.",
      design:
        "Чугунный блок с мокрыми гильзами или алюминий с запрессованными сухими " +
        "гильзами, распределённый впрыск MPI во впускной коллектор, привод ГРМ — " +
        "цепь или ремень по регламенту.",
      resource: "350–500 тыс. км",
      resourceNote: "при замене масла каждые 8–10 тыс. км, контроле зазоров клапанов и замене ремня/цепи по регламенту",
      metrics: { durability: 85, thermostability: 78, economy: 55, reparability: 92 },
      pros: [
        "Простая конструкция и предсказуемая диагностика",
        "Ремонтопригоден в любом сервисе, запчасти доступны",
        "Устойчив к качеству топлива и коротким поездкам"
      ],
      cons: [
        "Расход выше турбо на 1.5–2.5 л/100 км",
        "Слабее тяга на низах при равном объёме",
        "Проигрывает в удельной мощности на литр"
      ]
    },
    {
      id: "turbo-petrol",
      filter: ["turbo-petrol"],
      tag: "Турбобензин · GDI / TSI · Downsizing",
      title: "Турбобензин с прямым впрыском",
      principle:
        "Турбина нагнетает воздух в цилиндры, а форсунка льёт бензин прямо в камеру " +
        "под давлением 100–350 бар. С 1.4–1.6 литра снимают 150–180 л.с. — но каждый " +
        "бар наддува это +30–50 °C в камере и +износ поршневой.",
      design:
        "Алюминиевый блок с плазменным напылением (Nikasil / Alusil) или тонкими " +
        "гильзами, прямой впрыск GDI, обычно двойной фазовращатель, цепь ГРМ " +
        "с гидронатяжителем.",
      resource: "200–300 тыс. км",
      resourceNote: "при замене масла каждые 7–8 тыс. км, чистке впускных клапанов от нагара и контроле натяжителя цепи",
      metrics: { durability: 55, thermostability: 48, economy: 85, reparability: 45 },
      pros: [
        "Высокая мощность с малого объёма",
        "Экономия топлива на трассе (5–7 л/100 км)",
        "Низкий транспортный налог и страховка"
      ],
      cons: [
        "Нагар на впускных клапанах и форсунках — «болезнь GDI»",
        "Растяжение цепи и отказ турбины к 150–200 тыс. км",
        "Дорогой ремонт: форсунки, ТНВД, турбина"
      ]
    },
    {
      id: "turbo-diesel",
      filter: ["turbo-diesel"],
      tag: "Турбодизель · Common Rail",
      title: "Турбодизель Common Rail",
      principle:
        "Топливо впрыскивается в сжатый до 16:1–18:1 воздух через прецизионные " +
        "пьезофорсунки под давлением 1800–2500 бар. Высокий КПД и огромный " +
        "крутящий момент с 1500 об/мин — но топливная аппаратура чувствительна " +
        "к грязи и воде в солярке.",
      design:
        "Чугунный блок с гильзами, Common Rail, турбина с изменяемой геометрией, " +
        "привод ГРМ — цепь или усиленный ремень, сажевый фильтр DPF и EGR.",
      resource: "400–600 тыс. км",
      resourceNote: "при качественном топливе, замене масла каждые 8 тыс. км и регулярной трассе для прожига DPF",
      metrics: { durability: 88, thermostability: 70, economy: 92, reparability: 40 },
      pros: [
        "Расход 5–6 л/100 км даже на тяжёлом авто",
        "Крутящий момент 350–450 Н·м — тяга и прицеп",
        "Большой ресурс блока при должном уходе"
      ],
      cons: [
        "Дорогая топливная аппаратура: ТНВД, форсунки",
        "DPF и EGR забиваются при коротких поездках",
        "Чувствителен к качеству солярки и морозам"
      ]
    },
    {
      id: "atmo-diesel",
      filter: ["atmo"],
      tag: "Атмосферный дизель · без наддува",
      title: "Атмосферный дизель",
      principle:
        "Тот же дизельный цикл, но без турбины. Меньше мощность и крутящий момент, " +
        "зато нет высоких температур наддува и нагрузки на поршневую. Простая " +
        "конструкция, которая ходит сотни тысяч километров.",
      design:
        "Чугунный блок, механический ТНВД распределительного типа или простой " +
        "Common Rail, привод ГРМ — шестерни или цепь, без DPF и EGR.",
      resource: "500–800 тыс. км",
      resourceNote: "при замене масла каждые 8 тыс. км и обслуживании ТНВД по регламенту",
      metrics: { durability: 95, thermostability: 75, economy: 78, reparability: 85 },
      pros: [
        "Легендарный ресурс на простых агрегатах",
        "Ремонтопригоден, много совместимых запчастей",
        "Тянет с холостых, устойчив к перегрузкам"
      ],
      cons: [
        "Слабая мощность и скромная динамика",
        "Шумнее и вибрирует сильнее турбо-аналогов",
        "Экологические нормы ограничивают применение"
      ]
    },
    {
      id: "hybrid",
      filter: ["hybrid"],
      tag: "Гибрид · HEV / PHEV",
      title: "Гибридная установка",
      principle:
        "Бензиновый мотор цикла Аткинсона работает в оптимальном режиме, а " +
        "электромотор и тяговая батарея берут на себя старты, пробки и разгоны. " +
        "При торможении кинетическая энергия возвращается в батарею — это и есть " +
        "рекуперация.",
      design:
        "Бензиновый мотор с расширенным циклом, тяговая батарея 1.5–18 кВт·ч, " +
        "планетарный ряд e-CVT, электромоторы на осях (у PHEV — заряжается от розетки).",
      resource: "ДВС 300–400 тыс. км",
      resourceNote: "тяговая батарея 10–15 лет, деградация 2–4% в год при нормальной эксплуатации",
      metrics: { durability: 75, thermostability: 80, economy: 95, reparability: 60 },
      pros: [
        "Расход 4–6 л/100 км в городе",
        "Тихий, плавный старт без рывков",
        "Ресурс батареи и ДВС в паре — 300+ тыс. км"
      ],
      cons: [
        "Выше цена на 15–25% относительно бензиновой версии",
        "Сложная диагностика гибридной части",
        "На трассе выгода падает почти до нуля"
      ]
    },
    {
      id: "electric",
      filter: ["electric"],
      tag: "Электромотор · BEV",
      title: "Электромотор (BEV)",
      principle:
        "Синхронный мотор с постоянными магнитами питается от тяговой батареи " +
        "и напрямую крутит колёса через одноступенчатый редуктор. Максимальный " +
        "крутящий момент доступен с нуля оборотов, рекуперация возвращает энергию " +
        "при замедлении.",
      design:
        "Тяговая батарея 40–100 кВт·ч в полу, электромотор 150–250 кВт, " +
        "одноступенчатый редуктор, система жидкостного охлаждения батареи и инвертора.",
      resource: "Батарея 8–15 лет",
      resourceNote: "эквивалент 300–500 тыс. км до деградации ниже 80%, при умеренных нагрузках и медленной зарядке",
      metrics: { durability: 82, thermostability: 90, economy: 98, reparability: 65 },
      pros: [
        "Копейки на километр при зарядке дома",
        "Мгновенная тяга и почти полная тишина",
        "Минимум обслуживания: нет масла, свечей, фильтров"
      ],
      cons: [
        "Зависимость от зарядной инфраструктуры",
        "Потеря 25–40% запаса хода зимой",
        "Дорогая замена батареи вне гарантии"
      ]
    }
  ];

  /* ---------------------------------------------------------
     ДАННЫЕ: X-RAY СПРАВКИ
     --------------------------------------------------------- */
  var XRAY = {
    block: {
      title: "Блок цилиндров: чугун vs алюминий",
      physics:
        "Чугунный блок держит форму при перегреве и не «ведёт» гильзы — это важно " +
        "при детонации и высоких температурах. Алюминиевый блок легче на 15–25 кг, " +
        "но требует гильз или напыления (Nikasil / Alusil) для работы с поршнем. " +
        "Без гильз блок не ремонтируется.",
      choose:
        "Для максимального ресурса — чугун с мокрыми гильзами или алюминий " +
        "с запрессованными сухими гильзами. Такой блок можно расточить под ремонтный " +
        "размер и проехать ещё 200+ тыс. км.",
      risk:
        "Алюминиевые блоки с напылением Alusil / Nikasil не гильзуются — при задирах " +
        "или износе только замена блока целиком (100–250 тыс. руб.). При покупке " +
        "на вторичке проверяйте зазоры, компрессию и наличие задиров эндоскопом."
    },
    injection: {
      title: "Впрыск: распределённый (MPI) vs прямой (GDI)",
      physics:
        "MPI подаёт топливо во впускной канал — форсунка не закоксовывается, " +
        "а впускные клапаны омываются бензином и самоочищаются. GDI (он же TSI, FSI) " +
        "льёт бензин прямо в цилиндр под давлением 100–350 бар: точнее дозирование, " +
        "выше КПД, но нет омывания клапанов.",
      choose:
        "Для ресурса — MPI или комбинированный впрыск (MPI + GDI, как у Toyota " +
        "и VW последних поколений). Комбинированная схема совмещает экономию GDI " +
        "и самоочистку клапанов от MPI.",
      risk:
        "У чистого GDI неизбежен нагар на впускных клапанах к 60–100 тыс. км: падает " +
        "мощность, растёт расход, появляется троение. Чистка — от 15 до 40 тыс. руб. " +
        "в зависимости от метода (химия, ореховая крошка, разбор)."
    },
    timing: {
      title: "Привод ГРМ: цепь vs ремень",
      physics:
        "Ремень дешевле, тише и не требует смазки, но стареет по времени и требует " +
        "замены каждые 60–90 тыс. км (по регламенту). Цепь служит 150–300 тыс. км, " +
        "но растягивается, а её натяжитель и успокоители — расходники.",
      choose:
        "Для ресурса — цепь с гидронатяжителем и шестернями на шпонках, при условии " +
        "регулярной замены масла. Цепь «боится» грязного масла и долгих интервалов " +
        "замены больше, чем сам блок.",
      risk:
        "Растянутая цепь перескакивает на зуб — клапаны встречаются с поршнями, " +
        "капремонт ГБЦ. Ремень при обрыве даёт ту же картину. Симптомы: шум " +
        "на холодную, ошибки по фазам, потеря мощности. Проверяйте растяжение цепи " +
        "при покупке авто старше 100 тыс. км."
    },
    aspiration: {
      title: "Наддув: турбина vs атмосферный впуск",
      physics:
        "Турбина сжимает воздух, повышая плотность заряда — с того же объёма " +
        "снимается больше мощности (до +50%). Но каждый бар наддува — это +30–50 °C " +
        "в камере, дополнительная нагрузка на поршневую, клапаны и прокладку ГБЦ.",
      choose:
        "Для ресурса — атмосферник или турбо с низким давлением 0.6–0.8 бар " +
        "и интеркулером. Такая схема даёт +30–40% мощности без радикального " +
        "снижения ресурса.",
      risk:
        "Турбина греется до 900 °C и требует турботаймера после нагрузки (иначе " +
        "масло коксуется в подшипниках). Замена турбины — 80–150 тыс. руб. " +
        "На вторичке проверяйте люфт вала, следы масла во впуске и историю обслуживания."
    }
  };

  /* ---------------------------------------------------------
     РЕНДЕР КАРТОЧЕК КАТАЛОГА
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

  function engineCardHTML(e) {
    var prosHtml = e.pros.map(function (p) { return "<li>" + p + "</li>"; }).join("");
    var consHtml = e.cons.map(function (c) { return "<li>" + c + "</li>"; }).join("");
    var metricsHtml =
      metricHTML("Ресурс", e.metrics.durability) +
      metricHTML("Термостаб.", e.metrics.thermostability) +
      metricHTML("Экономич.", e.metrics.economy) +
      metricHTML("Ремонт", e.metrics.reparability);

    return '<article class="engine-panel engine-card" data-filter="' + e.filter.join(",") + '">' +
      '<div class="engine-card-head">' +
        '<span class="engine-tag">' + e.tag + '</span>' +
        '<h3>' + e.title + '</h3>' +
      '</div>' +
      '<p class="engine-card-principle">' + e.principle + '</p>' +
      '<div class="engine-design"><b>Конструкция</b>' + e.design + '</div>' +
      '<div class="resource">' +
        '<span class="resource-label">Реальный ресурс</span>' +
        '<span class="resource-value">' + e.resource + '</span>' +
        '<span class="resource-note">' + e.resourceNote + '</span>' +
      '</div>' +
      '<div class="engine-metrics">' + metricsHtml + '</div>' +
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
    var cards = $$("#enginesGrid .engine-card");
    Array.prototype.forEach.call(cards, function (card) {
      var cats = card.getAttribute("data-filter").split(",");
      var show = (filter === "all") || (cats.indexOf(filter) !== -1);
      var wasHidden = card.classList.contains("engine-hidden");
      card.classList.toggle("engine-hidden", !show);
      if (show && wasHidden) {
        card.classList.remove("engine-showing");
        void card.offsetWidth;
        card.classList.add("engine-showing");
      }
    });
  }

  /* ---------------------------------------------------------
     АНИМАЦИЯ БАРОВ
     --------------------------------------------------------- */
  function initBarAnimation() {
    var grid = document.getElementById("enginesGrid");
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

    renderXray("block");
  }

  /* ---------------------------------------------------------
     СТАРТ
     --------------------------------------------------------- */
  function initAll() {
    var grid = document.getElementById("enginesGrid");
    if (grid) {
      grid.innerHTML = ENGINES.map(engineCardHTML).join("");
      initBarAnimation();

      var filterTabs = document.getElementById("engineFilterTabs");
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