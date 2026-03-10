const { CohereClient } = require('cohere-ai');

// Инициализация Cohere
const COHERE_API_KEY = process.env.COHERE_API_KEY;
let cohereClient = null;
let cohereInitialized = false;

if (COHERE_API_KEY && COHERE_API_KEY !== 'your_cohere_api_key_here') {
    try {
        cohereClient = new CohereClient({
            token: COHERE_API_KEY,
        });
        cohereInitialized = true;
        console.log('✅ Cohere AI инициализирован');
    } catch (error) {
        console.error('❌ Ошибка инициализации Cohere:', error.message);
        cohereInitialized = false;
    }
} else {
    console.log('⚠️ Cohere API ключ не найден, используется MOCK-генератор');
}

// ============================================
// 🎯 ГЛАВНАЯ ФУНКЦИЯ ГЕНЕРАЦИИ
// ============================================
async function generateCampaign(productData) {
    console.log('🎯 Генерируем кампанию для:', productData.name);

    // Если есть Cohere — используем его с умным промптом
    if (cohereInitialized && cohereClient) {
        try {
            console.log('🤖 Используем Cohere AI с умным промптом');
            return await generateWithCohere(productData);
        } catch (error) {
            console.error('❌ Ошибка Cohere, переключаемся на MOCK:', error.message);
            return generateWithMock(productData);
        }
    }

    // Иначе — полностью MOCK
    console.log('🎨 Используем полный MOCK-генератор');
    return generateWithMock(productData);
}

// ============================================
// 🤖 ГЕНЕРАЦИЯ ЧЕРЕЗ COHERE AI
// ============================================
async function generateWithCohere(data) {
    // 1️⃣ MOCK АНАЛИЗИРУЕТ ДАННЫЕ
    const analysis = analyzeCampaignData(data);

    // 2️⃣ MOCK СТРОИТ УМНЫЙ ПРОМПТ
    const prompt = buildSmartPrompt(data, analysis);
    console.log('📝 Отправляем промпт в Cohere:', prompt.substring(0, 200) + '...');

    // 3️⃣ COHERE ГЕНЕРИРУЕТ КОНТЕНТ
    const response = await cohereClient.generate({
        model: 'command-r-plus-08-2024',
        prompt: prompt,
        maxTokens: 1500,
        temperature: 0.8,
        stopSequences: ['---END---']
    });

    const generatedText = response.generations[0].text.trim();
    console.log('✅ Получен ответ от Cohere');

    // 4️⃣ ПАРСИМ ОТВЕТ
    return parseCohereCampaign(generatedText, data, analysis);
}


// ============================================
// 🧠 MOCK АНАЛИЗИРУЕТ ДАННЫЕ (ПРОМПТ-ИНЖЕНЕР)
// ============================================
function analyzeCampaignData(data) {
    console.log('🧠 MOCK анализирует данные продукта...');

    const analysis = {
        // Определяем ключевые характеристики
        budgetLevel: categorizeBudget(data.budget),
        audienceType: categorizeAudience(data.targetAudience),
        industryKeywords: getIndustryKeywords(data.industry),
        toneStyle: getToneStyle(data.tone),
        emotionalTriggers: getEmotionalTriggers(data.tone, data.industry),

        // Извлекаем ключевые слова из описания
        productKeywords: extractKeywordsFromDescription(data.description),

        // Определяем стратегию
        marketingStrategy: determineStrategy(data),

        // Рекомендуемые платформы
        recommendedPlatforms: ['yandex', 'vk', 'telegram']
    };

    console.log('✅ Анализ завершён:', {
        budgetLevel: analysis.budgetLevel,
        audienceType: analysis.audienceType,
        strategy: analysis.marketingStrategy
    });

    return analysis;
}

