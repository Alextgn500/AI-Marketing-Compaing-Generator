// ✅ ДОБАВЬТЕ В САМОМ НАЧАЛЕ:
require('dotenv').config();

const express = require('express');
const path = require('path');
const fs = require('fs').promises;
const { CohereClient } = require('cohere-ai');

// ✅ Инициализация Cohere
const cohere = new CohereClient({
  token: process.env.COHERE_API_KEY
});

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static(path.join(__dirname, '../client')));

// База данных (в памяти)
let campaigns = [];

console.log('🚀 Сервер запускается...');
console.log('🔑 Cohere API ключ загружен:', process.env.COHERE_API_KEY ? '✅ Да' : '❌ Нет');


// ============================================
// МАРШРУТ: ГЕНЕРАЦИЯ ПРОМПТА (ИМИТАЦИЯ AI)
// ============================================
app.post('/api/generate-prompt', (req, res) => {
  console.log('📥 Запрос на генерацию промпта:', req.body);

  const { pain, uniqueness, resultPromis, urgency, avoid } = req.body;

  if (!pain || !uniqueness || !resultPromis) {
    return res.json({
      success: false,
      error: 'Заполните обязательные поля: боль, уникальность, результат'
    });
  }

  // Имитация задержки AI (для реалистичности)
  setTimeout(() => {
    // Генерируем структурированный промпт на основе ответов
    const generatedPrompt = `
📋 РЕКЛАМНАЯ КАМПАНИЯ: Решение проблемы "${pain}"

🎯 ЦЕЛЕВАЯ АУДИТОРИЯ:
Люди, которые сталкиваются с проблемой: ${pain}
Ищут решение, которое предлагает: ${uniqueness}

💎 УНИКАЛЬНОЕ ТОРГОВОЕ ПРЕДЛОЖЕНИЕ (УТП):
${uniqueness}

✨ ОБЕЩАНИЕ РЕЗУЛЬТАТА:
${resultPromis}

${urgency ? `⏰ СРОЧНОСТЬ:\n${urgency}\n` : ''}
${avoid ? `⚠️ ЧЕГО ИЗБЕГАТЬ В РЕКЛАМЕ:\n${avoid}\n` : ''}

📢 КЛЮЧЕВЫЕ СООБЩЕНИЯ:
1. Проблема: "${pain}" — это то, что мешает вашей аудитории
2. Решение: ${uniqueness} — ваше конкурентное преимущество
3. Результат: ${resultPromis} — конкретная выгода для клиента

🎨 TONE OF VOICE:
— Дружелюбный и понимающий
— Уверенный в результате
— Ориентированный на действие

📱 РЕКОМЕНДАЦИИ ПО ПЛАТФОРМАМ:
— VK: Таргетинг по интересам, возрасту, поведению
— Telegram: Посты в тематических каналах, таргетированная реклама
— Yandex: Контекстная реклама по ключевым запросам

🎯 CALL-TO-ACTION (CTA):
"Получите ${resultPromis} уже сегодня!"
"Попробуйте ${uniqueness} прямо сейчас"
"Решите проблему '${pain}' за 5 минут"

💰 РЕКОМЕНДАЦИИ ПО БЮДЖЕТУ:
— Тестовый период: 10-15% бюджета на A/B тесты
— Основная кампания: 70% на лучшие креативы
— Ретаргетинг: 15-20% на возврат аудитории

📊 ОЖИДАЕМЫЕ KPI:
— CTR: 2-5%
— Конверсия: 3-8%
— CPA: в пределах маржинальности продукта
    `.trim();

    console.log('✅ Промпт сгенерирован (имитация AI)');

    res.json({
      success: true,
      prompt: generatedPrompt
    });
  }, 1500); // Задержка 1.5 сек для имитации работы AI
});

// ============================================
// МАРШРУТ: СОЗДАНИЕ КАМПАНИИ (с Cohere)
// ============================================
app.post('/api/campaigns', async (req, res) => {
  try {
    const { productName, productDescription, industry, tone, targetAudience, platforms, budget } = req.body;

    // Валидация
    if (!productName || !productDescription || !industry || !tone || !targetAudience || !platforms || !budget) {
      return res.status(400).json({
        success: false,
        error: 'Все поля обязательны для заполнения'
      });
    }

    console.log('✅ Валидация прошла успешно!');
    console.log('🤖 Отправка запроса в Cohere (Chat API)...');

    // ✅ НОВЫЙ КОД — используем chat() вместо generate()
    const response = await cohere.chat({
      model: 'command-r-plus-08-2024',
      message: `Создай рекламную кампанию для продукта:

Название: ${productName}
Описание: ${productDescription}
Индустрия: ${industry}
Тон: ${tone}
Целевая аудитория: ${targetAudience}
Платформы: ${platforms.join(', ')}
Бюджет: ${budget} ₽/месяц

Создай:
1. Яркий слоган (до 10 слов)
2. Описание кампании (2-3 абзаца)
3. Рекомендации по размещению
4. Ключевые сообщения для аудитории

Формат ответа должен быть структурированным и готовым к использованию.`,
      temperature: 0.7,
      maxTokens: 1000
    });

    console.log('✅ Ответ получен от Cohere');

    const aiResponse = response.text; // ✅ В Chat API текст в .text, а не .generations[0].text

    // Сохранение кампании
    const campaign = {
      id: Date.now(),
      productName,
      productDescription,
      industry,
      tone,
      targetAudience,
      platforms,
      budget,
      aiResponse,
      createdAt: new Date().toISOString()
    };

    campaigns.push(campaign);
    console.log('✅ Кампания сохранена в памяти:', campaign.id);

    // Сохранение в файл
    const filePath = path.join(__dirname, 'data', 'campaigns.json');

    try {
      let existingCampaigns = [];

      try {
        const fileData = await fs.readFile(filePath, 'utf8');
        existingCampaigns = JSON.parse(fileData);
      } catch (err) {
        console.log('📝 Создаём новый файл campaigns.json');
      }

      existingCampaigns.push(campaign);
      await fs.writeFile(filePath, JSON.stringify(existingCampaigns, null, 2), 'utf8');
      console.log('💾 Кампания сохранена в файл:', campaign.id);

    } catch (error) {
      console.error('❌ Ошибка при сохранении в файл:', error);
    }

    res.json({ success: true, campaign });

  } catch (error) {
    console.error('❌ Ошибка при создании кампании:', error);
    res.status(500).json({
      success: false,
      error: 'Ошибка сервера: ' + error.message
    });
  }
});

// ============================================
// МАРШРУТ: ПОЛУЧЕНИЕ ВСЕХ КАМПАНИЙ
// ============================================
app.get('/api/campaigns', (req, res) => {
  console.log('📋 Запрос списка кампаний');
  res.json({
    success: true,
    data: campaigns
  });
});

// ============================================
// ГЛАВНАЯ СТРАНИЦА
// ============================================
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// ============================================
// ЗАПУСК СЕРВЕРА
// ============================================
app.listen(PORT, () => {
  console.log(`✅ Сервер запущен: http://localhost:${PORT}`);
  console.log('📡 API доступен на /api/campaigns');
  console.log('🤖 AI-ассистент (имитация) доступен на /api/generate-prompt');
});
  


