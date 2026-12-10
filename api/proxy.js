export default async function handler(req, res) {
  // 1. Настраиваем CORS, чтобы GitHub Pages мог делать запросы
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // 2. Мгновенно отвечаем на OPTIONS (Preflight)
  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  // 3. Разрешаем только POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Адрес вашего рабочего воркера на Cloudflare
    const workerUrl = 'https://car-ai-search.crystal31.workers.dev';

    // Отправляем запрос из Vercel в Cloudflare
    const response = await fetch(workerUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(req.body),
    });

    // Получаем ответ от воркера (текст)
    const data = await response.text();

    // Пробрасываем статус-код и ответ обратно на фронтенд
    res.status(response.status);
    res.setHeader('Content-Type', 'application/json');
    return res.send(data);

  } catch (error) {
    console.error('Proxy Error:', error);
    return res.status(500).json({ 
      error: 'Ошибка на прокси-сервере Vercel', 
      details: error.message 
    });
  }
}