// ============================================
// 📝 MOCK СТРОИТ УМНЫЙ ПРОМПТ
// ============================================
function buildSmartPrompt(data, analysis) {
    console.log('📝 MOCK строит промпт для Cohere...');

    return `Ты — эксперт по маркетингу и рекламным кампаниям с 15-летним опытом.

КОНТЕКСТ ЗАДАЧИ:
Нужно создать эффективную рекламную кампанию для продукта в индустрии "${data.industry}".

ИНФОРМАЦИЯ О ПРОДУКТЕ:
• Название: ${data.name}
• Описание: ${data.description}
• Целевая аудитория: ${data.targetAudience} (${analysis.audienceType})
• Бюджет: ${data.budget} руб. (${analysis.budgetLevel})
• Тон коммуникации: ${analysis.toneStyle}

АНАЛИЗ И СТРАТЕГИЯ:
• Ключевые слова индустрии: ${analysis.industryKeywords.join(', ')}
• Ключевые слова продукта: ${analysis.productKeywords.join(', ')}
• Эмоциональные триггеры: ${analysis.emotionalTriggers.join(', ')}
• Маркетинговая стратегия: ${analysis.marketingStrategy}

ТРЕБОВАНИЯ К КАМПАНИИ:
1. Заголовок должен быть цепляющим и отражать главную выгоду
2. Описание должно использовать эмоциональные триггеры: ${analysis.emotionalTriggers.join(', ')}
3. CTA должен быть конкретным и мотивирующим
4. Ключевые слова должны включать: ${analysis.productKeywords.concat(analysis.industryKeywords).slice(0, 8).join(', ')}

СОЗДАЙ РЕКЛАМНУЮ КАМПАНИЮ В СЛЕДУЮЩЕМ ФОРМАТЕ:

ЗАГОЛОВОК:
[Напиши один мощный заголовок, максимум 60 символов]

ОПИСАНИЕ:
[Напиши описание кампании, 2-3 предложения, используй эмоциональные триггеры]

ПРИЗЫВ К ДЕЙСТВИЮ:
[Напиши конкретный CTA]

КЛЮЧЕВЫЕ СЛОВА:
[Напиши 10 ключевых слов через запятую]

ЯНДЕКС.ДИРЕКТ:
Заголовок 1: [заголовок до 56 символов]
Заголовок 2: [заголовок до 56 символов]
Заголовок 3: [заголовок до 56 символов]
Текст 1: [текст до 81 символа]
Текст 2: [текст до 81 символа]

ВКОНТАКТЕ:
[Напиши пост для ВКонтакте с эмодзи и хештегами, 3-5 предложений]

TELEGRAM:
[Напиши пост для Telegram с HTML-разметкой (<b>, <i>), структурированный]

---END---`;
}

// ============================================
// 🔍 ПАРСИНГ ОТВЕТА ОТ COHERE
// ============================================
function parseCohereCampaign(text, data, analysis) {
    console.log('🔍 Парсим ответ от Cohere...');

    const sections = {
        title: extractBetween(text, 'ЗАГОЛОВОК:', 'ОПИСАНИЕ:'),
        description: extractBetween(text, 'ОПИСАНИЕ:', 'ПРИЗЫВ'),
        cta: extractBetween(text, 'ПРИЗЫВ К ДЕЙСТВИЮ:', 'КЛЮЧЕВЫЕ'),
        keywords: extractBetween(text, 'КЛЮЧЕВЫЕ СЛОВА:', 'ЯНДЕКС'),
    };

    // Парсим ключевые слова
    const keywords = sections.keywords
        ? sections.keywords.split(',').map(k => k.trim()).filter(k => k)
        : analysis.productKeywords.concat(analysis.industryKeywords).slice(0, 10);

    // Парсим Яндекс.Директ
    const yandexSection = extractBetween(text, 'ЯНДЕКС.ДИРЕКТ:', 'ВКОНТАКТЕ:');
    const yandex = parseYandexSection(yandexSection, data);

    // Парсим ВКонтакте
    const vkSection = extractBetween(text, 'ВКОНТАКТЕ:', 'TELEGRAM:');
    const vkPost = vkSection ? vkSection.trim() : generateVKFallback(data, analysis);

    // Парсим Telegram
    const telegramSection = extractBetween(text, 'TELEGRAM:', '---END---');
    const telegramPost = telegramSection ? telegramSection.trim() : generateTelegramFallback(data, analysis);

    return {
        title: sections.title?.trim() || `${data.name} — ${analysis.toneStyle}`,
        description: sections.description?.trim() || data.description,
        cta: sections.cta?.trim() || 'Узнать больше',
        keywords: keywords,
        platforms: {
            yandex: yandex,
            vk: { post: vkPost },
            telegram: { post: telegramPost }
        },
        tone: data.tone,
        analysis: analysis // Сохраняем анализ для отладки
    };
}

// ============================================
// 🛠 ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ АНАЛИЗА
// ============================================

function categorizeBudget(budget) {
    const amount = parseInt(budget);
    if (amount < 30000) return 'Малый бюджет (тестовая кампания)';
    if (amount < 100000) return 'Средний бюджет (локальная кампания)';
    if (amount < 500000) return 'Большой бюджет (региональная кампания)';
    return 'Крупный бюджет (федеральная кампания)';
}

function categorizeAudience(audience) {
    const lower = audience.toLowerCase();
    if (lower.includes('b2b') || lower.includes('бизнес')) return 'B2B сегмент';
    if (lower.includes('молод') || lower.includes('студент')) return 'Молодёжная аудитория';
    if (lower.includes('премиум') || lower.includes('vip')) return 'Премиум сегмент';
    return 'B2C массовая аудитория';
}

