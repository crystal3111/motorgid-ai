(function () {
  "use strict";

  const WORKER_URL = "https://car-ai-search.crystal31.workers.dev/";
  let CAR_DATABASE = {}; // Сюда загрузим данные из JSON

  /* DOM-ЭЛЕМЕНТЫ */
  const makeSelect = document.getElementById("make");
  const modelSelect = document.getElementById("model");
  const yearSelect = document.getElementById("year");
  const engineSelect = document.getElementById("engine");
  const checkBtn = document.getElementById("checkBtn");
  const form = document.getElementById("carForm");
  
  const errorBox = document.getElementById("errorBox");
  const loading = document.getElementById("loading");
  const results = document.getElementById("results");

  /* 1. ЗАГРУЗКА ДАННЫХ ИЗ JSON */
  async function loadCarsData() {
    try {
      // Загружаем файл cars.json (лежит рядом с test.html)
      const response = await fetch("cars.json");
      if (!response.ok) throw new Error("Не удалось загрузить базу автомобилей");
      
      CAR_DATABASE = await response.json();
      
      // Инициализируем первый список марок
      Object.keys(CAR_DATABASE).forEach(make => {
        const opt = document.createElement("option");
        opt.value = make; 
        opt.textContent = make;
        makeSelect.appendChild(opt);
      });
    } catch (error) {
      console.error(error);
      makeSelect.innerHTML = '<option value="" disabled selected>Ошибка загрузки базы</option>';
      errorBox.textContent = "Ошибка загрузки базы автомобилей. Проверьте наличие файла cars.json.";
      errorBox.hidden = false;
    }
  }

  // Запускаем загрузку при старте
  loadCarsData();

  /* 2. КАСКАДНЫЕ СПИСКИ */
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

  /* 3. ОТПРАВКА ФОРМЫ */
  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    
    errorBox.hidden = true;
    results.hidden = true;
    
    loading.hidden = false;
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

    try {
      const response = await fetch(WORKER_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.details || err.error || `Ошибка сервера: ${response.status}`);
      }

      const data = await response.json();
      renderResults(data, payload);
      
    } catch (error) {
      console.error(error);
      errorBox.textContent = error.message || "Не удалось получить данные. Проверьте интернет и попробуйте снова.";
      errorBox.hidden = false;
    } finally {
      loading.hidden = true;
      checkBtn.disabled = false;
      checkBtn.innerHTML = originalBtnText;
      form.style.opacity = "1";
      form.style.pointerEvents = "auto";
    }
  });

  /* 4. РЕНДЕР РЕЗУЛЬТАТОВ */
  function renderResults(data, payload) {
    document.getElementById("resultTitle").textContent = `Анализ: ${payload.brand} ${payload.model}, ${payload.year}`;
    document.getElementById("resSummary").textContent = data.summary;

    const engStatus = document.getElementById("resEngineStatus");
    document.getElementById("resEngineDetails").textContent = data.engine.details;
    engStatus.textContent = getStatusText(data.engine.status);
    engStatus.className = `badge-status status-${data.engine.status}`;

    const transStatus = document.getElementById("resTransStatus");
    document.getElementById("resTransDetails").textContent = data.transmission.details;
    transStatus.textContent = getStatusText(data.transmission.status);
    transStatus.className = `badge-status status-${data.transmission.status}`;

    const checklistUl = document.getElementById("resChecklist");
    checklistUl.innerHTML = "";
    (data.checklist || []).forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      checklistUl.appendChild(li);
    });

    const sourcesContainer = document.getElementById("resSources");
    sourcesContainer.innerHTML = "";
    const allSources = [...(data.engine.sources || []), ...(data.transmission.sources || [])];
    const uniqueSources = Array.from(new Map(allSources.map(s => [s.url, s])).values());

    if (uniqueSources.length === 0) {
      sourcesContainer.innerHTML = "<p style='color: var(--muted); font-size: 14px;'>Ссылки на источники не найдены.</p>";
    } else {
      uniqueSources.forEach(source => {
        const a = document.createElement("a");
        a.href = source.url;
        a.textContent = source.title || "Перейти к статье";
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        sourcesContainer.appendChild(a);
      });
    }

    results.hidden = false;
    setTimeout(() => {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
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