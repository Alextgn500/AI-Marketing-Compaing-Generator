const { CohereClient } = require('cohere-ai');

// ✅ Создаём клиента Cohere
const cohere = new CohereClient({
    token: process.env.COHERE_API_KEY,
});

exports.generateCampaign = async (data) => {
    try {
        console.log('🤖 Генерация кампании через Cohere API...');
        console.log('📋 Данные:', data);

        const {
            productName,
            productDescription,
            industry,
            tone,
            targetAudience,
            budget,
            platforms
        } = data;

        // ✅ Формируем список платформ
        const platformNames = {
            yandex: 'Яндекс.Директ',
            vk: 'ВКонтакте',
            telegram: 'Telegram Ads'
        };
        const selectedPlatforms = platforms.map(p => platformNames[p]).join(', ');

        // ✅ Промпт для Cohere
        const prompt = `Ты — эксперт по контекстной рекламе. Создай рекламную кампанию со следующими параметрами:

📌 ПРОДУКТ: ${productName}
📝 ОПИСАНИЕ: ${productDescription}
🏢 ОТРАСЛЬ: ${industry}
🎯 ЦЕЛЕВАЯ АУДИТОРИЯ: ${targetAudience || 'не указана'}
💰 Бюджет: ${budget ? budget + ' ₽/месяц' : 'не указан'}
🎨 ТОН ОБЩЕНИЯ: ${tone}
📱 ПЛАТФОРМЫ: ${selectedPlatforms}

ЗАДАЧА:
Сгенерируй рекламную кампанию для платформ: ${selectedPlatforms}

Для КАЖДОЙ выбранной платформы создай:
1. Заголовок объявления (до 56 символов)
2. Текст объявления (до 81 символа)
3. Призыв к действию (CTA)
4. Ключевые слова (5-10 релевантных фраз)

ВАЖНО: Включи ТОЛЬКО те платформы, которые указаны выше.

Формат ответа — структурированный текст по платформам.`;

        console.log('📤 Отправка промпта в Cohere...');

        // ✅ Вызов API
        const response = await cohere.chat({
            model: 'command-r-plus-08-2024',
            message: prompt,
            temperature: 0.7,
            maxTokens: 2000,
        });

        console.log('✅ Ответ получен от Cohere');
        console.log('📄 Текст ответа:', response.text);

        // ✅ Возвращаем структурированный ответ
        const campaignData = {
            productName,
            productDescription,
            industry,
            tone,
            budget,
            targetAudience: targetAudience || 'Не указана',
            platforms,
            aiResponse: response.text.trim()
        };

        console.log('✅ Кампания успешно сгенерирована');
        return campaignData;

    } catch (error) {
        console.error('❌ Ошибка Cohere API:', error);
        throw new Error(`Ошибка генерации: ${error.message}`);
    }
};

