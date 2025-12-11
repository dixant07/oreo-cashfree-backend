import { Request, Response } from 'express';
import { cashfree } from '../services/cashfree.service';
import { config } from '../config';
import { getTier } from '../subscription.config';

export class PaymentController {

    static async createOrder(req: Request, res: Response) {
        try {
            const { orderId, orderAmount, customerId, customerPhone, customerName, customerEmail, returnUrl, subscriptionType } = req.body;

            // Validate required fields
            if (!orderId || !orderAmount || !customerId || !customerPhone) {
                res.status(400).json({
                    error: 'Missing required fields',
                    required: ['orderId', 'orderAmount', 'customerId', 'customerPhone']
                });
                return;
            }

            // Validate phone number format (10 digits for India)
            const phoneRegex = /^[6-9]\d{9}$/;
            if (!phoneRegex.test(customerPhone)) {
                res.status(400).json({
                    error: 'Invalid phone number. Must be 10 digits starting with 6-9'
                });
                return;
            }

            // Validate email if provided
            if (customerEmail) {
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(customerEmail)) {
                    res.status(400).json({
                        error: 'Invalid email format'
                    });
                    return;
                }
            }

            // Validate subscription type and amount if provided
            if (subscriptionType) {
                const tier = getTier(subscriptionType);
                if (!tier) {
                    res.status(400).json({
                        error: 'Invalid subscription type',
                        allowedTypes: ['GOLD', 'DIAMOND']
                    });
                    return;
                }

                if (parseFloat(orderAmount) !== tier.price) {
                    res.status(400).json({
                        error: 'Order amount does not match subscription price',
                        expected: tier.price,
                        received: parseFloat(orderAmount)
                    });
                    return;
                }
            }

            const request = {
                order_amount: parseFloat(orderAmount),
                order_currency: 'INR',
                order_id: orderId,
                customer_details: {
                    customer_id: customerId,
                    customer_phone: customerPhone,
                    customer_name: customerName || 'Customer',
                    customer_email: customerEmail || `${customerId}@example.com`
                },
                order_tags: {
                    subscriptionType: subscriptionType || 'DEFAULT'
                },
                order_meta: {
                    // Cashfree requires HTTPS URLs. For local development, use a placeholder or client should provide returnUrl
                    return_url: returnUrl || (
                        req.protocol === 'https'
                            ? `${req.protocol}://${req.get('host')}/payment-return?order_id=${orderId}`
                            : `https://www.cashfree.com/devstudio/preview/pg/web/checkout?order_id=${orderId}` // Cashfree's test return URL
                    )
                }
            };

            console.log('Creating Cashfree order with request:', JSON.stringify(request, null, 2));

            // Pass API version as first parameter
            const response = await cashfree.PGCreateOrder(request);

            console.log('Cashfree order created successfully:', {
                order_id: response.data.order_id,
                payment_session_id: response.data.payment_session_id ? 'present' : 'missing'
            });

            res.json(response.data);
        } catch (error: any) {
            console.error('Error creating order:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
                headers: error.response?.headers
            });

            res.status(error.response?.status || 500).json({
                error: error.response?.data?.message || error.message || 'Internal Server Error',
                details: error.response?.data
            });
        }
    }


    static async createRefund(req: Request, res: Response) {
        try {
            const { orderId, refundId, amount, note } = req.body;

            const request = {
                refund_amount: amount,
                refund_id: refundId,
                refund_note: note
            };

            const response = await cashfree.PGOrderCreateRefund(orderId, request);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error creating refund:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }

    static async getSettlements(req: Request, res: Response) {
        try {
            const { orderId } = req.params;

            const response = await cashfree.PGSplitOrderRecon(orderId);
            res.json(response.data);
        } catch (error: any) {
            console.error('Error fetching settlements:', error.response?.data || error.message);
            res.status(500).json({ error: error.response?.data?.message || 'Internal Server Error' });
        }
    }

    static async getOrderStatus(req: Request, res: Response) {
        try {
            const { orderId } = req.params;

            if (!orderId) {
                res.status(400).json({ error: 'Order ID is required' });
                return;
            }

            console.log('Fetching status for order:', orderId);
            const response = await cashfree.PGFetchOrder(orderId);

            console.log('Order status fetched successfully:', {
                order_id: response.data.order_id,
                status: response.data.order_status
            });

            res.json(response.data);
        } catch (error: any) {
            console.error('Error fetching order status:', error.response?.data || error.message);
            res.status(error.response?.status || 500).json({
                error: error.response?.data?.message || 'Internal Server Error',
                details: error.response?.data
            });
        }
    }
}
