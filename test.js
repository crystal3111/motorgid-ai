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
  // Метаданные категорий и белый список хостов
  // ============================================================
  const CATEGORY_META = {
    reviews:     { label: "Отзывы",     icon: "💬", color: "#2563eb" },
    catalog:     { label: "Каталог",    icon: "📚", color: "#0ea5e9" },
    classifieds: { label: "Объявления", icon: "🏷️", color: "#16a34a" },
    video:       { label: "Видео",      icon: "🎬", color: "#dc2626" }
  };

  const ALLOWED_HOSTS = [
    "drive2.ru", "drive2.com",
    "drom.ru", "otzyvy.drom.ru",
    "auto.ru", "avito.ru", "youtube.com",
    "zr.ru", "otoba.ru", "wikimotors.ru"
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

      // Предзаполнение из query-параметров — отдельной функцией
      applyQueryParams();

    } catch (error) {
      console.error(error);
      makeSelect.innerHTML = '<option value="" disabled selected>Ошибка загрузки базы</option>';
      if (errorBox) {
        errorBox.textContent = "Ошибка загрузки cars.json. Убедитесь, что файл лежит рядом с test.html.";
        errorBox.hidden = false;
      }
    }
  }

  // Предзаполнение формы из URL (переход с AI-подбора)
  function applyQueryParams() {
    try {
      const params = new URLSearchParams(location.search);
      const qMake = params.get("make");
      const qModel = params.get("model");
      const qYear = params.get("year");
      const qEngine = params.get("engine");

      if (!qMake || !CAR_DATABASE[qMake]) return;

      makeSelect.value = qMake;
      makeSelect.dispatchEvent(new Event("change"));

      if (!qModel || !CAR_DATABASE[qMake][qModel]) return;
      modelSelect.value = qModel;
      modelSelect.dispatchEvent(new Event("change"));

      if (!qYear || !CAR_DATABASE[qMake][qModel][qYear]) return;
      yearSelect.value = qYear;
      yearSelect.dispatchEvent(new Event("change"));

      if (!qEngine) return;

      // Двигатели теперь объекты {name, fuel, drive} — сравниваем по .name
      const engines = CAR_DATABASE[qMake][qModel][qYear];
      const names = engines.map(e => typeof e === "string" ? e : e.name);

      if (names.indexOf(qEngine) !== -1) {
        engineSelect.value = qEngine;
        engineSelect.dispatchEvent(new Event("change"));
      }
    } catch (e) {
      console.warn("Не удалось предзаполнить форму из URL:", e);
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
        // Двигатель — объект {name, fuel, drive} или строка
        const name = typeof engine === "string" ? engine : engine.name;
        if (!name) return;
        const opt = document.createElement("option");
        opt.value = name;        // в value — строка имени
        opt.textContent = name;  // в текст — тоже имя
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
      make: makeSelect.value,      // дубль для воркера (он ждёт make)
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

    // ---- Собираем все источники из любой структуры ----
    const allSources = [];
    if (Array.isArray(data.sources)) allSources.push(...data.sources);
    if (Array.isArray(data.engine?.sources)) allSources.push(...data.engine.sources);
    if (Array.isArray(data.transmission?.sources)) allSources.push(...data.transmission.sources);

    console.log("RAW sources:", allSources);

    renderSources(allSources);

    if (results) {
      results.hidden = false;
      setTimeout(() => {
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }

  // ============================================================
  // Нормализация одной ссылки
  // ============================================================
  function normalizeSource(s) {
    if (!s || typeof s !== "object") return null;
    if (typeof s.url !== "string" || !s.url.startsWith("https://")) return null;

    const catRaw = String(s.category || "").toLowerCase().trim();
    let category = null;
    if (CATEGORY_META[catRaw]) category = catRaw;
    else if (/отзыв|review/.test(catRaw)) category = "reviews";
    else if (/каталог|catalog/.test(catRaw)) category = "catalog";
    else if (/объяв|classified|avito|auto\.ru/.test(catRaw)) category = "classifieds";
    else if (/видео|video|youtube/.test(catRaw)) category = "video";
    else category = "reviews";

    let url = s.url;
    if (/[\sА-Яа-яЁё]/.test(url)) {
      try {
        const u = new URL(url);
        u.pathname = encodeURI(decodeURI(u.pathname));
        u.search = encodeURI(decodeURI(u.search));
        url = u.toString();
      } catch { return null; }
    }

    let host;
    try { host = new URL(url).hostname.toLowerCase(); } catch { return null; }
    const okHost = ALLOWED_HOSTS.some(h => host === h || host.endsWith("." + h));
    if (!okHost) return null;

    const title = String(s.title || "").trim();
    if (!title) return null;

    return {
      title: title.slice(0, 140),
      site: String(s.site || new URL(url).hostname).slice(0, 60),
      category,
      url
    };
  }

  // ============================================================
  // Отрисовка источников
  // ============================================================
  function renderSources(sources) {
    const container = document.getElementById("resSources");
    if (!container) return;

    const raw = Array.isArray(sources) ? sources : [];
    const list = raw.map(normalizeSource).filter(Boolean);
    console.log("NORMALIZED sources:", list);

    const unique = Array.from(new Map(list.map(s => [s.url, s])).values());

    if (!unique.length) {
      container.innerHTML =
        "<p class='sources-empty'>Источники недоступны. Попробуйте другой автомобиль.</p>";
      return;
    }

    const groups = { reviews: [], catalog: [], classifieds: [], video: [] };
    unique.forEach(s => groups[s.category].push(s));

    const html = Object.entries(groups)
      .filter(([, arr]) => arr.length > 0)
      .map(([cat, arr]) => {
        const meta = CATEGORY_META[cat];
        const cards = arr.map(s => `
          <a class="source-card" href="${escapeHtml(s.url)}" target="_blank" rel="noopener noreferrer"
             style="--cat-color: ${meta.color};">
            <span class="source-icon" aria-hidden="true">${meta.icon}</span>
            <span class="source-body">
              <span class="source-title">${escapeHtml(s.title)}</span>
              <span class="source-site">${escapeHtml(s.site)}</span>
            </span>
            <span class="source-arrow" aria-hidden="true">↗</span>
          </a>`).join("");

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
