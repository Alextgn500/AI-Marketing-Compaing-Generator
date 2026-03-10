// Обработка формы
document.getElementById('campaignForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    console.log('📤 Отправка формы...');

    // Показываем индикатор загрузки
    showLoading(true);

    // Собираем данные формы
    const formData = {
        productName: document.getElementById('productName').value,
        productDescription: document.getElementById('productDescription').value,
        industry: document.getElementById('industry').value,
        tone: document.getElementById('tone').value,
        targetAudience: document.getElementById('targetAudience').value,
        platforms: Array.from(document.querySelectorAll('input[name="platforms"]:checked')).map(cb => cb.value),
        budget: document.getElementById('budget').value
    };

    console.log('📦 Данные формы:', formData);

    try {
        const response = await fetch('/api/campaigns', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });

        const data = await response.json();
        console.log('✅ Ответ сервера:', data);

        showLoading(false);

        if (data.success) {
            displayCampaignResult(data.campaign);
        } else {
            showError(data.error || 'Неизвестная ошибка');
        }
    } catch (error) {
        console.error('❌ Ошибка запроса:', error);
        showLoading(false);
        showError('Ошибка соединения с сервером: ' + error.message);
    }
});

// Функция отображения результата
function displayCampaignResult(campaign) {
    let resultContainer = document.getElementById('campaignResult');

    // Создаём контейнер, если его нет
    if (!resultContainer) {
        resultContainer = document.createElement('div');
        resultContainer.id = 'campaignResult';
        resultContainer.className = 'campaign-result';

        const form = document.getElementById('campaignForm');
        form.parentNode.insertBefore(resultContainer, form.nextSibling);
    }

    // Формируем красивый HTML результата
    resultContainer.innerHTML = `
        <div class="result-card">
            <div class="result-header">
                <h2>✅ Кампания успешно создана!</h2>
                <button class="close-btn" onclick="closeCampaignResult()">✕</button>
            </div>

            <div class="campaign-info">
                <h3>📋 ${campaign.productName}</h3>
                <p class="product-description">${campaign.productDescription}</p>

                <div class="info-grid">
                    <div class="info-item">
                        <span class="info-label">🏢 Индустрия:</span>
                        <span class="info-value">${campaign.industry}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">🎭 Тон:</span>
                        <span class="info-value">${campaign.tone}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">👥 Целевая аудитория:</span>
                        <span class="info-value">${campaign.targetAudience}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">📱 Платформы:</span>
                        <span class="info-value">${campaign.platforms.join(', ')}</span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">💰 Ваш бюджет:</span>
                        <span class="info-value">${parseInt(campaign.budget).toLocaleString('ru-RU')} ₽/мес</span>
                    </div>
                </div>
            </div>

            <div class="ai-recommendations">
                <h3>🤖 Рекомендации от AI-ассистента:</h3>
                <div class="ai-content">
                    ${formatAIResponse(campaign.aiResponse)}</div>
            </div>

            <div class="action-buttons">
                <button class="btn-download" onclick="downloadReport('${campaign._id}')">
                    📥 Скачать отчёт
                </button>
                <button class="btn-new-campaign" onclick="createNewCampaign()">
                    ➕ Создать новую кампанию
                </button>
            </div>
        </div>
    `;

    // Плавная прокрутка к результату
    resultContainer.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// Функция форматирования AI-ответа (markdown → HTML)
function formatAIResponse(text) {
    if (!text) return '<p>Нет рекомендаций</p>';

    return text
        .replace(/^# (.+)$/gm, '<h4>$1</h4>')
        .replace(/^## (.+)$/gm, '<h5>$1</h5>')
        .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
        .replace(/^- (.+)$/gm, '<li>$1</li>')
        .replace(/(<li>.*?<\/li>\n?)+/gs, '<ul>$&</ul>')
        .replace(/\n\n/g, '</p><p>')
        .replace(/^(?!<[hul])(.*?)$/gm, '<p>$1</p>')
        .replace(/<p><\/p>/g, '');
}

// Функция закрытия результата
function closeCampaignResult() {
    const resultContainer = document.getElementById('campaignResult');
    if (resultContainer) {
        resultContainer.remove();
    }
}

// Функция создания новой кампании
function createNewCampaign() {
    closeCampaignResult();
    document.getElementById('campaignForm').reset();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Функция скачивания отчёта
function downloadReport(campaignId) {
    window.location.href = `/api/campaigns/${campaignId}/download`;
}

// Функция показа индикатора загрузки
function showLoading(show) {
    let loader = document.getElementById('loader');

    if (show) {
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'loader';
            loader.className = 'loader';
            loader.innerHTML = `
                <div class="spinner"></div>
                <p>Генерируем рекомендации...</p>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    } else {
        if (loader) {
            loader.style.display = 'none';
        }
    }
}

// Функция показа ошибки
function showError(message) {
    let errorContainer = document.getElementById('errorContainer');

    if (!errorContainer) {
        errorContainer = document.createElement('div');
        errorContainer.id = 'errorContainer';
        errorContainer.className = 'error-container';
        document.body.appendChild(errorContainer);
    }

    errorContainer.innerHTML = `
        <div class="error-message">
            <span class="error-icon">⚠️</span>
            <span class="error-text">${message}</span>
            <button class="error-close" onclick="closeError()">✕</button>
        </div>
    `;

    errorContainer.style.display = 'block';

    // Автоматически скрыть через 5 секунд
    setTimeout(() => {
        closeError();
    }, 5000);
}

// Функция закрытия ошибки
function closeError() {
    const errorContainer = document.getElementById('errorContainer');
    if (errorContainer) {
        errorContainer.style.display = 'none';
    }
}

// Обновление отображения бюджета при изменении слайдера
document.getElementById('budget').addEventListener('input', (e) => {
    const budgetValue = document.getElementById('budgetValue');
    if (budgetValue) {
        budgetValue.textContent = parseInt(e.target.value).toLocaleString('ru-RU') + ' ₽';
    }
});

console.log('✅ app.js загружен');
