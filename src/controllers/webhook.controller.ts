import { Request, Response } from 'express';
import { cashfree } from '../services/cashfree.service';

type WebhookHandler = (payload: any) => Promise<void>;

export class WebhookController {
    private static handlers: Map<string, WebhookHandler> = new Map();

    static registerHandler(eventType: string, handler: WebhookHandler) {
        this.handlers.set(eventType, handler);
        console.log(`Registered webhook handler for event: ${eventType}`);
    }

    static async handleWebhook(req: Request, res: Response) {
        try {
            const signature = req.headers['x-webhook-signature'] as string;
            const timestamp = req.headers['x-webhook-timestamp'] as string;
            const rawBody = (req as any).rawBody;

            if (!signature || !timestamp || !rawBody) {
                res.status(400).send('Missing webhook headers or body');
                return;
            }

            // Verify signature
            try {
                cashfree.PGVerifyWebhookSignature(signature, rawBody, timestamp);
            } catch (err) {
                console.error('Webhook signature verification failed');
                res.status(401).send('Invalid signature');
                return;
            }


            const eventType = req.body.type;
            const handler = WebhookController.handlers.get(eventType);

            if (handler) {
                console.log(`Processing webhook event: ${eventType}`);
                await handler(req.body);
            } else {
                console.log(`No handler registered for event: ${eventType}`);
            }

            res.status(200).send('OK');
        } catch (error) {
            console.error('Error handling webhook:', error);
            res.status(500).send('Internal Server Error');
        }
    }
}
