
import axios from 'axios';
import crypto from 'crypto';
import { config } from '../config';

async function testWebhook() {
    console.log('Testing Webhook Endpoint...');

    // 1. Prepare Payload
    const payload = {
        data: {
            order: {
                order_id: `ORDER_TEST_${Date.now()}`,
                order_amount: 1.00,
                order_currency: "INR",
                order_tags: {
                    subscriptionType: "premium_monthly"
                },
                customer_details: {
                    customer_id: "test_customer_123",
                    customer_name: "Test User",
                    customer_email: "test@example.com",
                    customer_phone: "9999999999"
                }
            },
            payment: {
                cf_payment_id: `PAY_${Date.now()}`,
                payment_status: "SUCCESS",
                payment_amount: 1.00,
                payment_currency: "INR",
                payment_message: "Transaction Successful",
                payment_time: new Date().toISOString()
            },
            customer_details: {
                customer_id: "test_customer_123",
                customer_name: "Test User",
                customer_email: "test@example.com",
                customer_phone: "9999999999"
            }
        },
        event_time: new Date().toISOString(),
        type: "PAYMENT_SUCCESS_WEBHOOK"
    };

    // 2. Stringify Payload (Crucial for Raw Body matching)
    const rawBody = JSON.stringify(payload);

    // 3. Generate Timestamp
    const timestamp = Math.floor(Date.now() / 1000).toString();

    // 4. Generate Signature
    // Signature = Base64( HMAC-SHA256( timestamp + rawBody, secret_key ) )
    // Cashfree v3 format might be different. 
    // Checking `cashfree-pg` SDK source or behavior: mostly it is timestamp + body.
    // Let's rely on standard pattern.

    const secretKey = config.cashfree.appSecret;
    if (!secretKey) {
        console.error('Error: CASHFREE_APP_SECRET is not set in config.');
        process.exit(1);
    }

    const dataToSign = timestamp + rawBody;
    const signature = crypto.createHmac('sha256', secretKey)
        .update(dataToSign)
        .digest('base64');

    console.log('Generated Signature:', signature);
    console.log('Timestamp:', timestamp);

    try {
        const response = await axios.post(
            'http://localhost:8080/api/payments/webhook',
            rawBody,
            {
                headers: {
                    'Content-Type': 'application/json',
                    'x-webhook-signature': signature,
                    'x-webhook-timestamp': timestamp,
                    'x-webhook-event-type': 'PAYMENT_SUCCESS_WEBHOOK' // Sometimes used, good to have
                }
            }
        );

        console.log('Webhook Test Response:', response.status, response.data);
    } catch (error: any) {
        console.error('Webhook Test Failed:', {
            status: error.response?.status,
            message: error.response?.data || error.message,
            headers: error.response?.headers
        });
    }
}

testWebhook();
