(function () {
  "use strict";

  // Временно для теста
  const WORKER_URL = "https://motorgid-ai-cyip.netlify.app/api/proxy"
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

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    
    if (errorBox) errorBox.hidden = true;
    if (results) results.hidden = true;
    if (loading) loading.hidden = false;
    
    checkBtn.disabled = true;
    const originalBtnText = checkBtn.innerHTML;
    checkBtn.innerHTML = 'Проверяем...';
    form.style.opacity = "0.6";
    form.style.pointerEvents = "none";

    const payload = {
      brand: makeSelect.value,
      model: modelSelect.value,
      year: yearSelect.value,
      engine: engineSelect.value
    };

    // Создаем контроллер для таймаута (15 секунд)
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal // Привязываем таймаут к запросу
      });

      clearTimeout(timeoutId); // Если ответ пришел, отключаем таймаут

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.details || err.error || `Ошибка сервера: ${response.status}`);
      }

      const data = await response.json();
      renderResults(data, payload);
      
    } catch (error) {
      console.error(error);
      if (errorBox) {
        if (error.name === 'AbortError') {
          errorBox.textContent = "Сервер не отвечает. Возможно, запрос блокируется провайдером или воркер завис.";
        } else {
          errorBox.textContent = "Ошибка: " + (error.message || "Не удалось получить данные.");
        }
        errorBox.hidden = false;
      }
    } finally {
      // Железобетонная очистка UI при любом исходе
      clearTimeout(timeoutId);
      if (loading) loading.hidden = true;
      checkBtn.disabled = false;
      checkBtn.innerHTML = originalBtnText;
      form.style.opacity = "1";
      form.style.pointerEvents = "auto";
    }
  });

  function renderResults(data, payload) {
    document.getElementById("resultTitle").textContent = `Анализ: ${payload.brand} ${payload.model}, ${payload.year}`;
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

    // ---- Собираем ВСЕ источники из любой возможной структуры ----
    const allSources = [];
    if (Array.isArray(data.sources)) allSources.push(...data.sources);
    if (Array.isArray(data.engine?.sources)) allSources.push(...data.engine.sources);
    if (Array.isArray(data.transmission?.sources)) allSources.push(...data.transmission.sources);

    // Отладка: смотрим, что реально пришло
    console.log("RAW data.sources:", data.sources);
    console.log("RAW data.engine.sources:", data.engine?.sources);
    console.log("RAW data.transmission.sources:", data.transmission?.sources);
    console.log("ALL collected sources:", allSources);

    // Дедупликация по url (но не фильтруем!)
    const uniqueSources = Array.from(new Map(
      allSources
        .filter(s => s && typeof s.url === "string")
        .map(s => [s.url, s])
    ).values());

    const sourcesContainer = document.getElementById("resSources");
    sourcesContainer.innerHTML = "";

    if (uniqueSources.length === 0) {
      sourcesContainer.innerHTML =
        "<p style='color: var(--muted); font-size: 14px;'>Ссылки на источники не найдены.</p>";
    } else {
      uniqueSources.forEach(source => {
        const a = document.createElement("a");
        a.href = source.url;
        a.textContent = source.title || "Перейти к статье";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        // Показываем категорию и площадку прямо в тексте, чтобы видеть структуру
        if (source.site || source.category) {
          a.title = `${source.site || ""} • ${source.category || ""}`.trim();
        }
        // Визуально отделяем ссылки
        a.style.display = "block";
        a.style.marginBottom = "6px";
        sourcesContainer.appendChild(a);
      });

      // Дополнительно: выводим счётчик
      const counter = document.createElement("p");
      counter.style.cssText = "color: var(--muted); font-size: 13px; margin-top: 8px;";
      counter.textContent = `Всего источников: ${uniqueSources.length}`;
      sourcesContainer.appendChild(counter);
    }

    if (results) {
      results.hidden = false;
      setTimeout(() => {
        results.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }

  function getStatusText(status) {
    switch(status) {
      case 'good': return 'Хорошо';
      case 'warning': return 'Внимание';
      case 'bad': return 'Плохо';
      default: return 'Нет данных';
    }
  }

})();
