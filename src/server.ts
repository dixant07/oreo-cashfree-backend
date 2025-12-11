import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { config } from './config';
import paymentRoutes from './routes/payment.routes';
import payoutRoutes from './routes/payout.routes';
import verificationRoutes from './routes/verification.routes';
import configRoutes from './routes/config.routes';
import { WebhookController } from './controllers/webhook.controller';
import { updatePaymentStatus, updateUserSubscription } from './services/firebase.service';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json({
    verify: (req: any, res, buf) => {
        req.rawBody = buf.toString();
    }
}));

// Health Check
app.get('/', (req, res) => {
    res.status(200).json({ status: 'ok', service: 'cashfree-unified-backend' });
});

// Webhook Handlers
WebhookController.registerHandler('PAYMENT_SUCCESS_WEBHOOK', async (payload) => {
    console.log('Payment Successful:', payload.data.order.order_id);
    try {
        await updatePaymentStatus(payload.data.order.order_id, 'SUCCESS', payload.data);
        console.log('Payment status updated in database');

        const userId = payload.data.order.customer_details?.customer_id;
        const subscriptionType = payload.data.order.order_tags?.subscriptionType;

        if (userId && subscriptionType) {
            await updateUserSubscription(userId, subscriptionType);
            console.log('User subscription updated in database');
        } else {
            console.log('Skipping user subscription update: Missing userId or subscriptionType', { userId, subscriptionType });
        }

    } catch (err) {
        console.error('Failed to update payment status in database:', err);
    }
});

WebhookController.registerHandler('PAYMENT_FAILED_WEBHOOK', async (payload) => {
    console.log('Payment Failed:', payload.data.order.order_id);
    try {
        await updatePaymentStatus(payload.data.order.order_id, 'FAILED', payload.data);
        console.log('Payment status updated in database');
    } catch (err) {
        console.error('Failed to update payment status in database:', err);
    }
});

// Routes
app.use('/api/payments', paymentRoutes);
app.use('/api/payouts', payoutRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/config', configRoutes);

// Serve Frontend
// app.use('/ui', express.static(path.join(process.cwd(), 'frontend/dist')));
// app.use('/ui', (req, res) => {
//     res.sendFile(path.join(process.cwd(), 'frontend/dist/index.html'));
// });

// Start Server
app.listen(config.port, () => {
    console.log(`Server running on port ${config.port} in ${config.env} mode`);
});
