/**
 * 航空機票即時查詢回報系統 — 前端邏輯
 * 實作功能：表單處理、趨勢圖繪製、API 通訊
 */

document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('searchForm');
    const priceTable = document.getElementById('priceTable').getElementsByTagName('tbody')[0];
    const bestAmount = document.getElementById('bestAmount');
    const bestDate = document.getElementById('bestDate');
    const bestRoute = document.getElementById('bestRoute');
    const bestPriceCard = document.getElementById('bestPriceCard');
    
    let priceChart = null;

    // 設定預設日期 (明天與五天後)
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const fiveDaysLater = new Date(today);
    fiveDaysLater.setDate(fiveDaysLater.getDate() + 5);

    document.getElementById('departDate').value = tomorrow.toISOString().split('T')[0];
    document.getElementById('returnDate').value = fiveDaysLater.toISOString().split('T')[0];

    // 初始化 Chart.js
    function initChart(labels = [], data = []) {
        const ctx = document.getElementById('priceChart').getContext('2d');
        
        if (priceChart) {
            priceChart.destroy();
        }

        priceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: '機票價格 (TWD)',
                    data: data,
                    borderColor: '#00BFA5',
                    backgroundColor: 'rgba(0, 191, 165, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#006064',
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: { color: 'rgba(0, 96, 100, 0.05)' }
                    },
                    x: {
                        grid: { display: false }
                    }
                }
            }
        });
    }

    // 模擬 API 呼叫 (在實際環境中會呼叫後端 Python API)
    async function mockSearch(destination, depart, returnDate, threshold) {
        // 顯示載入狀態
        priceTable.innerHTML = '<tr><td colspan="3" style="text-align: center;">正在查詢中，請稍候...</td></tr>';
        
        // 模擬延遲
        await new Promise(resolve => setTimeout(resolve, 1500));

        // 根據輸入日期產生模擬資料
        const d = new Date(depart);
        const r = returnDate ? new Date(returnDate) : null;
        
        function formatDate(date) {
            return `${(date.getMonth() + 1).toString().padStart(2, '0')}/${date.getDate().toString().padStart(2, '0')}`;
        }

        const prices = [];
        const basePrice = 6500 + Math.floor(Math.random() * 3000);
        
        for (let i = -2; i <= 2; i++) {
            const currentD = new Date(d);
            currentD.setDate(d.getDate() + i);
            
            let dateLabel = formatDate(currentD);
            if (r) {
                const currentR = new Date(r);
                currentR.setDate(r.getDate() + i);
                dateLabel += ` - ${formatDate(currentR)}`;
            }

            prices.push({
                date: dateLabel,
                price: basePrice + (Math.sin(i) * 500) + (Math.random() * 200)
            });
        }

        const best = prices.reduce((prev, curr) => (prev.price < curr.price) ? prev : curr);

        const mockData = {
            best_price: Math.floor(best.price),
            best_label: best.date,
            route: `台北 → ${destination}`,
            prices: prices.map(p => ({ ...p, price: Math.floor(p.price) }))
        };

        return mockData;
    }

    // 更新介面
    function updateUI(data, threshold) {
        // 更新最低價卡片
        bestAmount.textContent = `TWD ${data.best_price.toLocaleString()}`;
        bestDate.textContent = data.best_label;
        bestRoute.textContent = data.route;

        if (data.best_price <= threshold) {
            bestPriceCard.classList.add('alert');
        } else {
            bestPriceCard.classList.remove('alert');
        }

        // 更新表格
        priceTable.innerHTML = '';
        data.prices.forEach(item => {
            const row = priceTable.insertRow();
            const isBest = item.price === data.best_price;
            
            row.innerHTML = `
                <td>${item.date}</td>
                <td class="price-text">TWD ${item.price.toLocaleString()}</td>
                <td>${isBest ? '<span class="lowest-badge">最低</span>' : '-'}</td>
            `;
            if (isBest) row.style.background = 'rgba(0, 191, 165, 0.05)';
        });

        // 更新趨勢圖
        const labels = data.prices.map(p => p.date.split(' - ')[0]);
        const values = data.prices.map(p => p.price);
        initChart(labels, values);
    }

    // 表單提交處理
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const destination = document.getElementById('destination').value;
        const depart = document.getElementById('departDate').value;
        const returnDate = document.getElementById('returnDate').value;
        const threshold = parseInt(document.getElementById('threshold').value);

        try {
            const result = await mockSearch(destination, depart, returnDate, threshold);
            updateUI(result, threshold);
        } catch (error) {
            console.error('查詢失敗:', error);
            priceTable.innerHTML = '<tr><td colspan="3" style="text-align: center; color: var(--color-danger);">查詢失敗，請檢查後端連線</td></tr>';
        }
    });

    // 初次載入預設圖表
    const initialLabels = [];
    for (let i = -2; i <= 2; i++) {
        const d = new Date(tomorrow);
        d.setDate(tomorrow.getDate() + i);
        initialLabels.push(`${(d.getMonth() + 1).toString().padStart(2, '0')}/${d.getDate().toString().padStart(2, '0')}`);
    }
    initChart(initialLabels, [8000, 7500, 6800, 7200, 8500]);
});
