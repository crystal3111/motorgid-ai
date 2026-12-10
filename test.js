(function () {
  "use strict";

  /* =========================================================
     1. МИНИ-БАЗА АВТОМОБИЛЕЙ (JSON)
     ========================================================= */
  const CAR_DATABASE = {
    "Toyota": {
      "Camry (XV70)": {
        "2018–2021": ["2.0 (6AR-FSE)", "2.5 (2AR-FE)", "3.5 V6 (2GR-FKS)"],
        "2021–2024": ["2.0 (M20A-FKS)", "2.5 (A25A-FKS)", "2.5 Hybrid (A25A-FXS)"]
      },
      "RAV4 (XA50)": {
        "2019–2024": ["2.0 (M20A-FKS)", "2.5 (A25A-FKS)", "2.5 Hybrid (A25A-FXS)"]
      }
    },
    "Kia": {
      "Rio (IV)": {
        "2017–2020": ["1.4 (G4LC)", "1.6 (G4FG)"],
        "2020–2023": ["1.4 (G4LC)", "1.6 (G4FG)"]
      },
      "Sportage (V)": {
        "2021–2024": ["1.6 T-GDI (G4FP)", "2.0 (G4NA)", "2.0 Diesel (D4HA)"]
      }
    },
    "Volkswagen": {
      "Tiguan (II)": {
        "2016–2020": ["1.4 TSI (CZDA)", "2.0 TSI (CZPA)", "2.0 TDI (DFGA)"],
        "2020–2024": ["1.4 TSI (DJKA)", "2.0 TSI (DNNA)", "2.0 TDI (DTUA)"]
      },
      "Polo (VI)": {
        "2017–2023": ["1.6 MPI (CWVA)", "1.4 TSI (CZCA)"]
      }
    },
    "Hyundai": {
      "Solaris (II)": {
        "2017–2022": ["1.4 (G4LC)", "1.6 (G4FG)"],
        "2022–2024": ["1.4 (G4LC)", "1.6 (G4FG)"]
      },
      "Creta (I)": {
        "2016–2021": ["1.6 (G4FG)", "2.0 (G4NA)"],
        "2021–2024": ["1.6 (G4FG)", "2.0 (G4NA)"]
      }
    },
    "Skoda": {
      "Octavia (A7)": {
        "2013–2020": ["1.4 TSI (CHPA)", "1.8 TSI (CJSA)", "2.0 TDI (CRVA)"]
      },
      "Kodiaq (I)": {
        "2017–2024": ["1.4 TSI (CZDA)", "2.0 TSI (CZPB)", "2.0 TDI (DFGA)"]
      }
    }
  };

  /* =========================================================
     2. DOM-ЭЛЕМЕНТЫ
     ========================================================= */
  const makeSelect = document.getElementById("make");
  const modelSelect = document.getElementById("model");
  const yearSelect = document.getElementById("year");
  const engineSelect = document.getElementById("engine");
  const checkBtn = document.getElementById("checkBtn");
  const form = document.getElementById("carForm");
  const loading = document.getElementById("loading");
  const results = document.getElementById("results");

  /* =========================================================
     3. КАСКАДНЫЕ СПИСКИ
     ========================================================= */
  // 1. Инициализация марок при загрузке
  Object.keys(CAR_DATABASE).forEach(function (make) {
    const opt = document.createElement("option");
    opt.value = make;
    opt.textContent = make;
    makeSelect.appendChild(opt);
  });

  // 2. Обработчик выбора Марки
  makeSelect.addEventListener("change", function () {
    const make = this.value;
    
    // Сброс и блокировка последующих
    modelSelect.innerHTML = '<option value="" disabled selected>Выберите модель</option>';
    yearSelect.innerHTML = '<option value="" disabled selected>Сначала выберите модель</option>';
    engineSelect.innerHTML = '<option value="" disabled selected>Сначала выберите год</option>';
    yearSelect.disabled = true;
    engineSelect.disabled = true;
    checkBtn.disabled = true;

    if (CAR_DATABASE[make]) {
      Object.keys(CAR_DATABASE[make]).forEach(function (model) {
        const opt = document.createElement("option");
        opt.value = model;
        opt.textContent = model;
        modelSelect.appendChild(opt);
      });
      modelSelect.disabled = false;
    }
  });

  // 3. Обработчик выбора Модели
  modelSelect.addEventListener("change", function () {
    const make = makeSelect.value;
    const model = this.value;

    yearSelect.innerHTML = '<option value="" disabled selected>Выберите год</option>';
    engineSelect.innerHTML = '<option value="" disabled selected>Сначала выберите год</option>';
    engineSelect.disabled = true;
    checkBtn.disabled = true;

    if (CAR_DATABASE[make] && CAR_DATABASE[make][model]) {
      Object.keys(CAR_DATABASE[make][model]).forEach(function (year) {
        const opt = document.createElement("option");
        opt.value = year;
        opt.textContent = year;
        yearSelect.appendChild(opt);
      });
      yearSelect.disabled = false;
    }
  });

  // 4. Обработчик выбора Года
  yearSelect.addEventListener("change", function () {
    const make = makeSelect.value;
    const model = modelSelect.value;
    const year = this.value;

    engineSelect.innerHTML = '<option value="" disabled selected>Выберите двигатель</option>';
    checkBtn.disabled = true;

    if (CAR_DATABASE[make] && CAR_DATABASE[make][model] && CAR_DATABASE[make][model][year]) {
      CAR_DATABASE[make][model][year].forEach(function (engine) {
        const opt = document.createElement("option");
        opt.value = engine;
        opt.textContent = engine;
        engineSelect.appendChild(opt);
      });
      engineSelect.disabled = false;
    }
  });

  // 5. Обработчик выбора Двигателя
  engineSelect.addEventListener("change", function () {
    checkBtn.disabled = !this.value;
  });


  /* =========================================================
     4. ОТПРАВКА ДАННЫХ И MOCK-ОТВЕТ
     ========================================================= */
  form.addEventListener("submit", async function (e) {
    e.preventDefault();

    const payload = {
      make: makeSelect.value,
      model: modelSelect.value,
      year: yearSelect.value,
      engine: engineSelect.value
    };

    // UI: показываем загрузку, скрываем результаты
    loading.hidden = false;
    results.hidden = true;
    form.style.opacity = "0.5";
    form.style.pointerEvents = "none";

    try {
      // Имитация запроса к бэкенду
      const data = await fetchCarReliability(payload);
      
      // UI: скрываем загрузку, показываем результаты
      loading.hidden = true;
      form.style.opacity = "1";
      form.style.pointerEvents = "auto";
      
      renderResults(data);
      
    } catch (error) {
      console.error("Ошибка:", error);
      loading.hidden = true;
      form.style.opacity = "1";
      form.style.pointerEvents = "auto";
      alert("Не удалось получить данные. Попробуйте позже.");
    }
  });

  /**
   * Запрос к будущему API с fallback на mock-данные.
   * Когда бэкенд будет готов, просто раскомментируйте реальный fetch
   * и удалите mock-функцию.
   */
  async function fetchCarReliability(payload) {
    // === РЕАЛЬНЫЙ ЗАПРОС (раскомментировать, когда будет бэкенд) ===
    /*
    const response = await fetch('/api/check-car', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('Network response was not ok');
    return await response.json();
    */

    // === MOCK-ЗАГЛУШКА ===
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getMockResponse(payload));
      }, 1500); // Задержка 1.5 сек
    });
  }

  /* =========================================================
     5. ГЕНЕРАЦИЯ MOCK-ОТВЕТА
     ========================================================= */
  function getMockResponse(payload) {
    // Базовые ответы в зависимости от двигателя (упрощённая логика для теста)
    const isTurbo = payload.engine.includes("TSI") || payload.engine.includes("T-GDI") || payload.engine.includes("TDI");
    const isHybrid = payload.engine.includes("Hybrid");
    
    let engineText = "Атмосферный двигатель с распределённым впрыском. Отличается высоким ресурсом и неприхотливостью. Основные риски — естественный износ и замена расходников.";
    let transText = "Классический гидротрансформаторный автомат (AT). Надёжен при регулярной замене масла (каждые 60 тыс. км). Ходовая часть требует внимания к ступичным подшипникам после 100 тыс. км.";
    let checklist = [
      "Проверить компрессию в цилиндрах и наличие ошибок по двигателю",
      "Замерить толщину тормозных дисков и колодок",
      "Проверить пыльники ШРУСов на наличие трещин",
      "Проверить работу АКПП на прогретой машине: толчки, задержки"
    ];

    if (isTurbo) {
      engineText = "Турбированный двигатель с прямым впрыском. Высокая мощность, но требователен к качеству масла и топлива. Риски: нагар на клапанах, износ цепи ГРМ и ресурс турбины (150–200 тыс. км).";
      checklist = [
        "Проверить наличие нагара на клапанах (эндоскопом)",
        "Слушать работу турбины на холодную и горячую",
        "Проверить натяжение цепи ГРМ и ошибки фаз",
        "Проверить состояние интеркулера и патрубков"
      ];
    }

    if (isHybrid) {
      engineText = "Гибридная силовая установка. ДВС работает по циклу Аткинсона, высокий ресурс. Главный риск — деградация тяговой батареи (проверка ёмкости обязательна).";
      transText = "Планетарная гибридная трансмиссия e-CVT. Минимум изнашиваемых деталей. Ходовая часть аналогична обычным авто.";
      checklist = [
        "Проверить ёмкость батареи (SOH) через дилерский сканер",
        "Проверить работу системы рекуперации",
        "Убедиться в отсутствии ошибок по инвертору",
        "Проверить состояние охлаждающей жидкости инвертора"
      ];
    }

    if (payload.model.includes("Sportage") || payload.model.includes("Tiguan") || payload.model.includes("Kodiaq")) {
      transText = "Роботизированная КПП DSG/DCT (мокрое сцепление). Быстрая, но требует внимания к мехатронику и замене масла каждые 60 тыс. км. Полный привод (AWD) требует проверки муфты.";
      checklist.push("Проверить работу муфты полного привода (AWD) на подъёме");
    }

    return {
      title: `Анализ: ${payload.make} ${payload.model}, ${payload.year}`,
      engine: engineText,
      transmission: transText,
      checklist: checklist,
      sources: [
        { title: "Клуб владельцев", url: "#" },
        { title: "Каталог запчастей", url: "#" },
        { title: "Инструкция по ремонту", url: "#" }
      ]
    };
  }

  /* =========================================================
     6. РЕНДЕР РЕЗУЛЬТАТОВ
     ========================================================= */
  function renderResults(data) {
    document.getElementById("resultTitle").textContent = data.title;
    document.getElementById("resEngine").textContent = data.engine;
    document.getElementById("resTransmission").textContent = data.transmission;
    
    // Чек-лист
    const checklistUl = document.getElementById("resChecklist");
    checklistUl.innerHTML = "";
    data.checklist.forEach(function (item) {
      const li = document.createElement("li");
      li.textContent = item;
      checklistUl.appendChild(li);
    });

    // Источники
    const sourcesUl = document.getElementById("resSources");
    sourcesUl.innerHTML = "";
    data.sources.forEach(function (source) {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = source.url;
      a.textContent = source.title;
      a.target = "_blank";
      li.appendChild(a);
      sourcesUl.appendChild(li);
    });

    // Показываем результаты
    results.hidden = false;
    
    // Прокрутка к результатам
    setTimeout(() => {
      results.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  }

})();