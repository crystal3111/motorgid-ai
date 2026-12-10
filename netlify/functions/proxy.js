export default async (req, context) => {
  // 1. Обработка CORS (Preflight)
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  // 2. Разрешаем только POST
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    // 3. Собираем URL вашего воркера
    const workerUrl = "https://car-ai-search.crystal31.workers.dev";
    
    // Читаем тело запроса, пришедшего от фронтенда
    const body = await req.text();

    // 4. Пересылаем запрос в Cloudflare
    const response = await fetch(workerUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: body,
    });

    // 5. Получаем ответ от воркера
    const data = await response.text();

    // 6. Возвращаем результат на фронтенд с нужными CORS-заголовками
    return new Response(data, {
      status: response.status,
      headers: { 
        ...corsHeaders, 
        "Content-Type": "application/json" 
      },
    });

  } catch (error) {
    console.error("Proxy Error:", error);
    return new Response(JSON.stringify({ 
      error: "Ошибка на прокси-сервере Netlify", 
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
};
