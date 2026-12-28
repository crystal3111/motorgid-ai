(function () {
  "use strict";

  // Временно для теста
  const WORKER_URL = "https://motorgid-ai-cyip.netlify.app/api/proxy";
  let CAR_DATABASE = {};

  const makeSelect = document.getElementById("make");
  const modelSelect = document.getElementById("model");
  const yearSelect = document.getElementById("year");
  const engineSelect = document.getElementById("engine");
  const checkBtn = document.getElementById("checkBtn");
  const form = document.getElementById("carForm");

  const errorBox = document.getElementById("errorBox");
  const loading = document.getElementById("loading");
  const results = document.getElementById("results");

  // ============================================================
  // Метаданные категорий источников
  // ============================================================
  const CATEGORY_META = {
    reviews:     { label: "Отзывы",     icon: "💬", color: "#2563eb" },
    catalog:     { label: "Каталог",    icon: "📚", color: "#0ea5e9" },
    classifieds: { label: "Объявления", icon: "🏷️", color: "#16a34a" },
    video:       { label: "Видео",      icon: "🎬", color: "#dc2626" }
  };

  // Белый список хостов — защита от битых/фишинговых ссылок
  const ALLOWED_HOSTS = [
    "drive2.ru", "drom.ru", "otzyvy.drom.ru",
    "auto.ru", "avito.ru", "youtube.com"
  ];

  // ============================================================
  // Загрузка базы автомобилей
  // ============================================================
  async function loadCarsData() {
    try {
      const response = await fetch("cars.json");
      if (!response.ok) throw new Error("Не удалось загрузить базу автомобилей");

      CAR_DATABASE = await response.json();

      Object.keys(CAR_DATABASE).forEach(make => {
        const opt = document.createElement("option");
        opt.value = make;
        opt.textContent = make;
        makeSelect.appendChild(opt);
      });
    } catch (error) {
      console.error(error);
      makeSelect.innerHTML = '<option value="" disabled selected>Ошибка загрузки базы</option>';
      if (errorBox) {
        errorBox.textContent = "Ошибка загрузки cars.json. Убедитесь, что файл лежит рядом с test.html.";
        errorBox.hidden = false;
      }
    }
  }

  loadCarsData();

  // ============================================================
  // Каскадные селекты
  // ============================================================
  makeSelect.addEventListener("change", function () {
    const make = this.value;
    modelSelect.innerHTML = '<option value="" disabled selected>Выберите модель</option>';
    yearSelect.innerHTML = '<option value="" disabled selected>Сначала выберите модель</option>';
    engineSelect.innerHTML = '<option value="" disabled selected>Сначала выберите год</option>';
    yearSelect.disabled = true; engineSelect.disabled = true; checkBtn.disabled = true;

    if (CAR_DATABASE[make]) {
      Object.keys(CAR_DATABASE[make]).forEach(model => {
        const opt = document.createElement("option");
        opt.value = model; opt.textContent = model;
        modelSelect.appendChild(opt);
      });
      modelSelect.disabled = false;
    }
  });

  modelSelect.addEventListener("change", function () {
    const make = makeSelect.value, model = this.value;
    yearSelect.innerHTML = '<option value="" disabled selected>Выберите год</option>';
    engineSelect.innerHTML = '<option value="" disabled selected>Сначала выберите год</option>';
    engineSelect.disabled = true; checkBtn.disabled = true;

    if (CAR_DATABASE[make]?.[model]) {
      Object.keys(CAR_DATABASE[make][model]).forEach(year => {
        const opt = document.createElement("option");
        opt.value = year; opt.textContent = year;
        yearSelect.appendChild(opt);
      });
      yearSelect.disabled = false;
    }
  });

  yearSelect.addEventListener("change", function () {
    const make = makeSelect.value, model = modelSelect.value, year = this.value;
    engineSelect.innerHTML = '<option value="" disabled selected>Выберите двигатель</option>';
    checkBtn.disabled = true;

    if (CAR_DATABASE[make]?.[model]?.[year]) {
      CAR_DATABASE[make][model][year].forEach(engine => {
        const opt = document.createElement("option");
        opt.value = engine; opt.textContent = engine;
        engineSelect.appendChild(opt);
      });
      engineSelect.disabled = false;
    }
  });

  engineSelect.addEventListener("change", function () {
    checkBtn.disabled = !this.value;
  });

  // ============================================================
  // Отправка формы
  // ============================================================
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    if (errorBox) errorBox.hidden = true;
    if (results) results.hidden = true;
    if (loading) loading.hidden = false;

    checkBtn.disabled = true;
    const originalBtnText = checkBtn.innerHTML;
    checkBtn.innerHTML = "Проверяем...";
    form.style.opacity = "0.6";
    form.style.pointerEvents = "none";

    const payload = {
      brand: makeSelect.value,
      model: modelSelect.value,
      year: yearSelect.value,
      engine: engineSelect.value
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(WORKER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.details || err.error || `Ошибка сервера: ${response.status}`);
      }

      const data = await response.json();
      renderResults(data, payload);

    } catch (error) {
      console.error(error);
      if (errorBox) {
        if (error.name === "AbortError") {
          errorBox.textContent = "Сервер не отвечает. Возможно, запрос блокируется провайдером или воркер завис.";
        } else {
          errorBox.textContent = "Ошибка: " + (error.message || "Не удалось получить данные.");
        }
        errorBox.hidden = false;
      }
    } finally {
      clearTimeout(timeoutId);
      if (loading) loading.hidden = true;
      checkBtn.disabled = false;
      checkBtn.innerHTML = originalBtnText;
      form.style.opacity = "1";
      form.style.pointerEvents = "auto";
    }
  });

  // ============================================================
  // Рендер результатов
  // ============================================================
  function renderResults(data, payload) {
    document.getElementById("resultTitle").textContent =
      `Анализ: ${payload.brand} ${payload.model}, ${payload.year}`;
    document.getElementById("resSummary").textContent = data.summary || "";

    const engStatus = document.getElementById("resEngineStatus");
    document.getElementById("resEngineDetails").textContent = data.engine?.details || "—";
    engStatus.textContent = getStatusText(data.engine?.status);
    engStatus.className = `badge-status status-${data.engine?.status || "warning"}`;

    const transStatus = document.getElementById("resTransStatus");
    document.getElementById("resTransDetails").textContent = data.transmission?.details || "—";
    transStatus.textContent = getStatusText(data.transmission?.status);
    transStatus.className = `badge-status status-${data.transmission?.status || "warning"}`;

    const checklistUl = document.getElementById("resChecklist");
    checklistUl.innerHTML = "";
    (data.checklist || []).forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      checklistUl.appendChild(li);
    });

    // ---- Источники: поддерживаем и новую, и старую структуру ----
    const allSources = [];
    if (Array.isArray(data.sources)) {
      allSources.push(...data.sources);
    }
    if (Array.isArray(data.engine?.sources)) {
      allSources.push(...data.engine.sources);
    }
    if (Array.isArray(data.transmission?.sources)) {
      allSources.push(...data.transmission.sources);
    }

    renderSources(allSources);

    if (results) {
      results.hidden = false;
      setTimeout(() => {
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }

  // ============================================================
  // Отрисовка источников: группировка по категориям + карточки
  // ============================================================
  function renderSources(sources) {
    const container = document.getElementById("resSources");
    if (!container) return;

    // 1. Фильтрация мусора
    const list = (Array.isArray(sources) ? sources : []).filter(s => {
      if (!s || typeof s !== "object") return false;
      if (typeof s.url !== "string" || !s.url.startsWith("https://")) return false;
      if (typeof s.title !== "string" || !s.title.trim()) return false;
      if (!CATEGORY_META[s.category]) return false;
      if (/[\sА-Яа-яЁё]/.test(s.url)) return false; // URL должен быть закодирован
      try {
        const host = new URL(s.url).hostname;
        return ALLOWED_HOSTS.some(h => host === h || host.endsWith("." + h));
      } catch { return false; }
    });

    // 2. Дедупликация по URL
    const unique = Array.from(new Map(list.map(s => [s.url, s])).values());

    if (!unique.length) {
      container.innerHTML =
        "<p class='sources-empty'>Источники недоступны. Попробуйте другой автомобиль.</p>";
      return;
    }

    // 3. Группировка по категориям
    const groups = { reviews: [], catalog: [], classifieds: [], video: [] };
    unique.forEach(s => groups[s.category].push(s));

    // 4. Рендер
    const html = Object.entries(groups)
      .filter(([, arr]) => arr.length > 0)
      .map(([cat, arr]) => {
        const meta = CATEGORY_META[cat];
        const cards = arr.map(s => {
          const url = escapeHtml(s.url);
          const title = escapeHtml(s.title);
          const site = escapeHtml(s.site || "");
          return `
            <a class="source-card" href="${url}" target="_blank" rel="noopener noreferrer"
               style="--cat-color: ${meta.color};">
              <span class="source-icon" aria-hidden="true">${meta.icon}</span>
              <span class="source-body">
                <span class="source-title">${title}</span>
                ${site ? `<span class="source-site">${site}</span>` : ""}
              </span>
              <span class="source-arrow" aria-hidden="true">↗</span>
            </a>`;
        }).join("");

        return `
          <div class="source-group" data-category="${cat}">
            <div class="source-group-head">
              <span class="source-group-badge" style="background:${meta.color}">
                ${meta.icon} ${meta.label}
              </span>
              <span class="source-group-count">${arr.length}</span>
            </div>
            <div class="source-cards">${cards}</div>
          </div>`;
      }).join("");

    container.innerHTML = html;
  }

  // ============================================================
  // Утилиты
  // ============================================================
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
  }

  function getStatusText(status) {
    switch (status) {
      case "good": return "Хорошо";
      case "warning": return "Внимание";
      case "bad": return "Плохо";
      default: return "Нет данных";
    }
  }

})();
