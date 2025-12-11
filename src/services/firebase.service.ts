import * as admin from 'firebase-admin';
import { config } from '../config';
import { getExpiryDate } from '../subscription.config';

let firebaseInitialized = false;

try {
    if (!admin.apps.length) {
        let credential;

        if (config.firebase.serviceAccount) {
            let serviceAccountJson;
            const serviceAccountRaw = config.firebase.serviceAccount.trim();

            // simple heuristic: if it starts with '{', assume it's JSON, else assume base64
            if (serviceAccountRaw.startsWith('{')) {
                serviceAccountJson = JSON.parse(serviceAccountRaw);
            } else {
                serviceAccountJson = JSON.parse(Buffer.from(serviceAccountRaw, 'base64').toString('utf-8'));
            }

            credential = admin.credential.cert(serviceAccountJson);
        } else {
            // Fallback to Application Default Credentials (ADC)
            // This works automatically on GCP (Cloud Run, App Engine, Cloud Functions)
            credential = admin.credential.applicationDefault();
        }

        admin.initializeApp({
            credential,
            projectId: config.firebase.projectId || undefined
        });

        firebaseInitialized = true;
        console.log('Firebase Admin initialized successfully');
    } else {
        firebaseInitialized = true;
    }
} catch (error) {
    console.error('Error initializing Firebase Admin:', error);
}

export const db = firebaseInitialized ? admin.firestore() : null;

export const updatePaymentStatus = async (orderId: string, status: string, details: any = {}) => {
    if (!db) {
        console.warn('Firebase DB not initialized. Skipping payment status update.');
        return;
    }

    try {
        // We use 'orders' collection. Verify with user if they use a different one.
        const orderRef = db.collection('orders').doc(orderId);

        await orderRef.set({
            status: status,
            paymentDetails: details,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
        }, { merge: true });

        console.log(`Updated Firestore: Order ${orderId} -> ${status}`);
    } catch (error) {
        console.error(`Error updating payment status in Firestore for order ${orderId}:`, error);
        throw error;
    }
};

export const getPaymentStatus = async (orderId: string) => {
    if (!db) return null;
    try {
        const orderRef = db.collection('orders').doc(orderId);
        const doc = await orderRef.get();
        if (doc.exists) {
            return doc.data();
        }
        return null;
    } catch (error) {
        console.error(`Error getting payment status from Firestore for order ${orderId}:`, error);
        throw error;
    }
};

export const updateUserSubscription = async (userId: string, subscriptionTier: string) => {
    if (!db) {
        console.warn('Firebase DB not initialized. Skipping user subscription update.');
        return;
    }

    try {
        const expiresAt = getExpiryDate(subscriptionTier);

        const userRef = db.collection('users').doc(userId);
        // Using set with merge is safer to ensure document existence and partial updates
        await userRef.set({
            subscription: {
                tier: subscriptionTier,
                expiresAt: admin.firestore.Timestamp.fromDate(expiresAt),
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
            }
        }, { merge: true });

        console.log(`Updated Firestore: User ${userId} tier -> ${subscriptionTier}`);
    } catch (error) {
        console.error(`Error updating user subscription in Firestore for user ${userId}:`, error);
        throw error;
    }
};
