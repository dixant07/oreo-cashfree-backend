
import axios from 'axios';

async function testOrderStatus() {
    const orderId = 'ORDER_S4x3oURK_1765468025529'; // Use the order ID from the user's error message
    console.log(`Testing Order Status API for ${orderId}...`);

    try {
        const response = await axios.get(`http://localhost:8080/api/payments/order/${orderId}/status`);
        console.log('Order Status:', response.data);
    } catch (error: any) {
        console.error('Error fetching order status:', {
            status: error.response?.status,
            message: error.response?.data?.message || error.message,
            error: error.response?.data
        });
    }
}

testOrderStatus();
