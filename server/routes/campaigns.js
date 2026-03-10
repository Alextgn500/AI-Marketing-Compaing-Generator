const fs = require('fs');
const path = require('path');
const express = require('express');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '../data/campaigns.json');

// Создать папку data, если нет
if (!fs.existsSync(path.dirname(DATA_FILE))) {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
}

// Загрузить кампании из файла
function loadCampaigns() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return [];
        }
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error('Ошибка загрузки campaigns.json:', error);
        return [];
    }
}

// Сохранить кампании в файл
function saveCampaigns(campaigns) {
    try {
        fs.writeFileSync(DATA_FILE, JSON.stringify(campaigns, null, 2), 'utf8');
    } catch (error) {
        console.error('Ошибка сохранения campaigns.json:', error);
        throw error;
    }
}

// GET /api/campaigns — получить все кампании
router.get('/', (req, res) => {
    try {
        const campaigns = loadCampaigns();
        res.json({ success: true, data: campaigns });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// POST /api/campaigns — создать новую кампанию
router.post('/', (req, res) => {
    try {
        const { name, budget, targetAudience, platforms } = req.body;

        // Валидация
        if (!name || !budget || !targetAudience || !platforms) {
            return res.status(400).json({
                success: false,
                error: 'Заполните все поля'
            });
        }

        if (!Array.isArray(platforms) || platforms.length === 0) {
            return res.status(400).json({
                success: false,
                error: 'Выберите хотя бы одну платформу'
            });
        }

        const campaigns = loadCampaigns();

        const campaign = {
            id: Date.now(),
            name,
            budget: parseInt(budget),
            targetAudience,
            platforms,
            createdAt: new Date().toISOString()
        };

        campaigns.push(campaign);
        saveCampaigns(campaigns);

        res.status(201).json({ success: true, data: campaign });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// DELETE /api/campaigns/:id — удалить кампанию
router.delete('/:id', (req, res) => {
    try {
        const campaigns = loadCampaigns();
        const id = parseInt(req.params.id);
        const filtered = campaigns.filter(c => c.id !== id);

        if (filtered.length === campaigns.length) {
            return res.status(404).json({
                success: false,
                error: 'Кампания не найдена'
            });
        }

        saveCampaigns(filtered);
        res.json({ success: true, message: 'Кампания удалена' });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
