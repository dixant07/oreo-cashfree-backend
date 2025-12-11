
import axios from 'axios';
import { config } from '../config';

// Reads from your config.json automatically
const appId = config.cashfree.appId;
const appSecret = config.cashfree.appSecret;
const apiVersion = config.cashfree.apiVersion;

async function testDirect() {
    console.log('Testing Cashfree Direct API Call...');
    console.log('Using AppID:', appId);
    console.log('Using ApiVersion:', apiVersion);

    try {
        const response = await axios.post('https://sandbox.cashfree.com/pg/orders', {
            order_amount: 1,
            order_currency: 'INR',
            order_id: `TEST_DIRECT_${Date.now()}`,
            customer_details: {
                customer_id: 'test_cust_1',
                customer_phone: '9999999999'
            },
            order_meta: {
                return_url: 'https://example.com'
            }
        }, {
            headers: {
                'x-client-id': appId,
                'x-client-secret': appSecret,
                'x-api-version': apiVersion
            }
        });

        console.log('Direct API Verify Success! Credentials are valid.');
        console.log('Response:', response.data);
    } catch (error: any) {
        console.error('Direct API Verify Failed!');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.response?.data?.message || error.message);
        console.error('Full Error:', error.response?.data);
    }
}

testDirect();
