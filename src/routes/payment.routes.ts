import { Router } from 'express';
import { PaymentController } from '../controllers/payment.controller';
import { WebhookController } from '../controllers/webhook.controller';

const router = Router();

router.post('/order', PaymentController.createOrder);
router.post('/webhook', WebhookController.handleWebhook);
router.post('/refund', PaymentController.createRefund);
router.get('/order/:orderId/status', PaymentController.getOrderStatus); // Add this route
router.get('/settlements/:orderId', PaymentController.getSettlements);

export default router;
