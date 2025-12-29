
const axios = require('axios');

async function runVerification() {
    const API_URL = 'http://127.0.0.1:3000'; // Using IP to avoid IPv6 issues
    const JOB_ID = 1; // Needs to be a valid Job ID. 
    const USER_ID = 1; // Needs to be a valid User ID with settings.

    console.log('--- Starting Verification ---');

    // 1. Check Health
    try {
        await axios.get(`${API_URL}/health`);
        console.log('✅ Server is healthy');
    } catch (e) {
        console.error('❌ Server check failed. Is it running?');
        return;
    }

    // 2. Get Price Suggestion
    console.log('\n--- Testing Price Suggestion ---');
    try {
        const response = await axios.get(`${API_URL}/jobs/${JOB_ID}/price-suggestion?userId=${USER_ID}`);
        console.log('✅ Price Suggestion Response:', JSON.stringify(response.data, null, 2));

        if (response.data.suggestedTotal === undefined) {
            console.error('❌ Price suggestion missing suggestedTotal');
        }
    } catch (e) {
        console.error('❌ Price Suggestion Failed:', e.response?.data || e.message);
    }

    // 3. Create Estimate
    console.log('\n--- Testing Estimate Creation ---');
    const estimateData = {
        jobId: JOB_ID,
        estimatedAmount: 0, // Should be auto-calculated
        items: [
            { name: 'Labor', price: 100, quantity: 2, discount: 0 },
            { name: 'Parts', price: 50, quantity: 1, discount: 0 }
        ],
        termsAndConditions: 'Test Terms'
    };

    try {
        const response = await axios.post(`${API_URL}/estimates`, estimateData);
        console.log('✅ Estimate Created:', JSON.stringify(response.data, null, 2));

        // Verify Calculation
        const expectedTotal = (100 * 2) + (50 * 1);
        if (response.data.estimatedAmount === expectedTotal) {
            console.log('✅ Total Calculation Correct');
        } else {
            console.warn(`⚠️ Total Mismatch. Expected ${expectedTotal}, Got ${response.data.estimatedAmount}`);
        }

    } catch (e) {
        console.error('❌ Estimate Creation Failed:', e.response?.data || e.message);
    }
}

runVerification();