function getIndustryKeywords(industry) {
    const keywords = {
        'технологии': ['инновации', 'цифровизация', 'автоматизация', 'IT-решения', 'технологии будущего'],
        'образование': ['обучение', 'развитие', 'карьера', 'знания', 'профессионализм'],
        'здоровье': ['здоровье', 'wellness', 'профилактика', 'качество жизни', 'забота'],
        'финансы': ['инвестиции', 'прибыль', 'финансовая свобода', 'капитал', 'выгода'],
        'розничная торговля': ['покупка', 'скидки', 'акции', 'выгода', 'качество'],
        'услуги': ['сервис', 'качество', 'профессионализм', 'надёжность', 'опыт']
    };
    return keywords[industry.toLowerCase()] || ['качество', 'надёжность', 'эффективность'];
}

function getToneStyle(tone) {
    const styles = {
        professional: 'Профессиональный, деловой, экспертный стиль',
        friendly: 'Дружелюбный, неформальный, тёплый стиль',
        energetic: 'Энергичный, динамичный, мотивирующий стиль',
        luxury: 'Премиальный, элитный, изысканный стиль'
    };
    return styles[tone] || styles.professional;
}

function getEmotionalTriggers(tone, industry) {
    const triggers = {
        professional: ['эффективность', 'результат', 'экспертность', 'надёжность'],
        friendly: ['комфорт', 'удобство', 'простота', 'доступность'],
        energetic: ['скорость', 'энергия', 'прорыв', 'успех'],
        luxury: ['эксклюзивность', 'престиж', 'статус', 'совершенство']
    };
    return triggers[tone] || triggers.professional;
}

function extractKeywordsFromDescription(description) {
    const words = description
        .toLowerCase()
        .replace(/[^\wа-яё\s]/gi, '')
        .split(/\s+/)
        .filter(word => word.length > 4 && !isStopWord(word));

    return [...new Set(words)].slice(0, 5);
}

function isStopWord(word) {
    const stopWords = ['который', 'является', 'помогает', 'позволяет', 'обеспечивает'];
    return stopWords.includes(word);
}

function determineStrategy(data) {
    const budget = parseInt(data.budget);
    const audience = data.targetAudience.toLowerCase();

    if (budget > 100000 && audience.includes('бизнес')) {
        return 'Комплексная B2B-стратегия с акцентом на экспертность';
    }
    if (budget < 50000) {
        return 'Таргетированная кампания с точечным охватом';
    }
    if (data.tone === 'luxury') {
        return 'Премиум-позиционирование с эксклюзивным предложением';
    }
    return 'Массовая кампания с широким охватом целевой аудитории';
}
// ============================================
// 🛠 ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ДЛЯ ПАРСИНГА
// ============================================

function extractBetween(text, startMarker, endMarker) {
    const startIdx = text.indexOf(startMarker);
    if (startIdx === -1) return null;

    const contentStart = startIdx + startMarker.length;
    const endIdx = endMarker ? text.indexOf(endMarker, contentStart) : text.length;

    if (endIdx === -1) return text.substring(contentStart).trim();

    return text.substring(contentStart, endIdx).trim();
}

function parseYandexSection(section, data) {
    if (!section) return generateYandexFallback(data);

    const headlines = [];
    const texts = [];

    const lines = section.split('\n').filter(l => l.trim());

    lines.forEach(line => {
        if (line.includes('Заголовок')) {
            const headline = line.split(':')[1]?.trim();
            if (headline) headlines.push(headline);
        }
        if (line.includes('Текст')) {
            const text = line.split(':')[1]?.trim();
            if (text) texts.push(text);
        }
    });

    return {
        headlines: headlines.length > 0 ? headlines : [
            `${data.name} для ${data.targetAudience}`,
            `${data.name} — Эффективное решение`,
            `Качественный ${data.name}`
        ],
        texts: texts.length > 0 ? texts : [
            `${data.description.substring(0, 70)}... Узнать больше!`,
            `Для ${data.targetAudience}. Проверенное качество!`
        ]
    };
}

// ============================================
// 🎨 FALLBACK-ФУНКЦИИ (если Cohere не вернул данные)
// ============================================

function generateYandexFallback(data) {
    return {
        headlines: [
            `${data.name} для ${data.targetAudience}`,
            `${data.name} — Эффективное решение`,
            `Качественный ${data.name} от профессионалов`
        ],
        texts: [
            `${data.description.substring(0, 70)}... Узнать больше!`,
            `Для ${data.targetAudience}. Проверенное качество и надёжность!`
        ]
    };
}

