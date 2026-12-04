/**
 * МоторГид AI — скрипт главной страницы (index.html).
 * Отвечает за: 3D-визуализацию hero, табы двигателей, таблицу трансмиссий, AI-мастер.
 * Не трогает общее меню/год — это в common.js.
 */
(function () {
  "use strict";

  /* =========================================================
     УТИЛИТЫ
     ========================================================= */
  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  /* =========================================================
     1. HERO — 3D CAD-ВИЗУАЛИЗАЦИЯ
     ========================================================= */
  var FAR = [40, -28];
  var MORPH_DURATION = 900;
  var AUTO_DELAY = 3500;
  var REF_WHEEL_R = 50;

  var BODIES = [
    { name: "Бизнес-седан",
      pts: [[115,300],[98,288],[88,240],[105,205],[175,185],[230,160],
            [335,160],[390,185],[420,205],[448,225],[458,285],[442,300]],
      wf: [200, 290, 48], wr: [400, 290, 48] },
    { name: "Универсал / Shooting Brake",
      pts: [[115,300],[98,288],[88,240],[105,205],[175,185],[230,160],
            [400,155],[450,175],[465,195],[475,220],[480,285],[465,300]],
      wf: [200, 290, 48], wr: [400, 290, 48] },
    { name: "Среднеразмерный кроссовер",
      pts: [[115,290],[100,278],[88,225],[105,185],[175,160],[230,130],
            [350,130],[400,155],[430,180],[455,205],[465,275],[450,290]],
      wf: [195, 285, 55], wr: [395, 285, 55] },
    { name: "Рамный внедорожник",
      pts: [[125,285],[110,270],[105,210],[115,175],[165,165],[185,130],
            [390,130],[420,165],[425,175],[445,195],[448,270],[440,285]],
      wf: [185, 280, 58], wr: [405, 280, 58] },
    { name: "Бизнес-минивэн",
      pts: [[120,295],[105,282],[90,225],[110,180],[155,155],[195,125],
            [420,125],[455,155],[470,175],[478,200],[480,285],[465,295]],
      wf: [195, 285, 50], wr: [400, 285, 50] }
  ];

  var svg = document.getElementById("heroBlueprintSvg");
  var stage = document.getElementById("heroStage");
  var labelEl = document.getElementById("heroBodyLabel");
  var dotsEl = document.getElementById("heroBodyDots");

  if (svg && stage && labelEl) {
    var el = {
      nearSil:      document.getElementById("hNearSil"),
      farSil:       document.getElementById("hFarSil"),
      frontFace:    document.getElementById("hFrontFace"),
      rearFace:     document.getElementById("hRearFace"),
      roofFace:     document.getElementById("hRoofFace"),
      beltLine:     document.getElementById("hBeltLine"),
      bPillar:      document.getElementById("hBPillar"),
      hoodLine:     document.getElementById("hHoodLine"),
      ledStrip:     document.getElementById("hLedStrip"),
      grille:       document.getElementById("hGrille"),
      battery:      document.getElementById("hBattery"),
      batteryL1:    document.getElementById("hBatteryL1"),
      batteryL2:    document.getElementById("hBatteryL2"),
      batteryL3:    document.getElementById("hBatteryL3"),
      engine:       document.getElementById("hEngine"),
      transmission: document.getElementById("hTransmission"),
      flow1:        document.getElementById("hFlow1"),
      flow2:        document.getElementById("hFlow2"),
      flow3:        document.getElementById("hFlow3"),
      maskFront:    document.getElementById("hMaskFront"),
      maskRear:     document.getElementById("hMaskRear")
    };

    var clonePts = function (a) { return a.map(function (p) { return [p[0], p[1]]; }); };
    var lerp = function (a, b, t) { return a + (b - a) * t; };
    var toPoints = function (pts) {
      return pts.map(function (p) {
        return p[0].toFixed(1) + "," + p[1].toFixed(1);
      }).join(" ");
    };
    var easeInOut = function (t) {
      return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    };

    var currentIndex = 0;
    var currentPts = clonePts(BODIES[0].pts);
    var currentWF = [BODIES[0].wf[0], BODIES[0].wf[1], BODIES[0].wf[2]];
    var currentWR = [BODIES[0].wr[0], BODIES[0].wr[1], BODIES[0].wr[2]];

    var morphFrom = null, morphTo = null, morphStart = 0, morphActive = false;
    var autoTimer = null;

    /* --- построение колеса --- */
    function buildWheelContent(wrapper) {
      var NS = "http://www.w3.org/2000/svg";
      var rotor = wrapper.querySelector(".wheel-rotor");
      if (!rotor || rotor.dataset.built) return;
      rotor.dataset.built = "1";

      var R = REF_WHEEL_R;
      var NSFN = function (tag, attrs) {
        var n = document.createElementNS(NS, tag);
        Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
        rotor.appendChild(n);
        return n;
      };

      NSFN("circle", { r: R, fill: "rgba(15,23,42,0.45)", stroke: "#1e3a8a", "stroke-width": "2.4" });
      NSFN("circle", { r: R * 0.72, fill: "rgba(37,99,235,0.12)", stroke: "#3b82f6", "stroke-width": "1.4" });

      for (var i = 0; i < 5; i++) {
        var a = (i * 36) * Math.PI / 180;
        NSFN("line", {
          x1: (Math.cos(a) * -R * 0.66).toFixed(2),
          y1: (Math.sin(a) * -R * 0.66).toFixed(2),
          x2: (Math.cos(a) *  R * 0.66).toFixed(2),
          y2: (Math.sin(a) *  R * 0.66).toFixed(2),
          stroke: "#3b82f6", "stroke-width": "1.2", "stroke-linecap": "round"
        });
      }

      NSFN("circle", { r: R * 0.15, fill: "#1e3a8a", stroke: "#60a5fa", "stroke-width": "1" });
      NSFN("circle", { r: R * 0.35, fill: "none", stroke: "#60a5fa", "stroke-width": "0.7", opacity: "0.6" });
    }

    function updateWheel(id, wf) {
      var node = document.getElementById(id);
      if (!node) return;
      var s = wf[2] / REF_WHEEL_R;
      node.setAttribute("transform",
        "translate(" + wf[0].toFixed(2) + ", " + wf[1].toFixed(2) +
        ") scale(" + s.toFixed(3) + ")");
    }

    function updateInternals() {
      var pts = currentPts;
      var p3 = pts[3], p4 = pts[4];

      var engCx = (p3[0] + p4[0]) / 2 - 5;
      var engCy = (p3[1] + p4[1]) / 2 + 32;
      var engW = 52, engH = 32;

      el.engine.setAttribute("points", toPoints([
        [engCx - engW / 2, engCy - engH / 2],
        [engCx + engW / 2, engCy - engH / 2 + 5],
        [engCx + engW / 2, engCy + engH / 2 + 5],
        [engCx - engW / 2, engCy + engH / 2]
      ]));

      var trX = engCx + engW / 2;
      el.transmission.setAttribute("points", toPoints([
        [trX,      engCy - engH / 2 + 5],
        [trX + 22, engCy - 4],
        [trX + 22, engCy + engH / 2 - 4],
        [trX,      engCy + engH / 2]
      ]));

      var batX = currentWF[0] + 22;
      var batW = currentWR[0] - currentWF[0] - 46;
      var batY = currentWF[1] + 6;
      var batH = 10;

      el.battery.setAttribute("points", toPoints([
        [batX,        batY],
        [batX + batW, batY],
        [batX + batW, batY + batH],
        [batX,        batY + batH]
      ]));

      [0.28, 0.5, 0.72].forEach(function (k, i) {
        var line = [el.batteryL1, el.batteryL2, el.batteryL3][i];
        line.setAttribute("x1", (batX + batW * k).toFixed(1));
        line.setAttribute("y1", batY);
        line.setAttribute("x2", (batX + batW * k).toFixed(1));
        line.setAttribute("y2", batY + batH);
      });
    }

    function updateFlows() {
      var batCx = currentWF[0] + 85;
      var batCy = currentWF[1] + 6;

      el.flow1.setAttribute("d",
        "M " + (batCx - 30).toFixed(1) + " " + batCy.toFixed(1) +
        " Q " + (currentWF[0] + 20).toFixed(1) + " " + (batCy - 25).toFixed(1) +
        " " + currentWF[0].toFixed(1) + " " + currentWF[1].toFixed(1));

      el.flow2.setAttribute("d",
        "M " + (batCx + 100).toFixed(1) + " " + batCy.toFixed(1) +
        " Q " + (currentWR[0] - 25).toFixed(1) + " " + (batCy - 25).toFixed(1) +
        " " + currentWR[0].toFixed(1) + " " + currentWR[1].toFixed(1));

      el.flow3.setAttribute("d",
        "M " + (batCx - 20).toFixed(1) + " " + batCy.toFixed(1) +
        " Q " + (currentWF[0] + 55).toFixed(1) + " " + (batCy - 55).toFixed(1) +
        " " + (currentWF[0] + 30).toFixed(1) + " " + (currentWF[1] - 45).toFixed(1));
    }

    function render() {
      var pts = currentPts;
      var far = pts.map(function (p) { return [p[0] + FAR[0], p[1] + FAR[1]]; });

      el.nearSil.setAttribute("points", toPoints(pts));
      el.farSil.setAttribute("points",  toPoints(far));

      el.frontFace.setAttribute("points", toPoints([pts[0], pts[2], far[2], far[0]]));
      el.rearFace.setAttribute("points",  toPoints([pts[8], pts[11], far[11], far[8]]));
      el.roofFace.setAttribute("points",  toPoints([pts[5], pts[6], far[6], far[5]]));

      var beltY = pts[5][1] + (pts[0][1] - pts[5][1]) * 0.55;
      el.beltLine.setAttribute("x1", (pts[4][0] + 14).toFixed(1));
      el.beltLine.setAttribute("y1", beltY.toFixed(1));
      el.beltLine.setAttribute("x2", (pts[7][0] - 10).toFixed(1));
      el.beltLine.setAttribute("y2", (beltY + 6).toFixed(1));

      var bX = (pts[5][0] + pts[6][0]) / 2;
      var bYTop = (pts[5][1] + pts[6][1]) / 2 + 6;
      el.bPillar.setAttribute("x1", bX.toFixed(1));
      el.bPillar.setAttribute("y1", bYTop.toFixed(1));
      el.bPillar.setAttribute("x2", bX.toFixed(1));
      el.bPillar.setAttribute("y2", beltY.toFixed(1));

      el.hoodLine.setAttribute("x1", pts[3][0].toFixed(1));
      el.hoodLine.setAttribute("y1", (pts[3][1] + 8).toFixed(1));
      el.hoodLine.setAttribute("x2", pts[4][0].toFixed(1));
      el.hoodLine.setAttribute("y2", (pts[4][1] + 8).toFixed(1));

      var p2 = pts[2], p2f = far[2];
      el.ledStrip.setAttribute("x1", (p2[0] + 8).toFixed(1));
      el.ledStrip.setAttribute("y1", (p2[1] + 9).toFixed(1));
      el.ledStrip.setAttribute("x2", (p2f[0] - 8).toFixed(1));
      el.ledStrip.setAttribute("y2", (p2f[1] + 9).toFixed(1));

      el.grille.setAttribute("x1", (p2[0] + 14).toFixed(1));
      el.grille.setAttribute("y1", (p2[1] + 24).toFixed(1));
      el.grille.setAttribute("x2", (p2f[0] - 14).toFixed(1));
      el.grille.setAttribute("y2", (p2f[1] + 24).toFixed(1));

      updateWheel("hNearWheelFront", currentWF);
      updateWheel("hNearWheelRear",  currentWR);
      updateWheel("hFarWheelFront",  [currentWF[0] + FAR[0], currentWF[1] + FAR[1], currentWF[2]]);
      updateWheel("hFarWheelRear",   [currentWR[0] + FAR[0], currentWR[1] + FAR[1], currentWR[2]]);

      el.maskFront.setAttribute("cx", currentWF[0]);
      el.maskFront.setAttribute("cy", currentWF[1]);
      el.maskFront.setAttribute("r",  currentWF[2] * 1.18);
      el.maskRear.setAttribute("cx", currentWR[0]);
      el.maskRear.setAttribute("cy", currentWR[1]);
      el.maskRear.setAttribute("r",  currentWR[2] * 1.18);

      updateInternals();
      updateFlows();
    }

    function startMorph(toIdx) {
      if (morphActive) return;
      morphFrom = {
        pts: clonePts(currentPts),
        wf: [currentWF[0], currentWF[1], currentWF[2]],
        wr: [currentWR[0], currentWR[1], currentWR[2]]
      };
      morphTo = {
        pts: clonePts(BODIES[toIdx].pts),
        wf: [BODIES[toIdx].wf[0], BODIES[toIdx].wf[1], BODIES[toIdx].wf[2]],
        wr: [BODIES[toIdx].wr[0], BODIES[toIdx].wr[1], BODIES[toIdx].wr[2]]
      };
      morphStart = performance.now();
      morphActive = true;
      currentIndex = toIdx;

      labelEl.textContent = BODIES[toIdx].name;
      labelEl.classList.remove("pop");
      void labelEl.offsetWidth;
      labelEl.classList.add("pop");
      updateDots();
    }

    function tick(now) {
      if (morphActive) {
        var t = Math.min(1, (now - morphStart) / MORPH_DURATION);
        var e = easeInOut(t);

        currentPts = morphFrom.pts.map(function (p, i) {
          return [lerp(p[0], morphTo.pts[i][0], e), lerp(p[1], morphTo.pts[i][1], e)];
        });
        currentWF = [
          lerp(morphFrom.wf[0], morphTo.wf[0], e),
          lerp(morphFrom.wf[1], morphTo.wf[1], e),
          lerp(morphFrom.wf[2], morphTo.wf[2], e)
        ];
        currentWR = [
          lerp(morphFrom.wr[0], morphTo.wr[0], e),
          lerp(morphFrom.wr[1], morphTo.wr[1], e),
          lerp(morphFrom.wr[2], morphTo.wr[2], e)
        ];
        render();
        if (t >= 1) morphActive = false;
      }
      requestAnimationFrame(tick);
    }

    function nextBody() {
      startMorph((currentIndex + 1) % BODIES.length);
    }

    function restartAuto() {
      if (autoTimer) clearTimeout(autoTimer);
      autoTimer = setTimeout(function loop() {
        if (!morphActive) nextBody();
        autoTimer = setTimeout(loop, AUTO_DELAY);
      }, AUTO_DELAY);
    }

    function buildDots() {
      if (!dotsEl) return;
      dotsEl.innerHTML = "";
      BODIES.forEach(function (b, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-label", b.name);
        btn.title = b.name;
        btn.addEventListener("click", function () {
          if (morphActive || i === currentIndex) return;
          startMorph(i);
          restartAuto();
        });
        dotsEl.appendChild(btn);
      });
      updateDots();
    }

    function updateDots() {
      if (!dotsEl) return;
      Array.prototype.forEach.call(dotsEl.children, function (btn, i) {
        btn.classList.toggle("active", i === currentIndex);
        btn.setAttribute("aria-selected", i === currentIndex ? "true" : "false");
      });
    }

    function setupClick() {
      svg.addEventListener("click", function () {
        if (morphActive) return;
        nextBody();
        restartAuto();
      });
      svg.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " " || e.key === "ArrowRight") {
          e.preventDefault();
          if (!morphActive) { nextBody(); restartAuto(); }
        }
      });
    }

    function setupParallax() {
      var rafId = null;
      var targetX = 0, targetY = 0, curX = 0, curY = 0;

      function animate() {
        curX += (targetX - curX) * 0.12;
        curY += (targetY - curY) * 0.12;

        var rotY = curX * 9;
        var rotX = -curY * 6;

        stage.style.transform =
          "perspective(1200px) rotateX(" + rotX.toFixed(2) +
          "deg) rotateY(" + rotY.toFixed(2) + "deg)";

        var moving = Math.abs(targetX - curX) > 0.0005 ||
                     Math.abs(targetY - curY) > 0.0005;
        rafId = moving ? requestAnimationFrame(animate) : null;
      }

      stage.addEventListener("mousemove", function (e) {
        var rect = stage.getBoundingClientRect();
        var nx = (e.clientX - rect.left) / rect.width - 0.5;
        var ny = (e.clientY - rect.top) / rect.height - 0.5;
        targetX = Math.max(-0.5, Math.min(0.5, nx));
        targetY = Math.max(-0.5, Math.min(0.5, ny));
        if (!rafId) rafId = requestAnimationFrame(animate);
      });

      stage.addEventListener("mouseleave", function () {
        targetX = 0;
        targetY = 0;
        if (!rafId) rafId = requestAnimationFrame(animate);
      });
    }

    function initHero() {
      ["hNearWheelFront","hNearWheelRear","hFarWheelFront","hFarWheelRear"]
        .forEach(function (id) {
          var node = document.getElementById(id);
          if (node) buildWheelContent(node);
        });
      buildDots();
      render();
      setupClick();
      setupParallax();
      requestAnimationFrame(tick);
      restartAuto();
    }

    initHero();
  }

  /* =========================================================
     2. ДВИГАТЕЛИ
     ========================================================= */
  var ENGINES = {
    petrol: {
      tab: "Бензин",
      tag: "Внутреннее сгорание · искровое зажигание",
      title: "Бензиновый двигатель",
      principle:
        "Топливо смешивается с воздухом и поджигается искрой от свечи. Расширяющиеся " +
        "газы толкают поршень вниз, тот вращает коленвал. Конструкция простая и " +
        "предсказуемая: понятна любому сервису, а диагностика давно отлажена.",
      pros: [
        "Дешёвое обслуживание и доступные запчасти",
        "Уверенный запуск в мороз и мягкая работа",
        "Высокая удельная мощность при наддуве"
      ],
      cons: [
        "Заметно выше расход в городском цикле",
        "Требователен к качеству топлива",
        "Меньше тяги на низких оборотах, чем у дизеля"
      ],
      resource: "250 000 – 350 000 км",
      resourceNote: "при замене масла каждые 10 000 – 15 000 км и контроле нагара"
    },
    diesel: {
      tab: "Дизель",
      tag: "Внутреннее сгорание · воспламенение от сжатия",
      title: "Дизельный двигатель",
      principle:
        "Воздух сжимается до высокой степени сжатия и сильно нагревается — топливо " +
        "впрыскивается в камеру и воспламеняется само, без свечи. Отсюда высокий КПД " +
        "и мощный крутящий момент уже с самых низких оборотов.",
      pros: [
        "Расход на 25–30% ниже, чем у бензинового аналога",
        "Высокий крутящий момент с низов — тяга и прицеп",
        "Большой ресурс блока при качественном топливе"
      ],
      cons: [
        "Дорогая топливная аппаратура: ТНВД и форсунки",
        "Чувствителен к качеству солярки и зимним условиям",
        "Сажевый фильтр страдает от коротких городских поездок"
      ],
      resource: "350 000 – 500 000 км",
      resourceNote: "при исправной топливной системе и регулярной замене масла"
    },
    hybrid: {
      tab: "Гибрид",
      tag: "Комбинированная установка · ДВС + электромотор",
      title: "Гибридная силовая установка",
      principle:
        "Бензиновый мотор работает в паре с электромотором и тяговой батареей. " +
        "Электричество берёт на себя старты и пробки, ДВС подключается на трассе. " +
        "При торможении кинетическая энергия возвращается в батарею.",
      pros: [
        "Расход в городе 4–6 л/100 км",
        "Тихий и плавный старт без рывков",
        "Тяговая батарея живёт 10+ лет при нормальной эксплуатации"
      ],
      cons: [
        "Выше базовая цена автомобиля",
        "Сложнее конструкция — дороже ремонт гибридной части",
        "На трассе экономия существенно падает"
      ],
      resource: "300 000 – 400 000 км (ДВС)",
      resourceNote: "тяговая батарея — 10–15 лет, деградация 2–4% в год"
    },
    electric: {
      tab: "Электромобиль",
      tag: "Тяговая батарея · электромотор",
      title: "Электромобиль (BEV)",
      principle:
        "Батарея питает электромотор, тот напрямую крутит колёса. Нет коробки передач, " +
        "сцепления и выхлопа. Максимальный крутящий момент доступен с нуля оборотов, " +
        "а рекуперация возвращает энергию при замедлении.",
      pros: [
        "Копейки на километр при зарядке дома",
        "Мгновенная тяга и почти полная тишина",
        "Минимум обслуживания: нет масла, свечей, фильтров"
      ],
      cons: [
        "Зависимость от зарядной инфраструктуры",
        "Потеря 25–40% запаса хода зимой",
        "Дорогая замена батареи вне гарантии"
      ],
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
        '<a href="engines.html" class="btn-link">Подробный разбор всех ДВС' +
          '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
            '<path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" stroke-width="2" ' +
                  'stroke-linecap="round" stroke-linejoin="round"/>' +
          "</svg>" +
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
     3. ТАБЛИЦА ТРАНСМИССИЙ
     ========================================================= */
  var TRANSMISSIONS = [
    { name: "Классический автомат", sub: "Гидротрансформатор (AT)", icon: "gear",
      reliability: 85, smoothness: 92, dynamics: 65, repair: 45 },
    { name: "Вариатор CVT",         sub: "Клиноремённая / цепная передача", icon: "cone",
      reliability: 62, smoothness: 96, dynamics: 55, repair: 55 },
    { name: "Робот DSG / DCT",      sub: "Два сцепления, преселектив", icon: "bolt",
      reliability: 60, smoothness: 78, dynamics: 95, repair: 30 },
    { name: "Механика MT",          sub: "Ручное управление, сцепление", icon: "stick",
      reliability: 95, smoothness: 40, dynamics: 80, repair: 95 }
  ];

  var ICONS = {
    gear:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="3.2" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M12 2.6v2.6M12 18.8v2.6M2.6 12h2.6M18.8 12h2.6M5.4 5.4l1.9 1.9' +
        'M16.7 16.7l1.9 1.9M18.6 5.4l-1.9 1.9M7.3 16.7l-1.9 1.9" ' +
        'stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>' +
      "</svg>",
    cone:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M7 4h3l4 16h3" stroke="currentColor" stroke-width="1.8" ' +
        'stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M6.4 9h11M5.6 14h11" stroke="currentColor" stroke-width="1.6" ' +
        'stroke-linecap="round" opacity=".65"/>' +
      "</svg>",
    bolt:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M13.4 2.4L5.6 13.2h5.2l-1.4 8.4 8-11.2h-5.3l1.3-8z" ' +
        'stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/>' +
      "</svg>",
    stick:
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<circle cx="12" cy="5" r="2" stroke="currentColor" stroke-width="1.8"/>' +
        '<path d="M12 7v11M9 21h6" stroke="currentColor" stroke-width="1.8" ' +
        'stroke-linecap="round"/>' +
      "</svg>"
  };

  function barClass(value) {
    if (value >= 82) return "g";
    if (value >= 65) return "b";
    if (value >= 45) return "a";
    return "r";
  }

  function metricCell(label, value) {
    return '<td data-label="' + label + '">' +
      '<div class="metric">' +
        '<div class="bar"><i class="' + barClass(value) + '" data-w="' + value + '"></i></div>' +
        '<span>' + value + "</span>" +
      "</div>" +
    "</td>";
  }

  var transmissionBody = document.getElementById("transmissionBody");

  if (transmissionBody) {
    var rowsHtml = TRANSMISSIONS.map(function (t) {
      return "<tr>" +
        '<td class="name-cell" data-label="Трансмиссия">' +
          '<div class="t-name">' +
            '<span class="t-ico">' + (ICONS[t.icon] || "") + "</span>" +
            "<span><b>" + t.name + "</b><small>" + t.sub + "</small></span>" +
          "</div>" +
        "</td>" +
        metricCell("Надёжность", t.reliability) +
        metricCell("Плавность", t.smoothness) +
        metricCell("Динамика", t.dynamics) +
        metricCell("Доступность ремонта", t.repair) +
      "</tr>";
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
          if (entry.isIntersecting) {
            animateBars();
            tableObserver.disconnect();
          }
        });
      }, { threshold: 0.15 });
      tableObserver.observe(transmissionBody);
    } else {
      animateBars();
    }
  }

  /* =========================================================
     4. AI-МАСТЕР
     ========================================================= */
  var state = { mode: null, charging: null, horizon: null, priority: null };

  var wizardGrid = document.getElementById("wizardGrid");
  var calcBtn = document.getElementById("calcBtn");
  var resultZone = document.getElementById("resultZone");
  var wizardHint = document.getElementById("wizardHint");

  var MODE_TEXT = { city: "город с пробками", highway: "трасса", mixed: "смешанный цикл", offroad: "бездорожье" };
  var HORIZON_TEXT = {
    short: "1–2 года (быстрая смена авто)",
    mid: "3–5 лет (среднесрочное владение)",
    long: "5+ лет (долгосрочное владение)"
  };
  var ENGINE_LABEL = {
    petrol: "Бензиновый ДВС (атмосферный / турбо)",
    diesel: "Турбодизель",
    hybrid: "Гибрид (HEV / PHEV)",
    electric: "Электромобиль (BEV)"
  };

  if (wizardGrid) {
    wizardGrid.addEventListener("click", function (e) {
      var btn = e.target.closest(".option");
      if (!btn) return;
      var stepKey = btn.getAttribute("data-step");
      var value = btn.getAttribute("data-value");

      $$('.option[data-step="' + stepKey + '"]', wizardGrid).forEach(function (el) {
        el.classList.remove("active");
      });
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

    if (s.mode === "city")         { score.petrol += 1; score.hybrid += 3; score.electric += 3; }
    else if (s.mode === "highway") { score.petrol += 2; score.diesel += 3; score.hybrid += 1; score.electric += 1; }
    else if (s.mode === "mixed")   { score.petrol += 2; score.diesel += 2; score.hybrid += 2; score.electric += 1; }
    else if (s.mode === "offroad") { score.petrol += 2; score.diesel += 4; score.electric -= 4; }

    if (s.charging === "yes") { score.electric += 4; score.hybrid += 2; }
    else                      { score.electric -= 6; }

    if (s.horizon === "short")      { score.hybrid += 1; score.electric += 1; }
    else if (s.horizon === "mid")   { score.petrol += 1; score.diesel += 1; }
    else if (s.horizon === "long")  { score.petrol += 2; score.diesel += 2; score.electric -= 1; }

    if (s.priority === "resource")     { score.petrol += 2; score.diesel += 2; score.hybrid -= 1; }
    else if (s.priority === "dynamics"){ score.petrol += 2; score.electric += 2; score.hybrid += 1; score.diesel += 1; }
    else if (s.priority === "economy") { score.hybrid += 3; score.electric += 2; score.diesel += 2; score.petrol -= 1; }

    var best = "petrol";
    Object.keys(score).forEach(function (k) { if (score[k] > score[best]) best = k; });
    return best;
  }

  function pickGearbox(s, engine) {
    if (engine === "electric") return "Одноступенчатый редуктор (у электромотора нет классической КПП)";
    if (s.mode === "offroad") return "Классический гидротрансформаторный автомат (AT)";
    if (s.priority === "dynamics") return "Робот DSG/DCT с двумя сцеплениями";
    if (s.priority === "economy") {
      return engine === "hybrid"
        ? "Гибридная e-CVT (планетарный ряд + электромоторы)"
        : "Вариатор CVT";
    }
    if (s.mode === "city") {
      return engine === "hybrid"
        ? "Гибридная e-CVT (планетарный ряд + электромоторы)"
        : "Классический автомат (AT)";
    }
    return "Классический автомат (AT)";
  }

  function pickDrivetrain(s, engine) {
    if (s.mode === "offroad") return "Полный привод 4WD с понижающей передачей и блокировкой";
    if (engine === "electric" && s.priority === "dynamics") return "Полный привод e-AWD (два электромотора, по одному на ось)";
    if (engine === "electric") return "Задний привод RWD (мотор на задней оси)";
    if (s.priority === "dynamics") return "Полный привод AWD";
    if (s.priority === "economy") return "Передний привод FWD";
    if (s.mode === "city") return "Передний привод FWD";
    return "Передний привод FWD (для трассовых седанов допустим RWD)";
  }

  function buildReason(s, engine) {
    var parts = [];
    parts.push("Режим «" + MODE_TEXT[s.mode] + "» задаёт базовые требования к тяге, " +
      "тепловому режиму и характеру работы агрегатов.");

    if (s.charging === "yes") {
      parts.push("Доступ к розетке позволяет заряжаться дома или на работе — это открывает " +
        "электротягу и подключаемые гибриды без риска «пустого бака».");
    } else {
      parts.push("Розетки нет, поэтому ставка сделана на силовую установку без внешней зарядки: " +
        "инфраструктура АЗС полностью закрывает сценарий.");
    }

    if (s.priority === "resource") {
      parts.push("Приоритет «максимальный ресурс и дешёвый ремонт» смещает выбор к простым, " +
        "ремонтопригодным решениям с предсказуемым обслуживанием.");
    } else if (s.priority === "dynamics") {
      parts.push("Приоритет «динамика и технологии» требует быстрого отклика на педаль и " +
        "современных алгоритмов управления — отсюда выбор в пользу более производительных узлов.");
    } else {
      parts.push("Приоритет «минимальный расход» выводит на первый план КПД установки " +
        "и эффективность работы в наиболее частотном режиме движения.");
    }

    parts.push("Горизонт владения (" + HORIZON_TEXT[s.horizon] + ") учтён в оценке ресурса " +
      "и остаточной стоимости: " +
      (s.horizon === "long"
        ? "на длинной дистанции важнее запас прочности, чем сиюминутная экономия."
        : s.horizon === "short"
          ? "на короткой дистанции допустимы более сложные, но экономичные технологии."
          : "на среднем горизонте балансируются ресурс и эксплуатационные расходы."));

    if (engine === "electric") {
      parts.push("Итог: минимум обслуживания и самая низкая стоимость километра, при условии " +
        "регулярной зарядки и запаса хода, покрывающего дневной пробег.");
    } else if (engine === "hybrid") {
      parts.push("Итог: лучший компромисс для города — электромотор берёт на себя пробки и старты, " +
        "а ДВС работает в самом экономичном режиме.");
    } else if (engine === "diesel") {
      parts.push("Итог: максимальная тяга и минимальный расход на трассе и в тяжёлых условиях, " +
        "при условии качественного топлива и регулярного обслуживания топливной системы.");
    } else {
      parts.push("Итог: сбалансированное решение с простым и недорогим обслуживанием " +
        "в любом сервисе и предсказуемым поведением в любых условиях.");
    }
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
        '<div class="result-head">' +
          '<span class="badge-ico">' +
            '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
              '<path d="M12 2.5l2.2 6.1L20.5 10l-6.3 1.9L12 18l-2.2-6.1L3.5 10l6.3-1.4L12 2.5z" fill="#ffffff"/>' +
            "</svg>" +
          "</span>" +
          "<div>" +
            "<small>Рекомендуемая связка</small>" +
            "<h3>Персональная конфигурация</h3>" +
          "</div>" +
        "</div>" +
        '<div class="result-grid">' +
          '<div class="result-item"><span>Двигатель</span><strong>' + ENGINE_LABEL[engine] + "</strong></div>" +
          '<div class="result-item"><span>Коробка передач</span><strong>' + gearbox + "</strong></div>" +
          '<div class="result-item"><span>Привод</span><strong>' + drivetrain + "</strong></div>" +
        "</div>" +
        '<div class="result-reason">' +
          "<b>Инженерное обоснование</b>" +
          "<p>" + reason + "</p>" +
        "</div>" +
        '<div class="result-cta">' +
          '<a href="engines.html" class="btn btn-ghost btn-sm">Разбор двигателей</a>' +
          '<a href="transmissions.html" class="btn btn-ghost btn-sm">Разбор КПП</a>' +
          '<a href="drivetrain.html" class="btn btn-ghost btn-sm">Разбор приводов</a>' +
        "</div>" +
      "</div>";
  }

  if (calcBtn) {
    calcBtn.addEventListener("click", function () {
      var missing = validateWizard();

      if (missing.length > 0) {
        if (wizardHint) {
          wizardHint.textContent = "Осталось ответить на " + missing.length +
            " " + (missing.length === 1 ? "вопрос" : "вопроса");
        }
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
        resultZone.innerHTML =
          '<div class="analyzing">' +
            '<span>Обработка 4 параметров…</span>' +
            '<span class="analyzing-bar"><i></i></span>' +
          "</div>";
      }

      setTimeout(function () {
        var engine = scoreEngines(state);
        renderResult(engine);
        calcBtn.disabled = false;
        calcBtn.innerHTML = originalHTML;
        if (wizardHint) wizardHint.textContent = "Готово. Конфигурацию можно пересчитать с другими ответами.";
        if (resultZone) resultZone.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 500);
    });
  }

})();