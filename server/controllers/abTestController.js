const { generateABTestCampaigns } = require('../services/aiService');

// ======================================
// 🧪 ГЕНЕРАЦИЯ A/B ТЕСТОВ
// ======================================
async function createABTest(req, res) {
    try {
        console.log('🧪 Запрос на создание A/B теста:', req.body);

        const { productName, productDescription, targetAudience, budget } = req.body;

        // Валидация входных данных
        if (!productName || !productDescription) {
            return res.status(400).json({
                success: false,
                error: 'Необходимо указать название и описание продукта'
            });
        }

        // Устанавливаем дефолтные значения
        const audience = targetAudience || 'Широкая аудитория';
        const testBudget = budget || 'От 50 000 ₽';

        console.log('📊 Параметры теста:', {
            productName,
            targetAudience: audience,
            budget: testBudget
        });

        // Генерируем 3 варианта кампании
        const abTestResults = await generateABTestCampaigns(
            productName,
            productDescription,
            audience,
            testBudget
        );

        console.log('✅ A/B тест успешно создан!');

        // Возвращаем результат
        res.json({
            success: true,
            message: 'A/B тест успешно сгенерирован',
            data: abTestResults
        });

    } catch (error) {
        console.error('❌ Ошибка создания A/B теста:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось создать A/B тест',
            details: error.message
        });
    }
}

// ======================================
// 📊 СРАВНЕНИЕ ВАРИАНТОВ
// ======================================
function compareVariants(req, res) {
    try {
        const { variants } = req.body;

        if (!variants || !Array.isArray(variants) || variants.length < 2) {
            return res.status(400).json({
                success: false,
                error: 'Необходимо передать минимум 2 варианта для сравнения'
            });
        }

        // Анализируем метрики
        const comparison = variants.map(variant => ({
            variant: variant.variant,
            approach: variant.approach,
            expectedCTR: variant.expectedCTR,
            headlineLength: variant.headline.length,
            descriptionLength: variant.description.length,
            keywordsCount: variant.keywords.length,
            score: calculateVariantScore(variant)
        }));

        // Сортируем по score
        comparison.sort((a, b) => b.score - a.score);

        // Определяем победителя
        const winner = comparison[0];

        res.json({
            success: true,
            comparison,
            winner: {
                variant: winner.variant,
                approach: winner.approach,
                score: winner.score,
                recommendation: `Вариант ${winner.variant} показывает наилучший потенциал с оценкой ${winner.score.toFixed(2)}`
            }
        });

    } catch (error) {
        console.error('❌ Ошибка сравнения вариантов:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось сравнить варианты',
            details: error.message
        });
    }
}

// ======================================
// 🎯 РАСЧЕТ ОЦЕНКИ ВАРИАНТА
// ======================================
function calculateVariantScore(variant) {
    let score = 0;

    // 1. Ожидаемый CTR (вес 40%)
    score += (variant.expectedCTR || 0) * 10;

    // 2. Оптимальная длина заголовка (вес 20%)
    const headlineLength = variant.headline.length;
    if (headlineLength >= 20 && headlineLength <= 30) {
        score += 20;
    } else if (headlineLength >= 15 && headlineLength < 20) {
        score += 15;
    } else {
        score += 10;
    }

    // 3. Оптимальная длина описания (вес 20%)
    const descLength = variant.description.length;
    if (descLength >= 70 && descLength <= 90) {
        score += 20;
    } else if (descLength >= 50 && descLength < 70) {
        score += 15;
    } else {
        score += 10;
    }

    // 4. Количество ключевых слов (вес 10%)
    const keywordsCount = variant.keywords?.length || 0;
    if (keywordsCount >= 5 && keywordsCount <= 7) {
        score += 10;
    } else if (keywordsCount >= 3) {
        score += 5;
    }
    // 5. Наличие сильного CTA (вес 10%)
    const strongCTAs = ['купить', 'заказать', 'получить', 'попробовать', 'узнать'];
    const hasCTA = strongCTAs.some(cta =>
        variant.cta?.toLowerCase().includes(cta)
    );
    if (hasCTA) {
        score += 10;
    }

    return score;
}

// ======================================
// 📈 РЕКОМЕНДАЦИИ ПО ОПТИМИЗАЦИИ
// ======================================
function getOptimizationTips(req, res) {
    try {
        const { variant } = req.body;

        if (!variant) {
            return res.status(400).json({
                success: false,
                error: 'Необходимо передать вариант для анализа'
            });
        }

        const tips = [];

        // Проверка длины заголовка
        if (variant.headline.length > 30) {
            tips.push({
                type: 'warning',
                field: 'headline',
                message: `Заголовок слишком длинный (${variant.headline.length} символов). Сократите до 30.`,
                priority: 'high'
            });
        }

        // Проверка длины описания
        if (variant.description.length > 90) {
            tips.push({
                type: 'warning',
                field: 'description',
                message: `Описание слишком длинное (${variant.description.length} символов). Сократите до 90.`,
                priority: 'high'
            });
        }

        // Проверка CTA
        if (!variant.cta || variant.cta.length < 3) {
            tips.push({
                type: 'error',
                field: 'cta',
                message: 'Призыв к действию слишком короткий или отсутствует',
                priority: 'critical'
            });
        }

        // Проверка ключевых слов
        if (!variant.keywords || variant.keywords.length < 3) {
            tips.push({
                type: 'warning',
                field: 'keywords',
                message: 'Добавьте больше ключевых слов (минимум 5-7)',
                priority: 'medium'
            });
        }

        // Общие рекомендации
        const generalTips = [
            'Тестируйте минимум 7 дней для статистической значимости',
            'Следите за CTR и конверсией, а не только за кликами',
            'Проверьте отображение на мобильных устройствах',
            'Используйте UTM-метки для точного отслеживания'
        ];

        res.json({
            success: true,
            variant: variant.variant,
            approach: variant.approach,
            issues: tips,
            issuesCount: tips.length,
            generalRecommendations: generalTips,
            overallStatus: tips.length === 0 ? 'excellent' : tips.length <= 2 ? 'good' : 'needs_improvement'
        });

    } catch (error) {
        console.error('❌ Ошибка получения рекомендаций:', error);
        res.status(500).json({
            success: false,
            error: 'Не удалось получить рекомендации',
            details: error.message
        });
    }
}

module.exports = {
    createABTest,
    compareVariants,
    getOptimizationTips
};