function generateVKFallback(data, analysis) {
    const emoji = getToneEmoji(data.tone);
    const keywords = analysis.industryKeywords.slice(0, 3).join(', ');

    return `${emoji} ${data.name}

${data.description}

✅ Для ${data.targetAudience}
✅ ${keywords}
✅ Проверенное качество

${generateCTAByTone(data.tone)}

#${data.industry.replace(/\s+/g, '')} #${data.name.replace(/\s+/g, '')}`;
}

function generateTelegramFallback(data, analysis) {
    const emoji = getToneEmoji(data.tone);

    return `${emoji} <b>${data.name}</b>

${data.description}

<b>Кому подойдёт:</b> ${data.targetAudience}

<b>Преимущества:</b>
• ${analysis.emotionalTriggers[0]}
• ${analysis.emotionalTriggers[1]}
• ${analysis.emotionalTriggers[2]}

<i>${generateCTAByTone(data.tone)}</i>`;
}

function getToneEmoji(tone) {
    const emojis = {
        professional: '💼',
        friendly: '😊',
        energetic: '🚀',
        luxury: '👑'
    };
    return emojis[tone] || '✨';
}

function generateCTAByTone(tone) {
    const ctas = {
        professional: 'Запросить коммерческое предложение',
        friendly: 'Попробовать сейчас! 😊',
        energetic: '🚀 Заказать прямо сейчас!',
        luxury: 'Записаться на персональную презентацию'
    };
    return ctas[tone] || 'Узнать больше';
}

// ============================================
// 🎨 ПОЛНЫЙ MOCK-ГЕНЕРАТОР (когда нет Cohere)
// ============================================

function generateWithMock(data) {
    console.log('🎨 MOCK: Полная генерация кампании');

    const analysis = analyzeCampaignData(data);

    return {
        title: generateTitleMock(data, analysis),
        description: generateDescriptionMock(data, analysis),
        cta: generateCTAByTone(data.tone),
        keywords: analysis.productKeywords.concat(analysis.industryKeywords).slice(0, 10),
        platforms: {
            yandex: generateYandexFallback(data),
            vk: { post: generateVKFallback(data, analysis) },
            telegram: { post: generateTelegramFallback(data, analysis) }
        },
        tone: data.tone,
        analysis: analysis
    };
}
function generateTitleMock(data, analysis) {
    const templates = {
        professional: [
            `${data.name} — Профессиональное решение для ${data.industry}`,
            `Эффективный ${data.name} для вашего бизнеса`,
            `${data.name}: ${analysis.emotionalTriggers[0]} и ${analysis.emotionalTriggers[1]}`
        ],
        friendly: [
            `${data.name} — Ваш новый помощник! 😊`,
            `Познакомьтесь с ${data.name} — это просто!`,
            `${data.name} делает жизнь проще ✨`
        ],
        energetic: [
            `🚀 ${data.name} — Революция в ${data.industry}!`,
            `⚡️ ${data.name} — Мощь и скорость!`,
            `🔥 ${data.name} — Взрывной результат!`
        ],
        luxury: [
            `${data.name} — Премиум класс для избранных`,
            `Эксклюзивный ${data.name} — Роскошь в деталях`,
            `👑 ${data.name} — Для тех, кто ценит лучшее`
        ]
    };

    const toneTemplates = templates[data.tone] || templates.professional;
    return randomChoice(toneTemplates);
}

function generateDescriptionMock(data, analysis) {
    const audience = data.targetAudience.toLowerCase();
    const trigger1 = analysis.emotionalTriggers[0];
    const trigger2 = analysis.emotionalTriggers[1];

    const templates = {
        professional: [
            `${data.description} Оптимальное решение для ${audience}, которое обеспечивает ${trigger1} и ${trigger2}.`,
            `Представляем ${data.name} — инновационный продукт для ${audience}. Проверенная ${trigger1}.`
        ],
        friendly: [
            `${data.description} Идеально подходит для ${audience}! ${trigger1} и ${trigger2} гарантированы! 😊`,
            `Мы создали ${data.name} специально для ${audience}. Присоединяйтесь к тем, кто ценит ${trigger1}! ✨`
        ],
        energetic: [
            `🔥 ${data.description} Для ${audience}, которые выбирают ${trigger1} и ${trigger2}!`,
            `⚡️ ${data.name} — это ${trigger1}! Для активных ${audience}!`
        ],
        luxury: [
            `${data.description} Эксклюзивное предложение для взыскательных ${audience}. ${trigger1} и ${trigger2}.`,
            `${data.name} — воплощение ${trigger1}. Для ${audience}, ценящих ${trigger2}.`
        ]
    };

    const toneTemplates = templates[data.tone] || templates.professional;
    return randomChoice(toneTemplates);
}

function randomChoice(array) {
    return array[Math.floor(Math.random() * array.length)];
}

// ============================================
// 📤 ЭКСПОРТ
// ============================================

module.exports = {
    generateCampaign
};


