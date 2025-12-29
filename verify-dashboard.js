
const axios = require('axios');

async function runVerification() {
    const API_URL = 'http://127.0.0.1:3000';
    const USER_ID = 1;

    console.log('--- Starting Dashboard Verification ---');

    const startDate = '2024-01-01T00:00:00Z';
    const endDate = '2025-12-31T23:59:59Z';

    try {
        const response = await axios.get(`${API_URL}/reports/dashboard`, {
            params: { userId: USER_ID, startDate, endDate }
        });

        console.log('✅ Dashboard Metrics:', JSON.stringify(response.data, null, 2));

        // Basic sanity checks
        const { profit, totalSales, partsCost, techCut, sourceCut } = response.data;
        const calculatedProfit = totalSales - partsCost - techCut - sourceCut;

        // Floating point tolerance
        if (Math.abs(profit - calculatedProfit) < 0.1) {
            console.log('✅ Profit Calculation Consistent (Sales - Costs - Cuts)');
        } else {
            console.error(`❌ Profit Mismatch! Metric: ${profit}, Calc: ${calculatedProfit}`);
        }

    } catch (e) {
        console.error('❌ Dashboard Request Failed:', e.response?.data || e.message);
    }
}

runVerification();
