const fs = require('fs').promises;
const path = require('path');
const { generateCampaign } = require('../services/cohereService');

const DATA_FILE = path.join(__dirname, '../data/campaigns.json');

// Загрузка кампаний из JSON
async function loadCampaigns() {
    try {
        const data = await fs.readFile(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
}

// Сохранение кампаний в JSON
async function saveCampaigns(campaigns) {
    await fs.writeFile(DATA_FILE, JSON.stringify(campaigns, null, 2), 'utf8');
}

// Создание новой кампании
async function createCampaign(req, res) {
    try {
        const { productName, productDescription, industry, tone, targetAudience, platforms } = req.body;

        console.log('📥 Получены данные кампании:', {
            productName,
            productDescription,
            industry,
            tone,
            targetAudience,
            platforms
        });

        // Валидация
        if (!productName || !productDescription || !industry || !tone || !platforms || platforms.length === 0) {
            return res.json({
                success: false,
                error: 'Заполните все обязательные поля'
            });
        }

        // Генерируем кампанию через Cohere
        const campaignData = await generateCampaign({
            productName,
            productDescription,
            industry,
            tone,
            targetAudience,
            platforms
        });

        console.log('✅ Получен ответ от Cohere');

        // Загружаем существующие кампании
        const campaigns = await loadCampaigns();

        // Создаём новую кампанию
        const newCampaign = {
            id: Date.now(),
            ...campaignData,
            createdAt: new Date().toISOString()
        };

        campaigns.push(newCampaign);

        // Сохраняем в JSON
        await saveCampaigns(campaigns);

        console.log('✅ Кампания сохранена с ID:', newCampaign.id);

        res.json({
            success: true,
            data: newCampaign
        });

    } catch (error) {
        console.error('❌ Ошибка создания кампании:', error);
        res.json({
            success: false,
            error: error.message
        });
    }
}

// Получение всех кампаний
async function getCampaigns(req, res) {
    try {
        const campaigns = await loadCampaigns();
        res.json({
            success: true,
            data: campaigns
        });
    } catch (error) {
        console.error('❌ Ошибка загрузки кампаний:', error);
        res.json({
            success: false,
            error: error.message
        });
    }
}

// Получение одной кампании
async function getCampaign(req, res) {
    try {
        const campaigns = await loadCampaigns();
        const campaign = campaigns.find(c => c.id === parseInt(req.params.id));

        if (!campaign) {
            return res.json({
                success: false,
                error: 'Кампания не найдена'
            });
        }

        res.json({
            success: true,
            data: campaign
        });
    } catch (error) {
        console.error('❌ Ошибка загрузки кампании:', error);
        res.json({
            success: false,
            error: error.message
        });
    }
}

// Удаление кампании
async function deleteCampaign(req, res) {
    try {
        const campaigns = await loadCampaigns();
        const filteredCampaigns = campaigns.filter(c => c.id !== parseInt(req.params.id));

        if (campaigns.length === filteredCampaigns.length) {
            return res.json({
                success: false,
                error: 'Кампания не найдена'
            });
        }

        await saveCampaigns(filteredCampaigns);

        res.json({
            success: true,
            message: 'Кампания удалена'
        });
    } catch (error) {
        console.error('❌ Ошибка удаления кампании:', error);
        res.json({
            success: false,
            error: error.message
        });
    }
}

module.exports = {
    createCampaign,
    getCampaigns,
    getCampaign,
    deleteCampaign
};







